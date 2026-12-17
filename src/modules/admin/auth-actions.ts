"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL } from "@/lib/session";
import { rateLimitKey } from "@/lib/rate-limit";
import { fail, type ActionState } from "@/lib/action-state";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimitKey(`login:${ip}`, 8, 10 * 60_000)) return fail("Muitas tentativas. Aguarde alguns minutos.");

  const parsed = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return fail("E-mail ou senha inválidos.");

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const ok = user && user.role === "ADMIN" && (await verifyPassword(parsed.data.password, user.passwordHash));
  if (!user || !ok) {
    console.warn(`[admin] tentativa de login falhou (${parsed.data.email}, ${ip})`);
    return fail("E-mail ou senha inválidos.");
  }

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(user.id), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_TTL,
  });
  console.info(`[admin] login: ${user.email}`);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
