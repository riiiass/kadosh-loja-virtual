import { describe, expect, it } from "vitest";
import { couponDiscount, evaluateCoupon, normalizeCode, type CouponRule } from "@/modules/coupons/rules";
import { productionDays } from "@/modules/settings/service";

const base: CouponRule = {
  code: "BEMVINDA10", type: "PERCENT", value: 10, minSubtotalCents: 0, startsAt: null, endsAt: null,
  maxUses: null, usedCount: 0, firstPurchaseOnly: false, oncePerCustomer: false, active: true,
};
const now = new Date("2026-12-30T12:00:00Z");

describe("cupons", () => {
  it("normaliza o código", () => expect(normalizeCode("  bem vinda10 ")).toBe("BEMVINDA10"));

  it("percentual arredonda para baixo e fixo nunca passa do subtotal", () => {
    expect(couponDiscount({ type: "PERCENT", value: 10 }, 5999)).toBe(599);
    expect(couponDiscount({ type: "FIXED", value: 1500 }, 5999)).toBe(1500);
    expect(couponDiscount({ type: "FIXED", value: 9000 }, 5999)).toBe(5999);
    expect(couponDiscount({ type: "PERCENT", value: 150 }, 1000)).toBe(1000);
  });

  it("vale sobre o subtotal já com atacado", () => {
    // 10 camisetas no atacado = 10 × 49,99
    expect(evaluateCoupon(base, { subtotalCents: 49990, now })).toEqual({ ok: true, discountCents: 4999 });
  });

  it("recusa inativo, fora da data, esgotado e abaixo do mínimo", () => {
    expect(evaluateCoupon({ ...base, active: false }, { subtotalCents: 5999, now }).ok).toBe(false);
    expect(evaluateCoupon({ ...base, startsAt: new Date("2027-01-01") }, { subtotalCents: 5999, now }).ok).toBe(false);
    expect(evaluateCoupon({ ...base, endsAt: new Date("2026-12-01") }, { subtotalCents: 5999, now }).ok).toBe(false);
    expect(evaluateCoupon({ ...base, maxUses: 5, usedCount: 5 }, { subtotalCents: 5999, now }).ok).toBe(false);
    const r = evaluateCoupon({ ...base, minSubtotalCents: 10000 }, { subtotalCents: 5999, now });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/Faltam/);
  });

  it("primeira compra e uso único só barram quando o checkout sabe o e-mail", () => {
    const c = { ...base, firstPurchaseOnly: true, oncePerCustomer: true };
    expect(evaluateCoupon(c, { subtotalCents: 5999, now }).ok).toBe(true); // carrinho: ainda sem e-mail
    expect(evaluateCoupon(c, { subtotalCents: 5999, now, isFirstPurchase: false }).ok).toBe(false);
    expect(evaluateCoupon(c, { subtotalCents: 5999, now, isFirstPurchase: true, alreadyUsedByCustomer: true }).ok).toBe(false);
  });
});

describe("prazo de produção", () => {
  it("padrão de 3 dias úteis, aceita 0 e ignora valores inválidos", () => {
    expect(productionDays({})).toBe(3);
    expect(productionDays({ productionDays: "" })).toBe(3);
    expect(productionDays({ productionDays: "5" })).toBe(5);
    expect(productionDays({ productionDays: "0" })).toBe(0);
    expect(productionDays({ productionDays: "abc" })).toBe(3);
  });
});
