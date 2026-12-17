"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimitKey } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/integrations/email";
import { env } from "@/lib/env";
import { done, fail, type ActionState } from "@/lib/action-state";

const schema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  subject: z.string().trim().min(2, "Informe o assunto.").max(120),
  message: z.string().trim().min(10, "Escreva uma mensagem com ao menos 10 caracteres.").max(3000),
});
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function sendContact(_: ActionState, f: FormData): Promise<ActionState> {
  if (String(f.get("website") ?? "")) return done("Mensagem enviada. Obrigado!"); // campo-isca para robôs
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimitKey(`contact:${ip}`, 5, 10 * 60_000)) return fail("Muitas mensagens em pouco tempo. Tente mais tarde.");
  const p = schema.safeParse(Object.fromEntries(f.entries()));
  if (!p.success) return fail(p.error.issues[0].message);
  try {
    await prisma.contactMessage.create({ data: p.data });
    if (env.ADMIN_NOTIFY_EMAIL) {
      await sendEmail(env.ADMIN_NOTIFY_EMAIL, `Contato: ${p.data.subject}`, `<p><strong>${esc(p.data.name)}</strong> (${esc(p.data.email)})</p><p>${esc(p.data.message).replace(/\n/g, "<br>")}</p>`).catch(() => {});
    }
    return done("Mensagem enviada. Responderemos em breve!");
  } catch (e) {
    console.error("[contact]", e);
    return fail("Não foi possível enviar agora. Tente novamente.");
  }
}
