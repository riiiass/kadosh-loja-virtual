import { sendEmail } from "@/lib/integrations/email";
import { formatBRL } from "@/lib/utils";
import { env } from "@/lib/env";

type OrderMail = { id: string; number: number; customerName: string; customerEmail: string; totalCents: number };

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function sendOrderPaidEmail(o: OrderMail) {
  const link = `${env.NEXT_PUBLIC_SITE_URL}/pedido/${o.id}`;
  await sendEmail(
    o.customerEmail,
    `Pagamento confirmado — pedido #${o.number}`,
    `<p>Olá, ${escape(o.customerName)}!</p><p>Recebemos o pagamento do pedido <strong>#${o.number}</strong> (${formatBRL(o.totalCents)}). Acompanhe o status: <a href="${link}">${link}</a></p><p>KADOSH — Moda Cristã</p>`,
  );
  if (env.ADMIN_NOTIFY_EMAIL) await sendEmail(env.ADMIN_NOTIFY_EMAIL, `Novo pedido pago #${o.number}`, `<p>Pedido #${o.number} pago: ${formatBRL(o.totalCents)}.</p>`);
}
