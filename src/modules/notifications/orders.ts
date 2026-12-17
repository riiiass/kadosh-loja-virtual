import { sendEmail } from "@/lib/integrations/email";
import { env } from "@/lib/env";
import { adminOrderPaidEmail, orderPaidEmail, orderReceivedEmail, orderShippedEmail, type Email, type OrderForEmail } from "./templates";

type Recipient = { customerEmail: string };
const send = (to: string, m: Email) => sendEmail(to, m.subject, m.html);

/** Pedido criado, aguardando pagamento (com o link do PagBank). */
export async function sendOrderReceivedEmail(o: OrderForEmail & Recipient, payUrl?: string) {
  await send(o.customerEmail, orderReceivedEmail(o, env.NEXT_PUBLIC_SITE_URL, payUrl));
}

/** Pagamento confirmado: cliente + aviso para a admin. */
export async function sendOrderPaidEmail(o: OrderForEmail & Recipient) {
  await send(o.customerEmail, orderPaidEmail(o, env.NEXT_PUBLIC_SITE_URL));
  if (env.ADMIN_NOTIFY_EMAIL) await send(env.ADMIN_NOTIFY_EMAIL, adminOrderPaidEmail(o, env.NEXT_PUBLIC_SITE_URL));
}

/** Pedido postado, com código de rastreamento. */
export async function sendOrderShippedEmail(o: { id: string; number: number; customerName: string; trackingCode: string; carrier?: string } & Recipient) {
  await send(o.customerEmail, orderShippedEmail(o, env.NEXT_PUBLIC_SITE_URL));
}
