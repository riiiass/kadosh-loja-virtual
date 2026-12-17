"use server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Informe um e-mail válido.") });
export type NewsletterState = { ok: boolean; message: string };

export async function subscribe(_: NewsletterState, form: FormData): Promise<NewsletterState> {
  const parsed = schema.safeParse({ email: form.get("email") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  try {
    await prisma.newsletterSubscriber.upsert({ where: { email: parsed.data.email }, update: {}, create: { email: parsed.data.email } });
    return { ok: true, message: "Pronto! Você receberá nossas novidades." };
  } catch {
    return { ok: false, message: "Não foi possível cadastrar agora. Tente novamente." };
  }
}
