/** Regras puras dos cupons (sem banco): validade e valor do desconto. Valores em centavos. */
export type CouponRule = {
  code: string; type: "PERCENT" | "FIXED"; value: number; minSubtotalCents: number;
  startsAt: Date | null; endsAt: Date | null; maxUses: number | null; usedCount: number;
  firstPurchaseOnly: boolean; oncePerCustomer: boolean; active: boolean;
};

export type CouponContext = {
  subtotalCents: number;
  now: Date;
  /** só é conhecido no checkout (depende do e-mail); no carrinho fica indefinido */
  isFirstPurchase?: boolean;
  alreadyUsedByCustomer?: boolean;
};

export type CouponResult = { ok: true; discountCents: number } | { ok: false; reason: string };

export const normalizeCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, "");

/** Desconto sobre o subtotal dos produtos (já com atacado). Nunca passa do subtotal nem toca no frete. */
export function couponDiscount(c: Pick<CouponRule, "type" | "value">, subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  const raw = c.type === "PERCENT" ? Math.floor((subtotalCents * Math.min(Math.max(c.value, 0), 100)) / 100) : Math.max(c.value, 0);
  return Math.min(raw, subtotalCents);
}

export function evaluateCoupon(c: CouponRule, ctx: CouponContext): CouponResult {
  if (!c.active) return { ok: false, reason: "Este cupom não está ativo." };
  if (c.startsAt && ctx.now < c.startsAt) return { ok: false, reason: "Este cupom ainda não começou a valer." };
  if (c.endsAt && ctx.now > c.endsAt) return { ok: false, reason: "Este cupom expirou." };
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return { ok: false, reason: "Este cupom já atingiu o limite de usos." };
  if (ctx.subtotalCents < c.minSubtotalCents) {
    const falta = (c.minSubtotalCents - ctx.subtotalCents) / 100;
    return { ok: false, reason: `Este cupom vale para compras a partir de ${(c.minSubtotalCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}. Faltam ${falta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}.` };
  }
  if (c.firstPurchaseOnly && ctx.isFirstPurchase === false) return { ok: false, reason: "Este cupom é só para a primeira compra." };
  if (c.oncePerCustomer && ctx.alreadyUsedByCustomer) return { ok: false, reason: "Você já usou este cupom." };
  const discountCents = couponDiscount(c, ctx.subtotalCents);
  if (discountCents <= 0) return { ok: false, reason: "Este cupom não dá desconto neste carrinho." };
  return { ok: true, discountCents };
}
