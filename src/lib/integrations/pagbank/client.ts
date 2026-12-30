import { env, need } from "@/lib/env";
import { toPagBankPhone, type PagBankOrder } from "./mapper";

const base = () => (env.PAGBANK_ENV === "production" ? "https://api.pagseguro.com" : "https://sandbox.api.pagseguro.com");
const headers = () => ({ Authorization: `Bearer ${need(env.PAGBANK_TOKEN, "PAGBANK_TOKEN")}`, "Content-Type": "application/json", Accept: "application/json" });

type CheckoutInput = {
  orderId: string;
  customer: { name: string; email: string; cpf: string; phone: string };
  items: { id: string; name: string; quantity: number; unitPriceCents: number }[];
  shippingCents: number;
  /** desconto do cupom (centavos), sobre os produtos */
  discountCents?: number;
  expiresAt: Date;
  /** limite de parcelas configurado no painel; vazio = padrão da conta PagBank */
  installmentsLimit?: number | null;
};

/** Cria um Checkout PagBank (página de pagamento hospedada, Pix e cartão). Retorna o id e o link de pagamento. */
export async function createCheckout(i: CheckoutInput): Promise<{ id: string; payUrl: string }> {
  const site = env.NEXT_PUBLIC_SITE_URL;
  const https = site.startsWith("https://");
  const hook = `${site}/api/webhooks/pagbank`;

  const body = {
    reference_id: i.orderId,
    expiration_date: i.expiresAt.toISOString(),
    customer_modifiable: false,
    customer: { name: i.customer.name, email: i.customer.email, tax_id: i.customer.cpf, phone: toPagBankPhone(i.customer.phone) },
    items: i.items.map((it) => ({ reference_id: it.id, name: it.name.slice(0, 100), quantity: it.quantity, unit_amount: it.unitPriceCents })),
    shipping: { type: "FIXED", amount: i.shippingCents },
    ...(i.discountCents && i.discountCents > 0 ? { discount_amount: i.discountCents } : {}),
    payment_methods: [{ type: "PIX" }, { type: "CREDIT_CARD" }],
    ...(i.installmentsLimit ? { payment_methods_configs: [{ type: "CREDIT_CARD", config_options: [{ option: "INSTALLMENTS_LIMIT", value: String(i.installmentsLimit) }] }] } : {}),
    soft_descriptor: "KADOSH",
    // o PagBank só aceita URLs públicas com HTTPS; em localhost elas ficam de fora (o checkout funciona sem elas)
    ...(https ? { redirect_url: `${site}/pedido/${i.orderId}?retorno=pending`, return_url: `${site}/checkout`, notification_urls: [hook], payment_notification_urls: [hook] } : {}),
  };

  const res = await fetch(`${base()}/checkouts`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`PagBank (criar checkout) respondeu ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { id: string; links?: { rel: string; href: string }[] };
  const payUrl = data.links?.find((l) => l.rel === "PAY")?.href;
  if (!payUrl) throw new Error("PagBank não retornou o link de pagamento.");
  return { id: data.id, payUrl };
}

/** Consulta um pedido na API oficial (usado para confirmar o que o webhook avisou). */
export async function getOrder(orderId: string): Promise<PagBankOrder> {
  const res = await fetch(`${base()}/orders/${encodeURIComponent(orderId)}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`PagBank (consultar pedido) respondeu ${res.status}`);
  return res.json();
}
