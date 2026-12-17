/** Funções puras da integração PagBank (sem rede nem variáveis de ambiente). */
import type { PaymentUpdate } from "@/modules/payments/types";

type Charge = { id?: string; status?: string; created_at?: string; amount?: { value?: number; summary?: { paid?: number } }; payment_method?: { type?: string } };
export type PagBankOrder = { id: string; reference_id?: string; charges?: Charge[] };

/** Converte um pedido consultado na API do PagBank para o formato neutro do módulo de pagamentos. */
export function toPaymentUpdate(order: PagBankOrder): PaymentUpdate | null {
  const charges = order.charges ?? [];
  if (!order.reference_id || charges.length === 0) return null;
  // prioriza a cobrança paga; senão a mais recente
  const charge = charges.find((c) => c.status === "PAID") ?? charges[charges.length - 1];
  const raw = charge.status ?? "UNKNOWN";
  return {
    provider: "pagbank",
    orderId: order.reference_id,
    externalId: charge.id ?? order.id,
    rawStatus: raw,
    outcome: raw === "PAID" ? "approved" : raw === "CANCELED" ? "canceled" : "other",
    method: charge.payment_method?.type,
    // valor do pedido (sem juros de parcelamento pagos pelo comprador), para comparar com o total da loja
    amountCents: charge.amount?.value ?? 0,
  };
}

/** "85999998888" → { country: "55", area: "85", number: "999998888" } */
export function toPagBankPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  return { country: "55", area: d.slice(0, 2), number: d.slice(2), type: "MOBILE" };
}
