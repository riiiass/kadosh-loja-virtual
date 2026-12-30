import { prisma } from "@/lib/prisma";
import { evaluateCoupon, normalizeCode, type CouponResult } from "./rules";

/** Pedidos que contam como compra feita (não conta cancelado nem aguardando pagamento). */
const BOUGHT = ["PAID", "PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"] as const;

export type AppliedCoupon = { id: string; code: string; discountCents: number };

/**
 * Valida o cupom no servidor. Sem e-mail (carrinho), as regras de primeira compra/uso único ficam para o checkout.
 * Retorna o cupom aplicado ou o motivo da recusa.
 */
export async function checkCoupon(rawCode: string, subtotalCents: number, email?: string): Promise<({ ok: true } & AppliedCoupon) | { ok: false; reason: string }> {
  const code = normalizeCode(rawCode);
  if (!code) return { ok: false, reason: "Informe o código do cupom." };
  const c = await prisma.coupon.findUnique({ where: { code } });
  if (!c) return { ok: false, reason: "Cupom não encontrado." };

  let isFirstPurchase: boolean | undefined;
  let alreadyUsedByCustomer: boolean | undefined;
  if (email) {
    const e = email.trim().toLowerCase();
    if (c.firstPurchaseOnly) isFirstPurchase = (await prisma.order.count({ where: { customerEmail: { equals: e, mode: "insensitive" }, status: { in: [...BOUGHT] } } })) === 0;
    if (c.oncePerCustomer) alreadyUsedByCustomer = (await prisma.order.count({ where: { couponId: c.id, customerEmail: { equals: e, mode: "insensitive" }, status: { not: "CANCELLED" } } })) > 0;
  }
  const r: CouponResult = evaluateCoupon(c, { subtotalCents, now: new Date(), isFirstPurchase, alreadyUsedByCustomer });
  return r.ok ? { ok: true, id: c.id, code: c.code, discountCents: r.discountCents } : r;
}
