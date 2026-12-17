"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { createSessionToken, CUSTOMER_COOKIE, CUSTOMER_TTL } from "@/lib/session";
import { requireCustomer } from "@/lib/customer-auth";
import { rateLimitKey } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/integrations/email";
import { passwordResetEmail, welcomeEmail } from "@/modules/notifications/templates";
import { done, fail, type ActionState } from "@/lib/action-state";
import { addressSchema, emailSchema, passwordSchema, profileSchema, registerSchema, safeBack } from "./validation";
import * as svc from "./service";

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Dados inválidos.";
const val = (form: FormData, k: string) => (form.get(k) ?? "") as string;

async function startSession(userId: string) {
  (await cookies()).set(CUSTOMER_COOKIE, await createSessionToken(userId, "customer"), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: CUSTOMER_TTL,
  });
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  if (!rateLimitKey(`register:${await ip()}`, 5, 60 * 60_000)) return fail("Muitas tentativas. Tente de novo mais tarde.");
  const parsed = registerSchema.safeParse({ name: val(form, "name"), email: val(form, "email"), password: val(form, "password"), confirm: val(form, "confirm"), accept: form.get("accept") });
  if (!parsed.success) return fail(firstIssue(parsed.error));
  try {
    const user = await svc.createCustomer(parsed.data);
    await startSession(user.id);
    const mail = welcomeEmail(user, env.NEXT_PUBLIC_SITE_URL);
    await sendEmail(user.email, mail.subject, mail.html).catch((e) => console.error("[conta] boas-vindas", e));
  } catch (e) {
    if (e instanceof svc.AccountError) return fail(e.message);
    throw e;
  }
  redirect(safeBack(form.get("voltar")));
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const email = emailSchema.safeParse(val(form, "email"));
  const password = val(form, "password");
  if (!email.success || !password) return fail("E-mail ou senha inválidos.");
  if (!rateLimitKey(`clogin:${await ip()}`, 10, 10 * 60_000) || !rateLimitKey(`clogin:${email.data}`, 6, 10 * 60_000)) return fail("Muitas tentativas. Aguarde alguns minutos.");
  const user = await svc.authenticateCustomer(email.data, password.slice(0, 200));
  if (!user) return fail("E-mail ou senha inválidos.");
  await startSession(user.id);
  redirect(safeBack(form.get("voltar")));
}

export async function logout(): Promise<void> {
  (await cookies()).delete(CUSTOMER_COOKIE);
  redirect("/");
}

const RESET_MSG = "Se houver uma conta com este e-mail, enviamos um link para criar uma nova senha. Confira também o spam.";

export async function requestReset(_: ActionState, form: FormData): Promise<ActionState> {
  const email = emailSchema.safeParse(val(form, "email"));
  if (!email.success) return fail("E-mail inválido.");
  if (!rateLimitKey(`reset:${await ip()}`, 5, 60 * 60_000) || !rateLimitKey(`reset:${email.data}`, 3, 60 * 60_000)) return done(RESET_MSG);
  const r = await svc.createPasswordReset(email.data);
  if (r) {
    const url = `${env.NEXT_PUBLIC_SITE_URL}/conta/nova-senha?token=${r.token}`;
    const mail = passwordResetEmail(r.user, url, env.NEXT_PUBLIC_SITE_URL);
    await sendEmail(r.user.email, mail.subject, mail.html).catch((e) => console.error("[conta] reset", e));
  }
  return done(RESET_MSG);
}

export async function resetPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const token = val(form, "token");
  const pw = passwordSchema.safeParse(val(form, "password"));
  if (!pw.success) return fail(firstIssue(pw.error));
  if (pw.data !== val(form, "confirm")) return fail("As senhas não conferem.");
  try {
    const userId = await svc.resetPassword(token, pw.data);
    await startSession(userId);
  } catch (e) {
    if (e instanceof svc.AccountError) return fail(e.message);
    throw e;
  }
  redirect("/conta?senha=ok");
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireCustomer("/conta/dados");
  const parsed = profileSchema.safeParse({ name: val(form, "name"), phone: val(form, "phone"), cpf: val(form, "cpf") });
  if (!parsed.success) return fail(firstIssue(parsed.error));
  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name, phone: parsed.data.phone || null, cpf: parsed.data.cpf || null } });
  revalidatePath("/conta", "layout");
  return done("Dados salvos.");
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireCustomer("/conta/dados");
  const pw = passwordSchema.safeParse(val(form, "password"));
  if (!pw.success) return fail(firstIssue(pw.error));
  if (pw.data !== val(form, "confirm")) return fail("As senhas não conferem.");
  if (!rateLimitKey(`cpw:${user.id}`, 6, 10 * 60_000)) return fail("Muitas tentativas. Aguarde alguns minutos.");
  try {
    await svc.changePassword(user.id, val(form, "current"), pw.data);
  } catch (e) {
    if (e instanceof svc.AccountError) return fail(e.message);
    throw e;
  }
  await startSession(user.id); // as outras sessões caem; esta continua
  return done("Senha alterada. Outros aparelhos conectados foram desconectados.");
}

export async function saveAddress(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireCustomer("/conta/enderecos");
  const parsed = addressSchema.safeParse({
    recipient: val(form, "recipient"), label: val(form, "label") || undefined, zip: val(form, "zip"), state: val(form, "state"), city: val(form, "city"),
    district: val(form, "district"), street: val(form, "street"), number: val(form, "number"), complement: val(form, "complement") || undefined,
  });
  if (!parsed.success) return fail(firstIssue(parsed.error));
  try {
    await svc.saveAddress(user.id, parsed.data, { id: val(form, "id") || undefined, makeDefault: form.get("isDefault") === "on" });
  } catch (e) {
    if (e instanceof svc.AccountError) return fail(e.message);
    throw e;
  }
  revalidatePath("/conta/enderecos");
  return done("Endereço salvo.");
}

export async function removeAddress(form: FormData): Promise<void> {
  const user = await requireCustomer("/conta/enderecos");
  await svc.deleteAddress(user.id, val(form, "id"));
  revalidatePath("/conta/enderecos");
}

export async function makeDefaultAddress(form: FormData): Promise<void> {
  const user = await requireCustomer("/conta/enderecos");
  const id = val(form, "id");
  await prisma.$transaction(async (tx) => {
    if (!(await tx.address.findFirst({ where: { id, userId: user.id } }))) return;
    await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    await tx.address.update({ where: { id }, data: { isDefault: true } });
  });
  revalidatePath("/conta/enderecos");
}

export async function deleteAccount(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireCustomer("/conta/dados");
  if (form.get("confirmDelete") !== "EXCLUIR") return fail("Digite EXCLUIR para confirmar.");
  try {
    await svc.deleteCustomer(user.id, val(form, "password"));
  } catch (e) {
    if (e instanceof svc.AccountError) return fail(e.message);
    throw e;
  }
  (await cookies()).delete(CUSTOMER_COOKIE);
  redirect("/");
}
