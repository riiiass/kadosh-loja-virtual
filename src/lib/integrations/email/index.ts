import { env } from "@/lib/env";

/** Envio via Resend (API REST). Sem EMAIL_API_KEY, apenas registra no log — nada é enviado. */
export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!env.EMAIL_API_KEY || !env.EMAIL_FROM) {
    console.warn(`[email] Configuração pendente (EMAIL_API_KEY/EMAIL_FROM). E-mail não enviado: "${subject}" → ${to}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.EMAIL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.EMAIL_FROM, to, subject, html }),
  });
  if (!res.ok) console.error("[email] falha ao enviar", res.status, await res.text());
}
