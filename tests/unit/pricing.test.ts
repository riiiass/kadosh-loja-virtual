import { describe, expect, it } from "vitest";
import { priceCart } from "@/modules/pricing/engine";

const minimal = { productId: "minimal", retailPriceCents: 5990, wholesalePriceCents: 3990, wholesaleMinQty: 10 };
const essencia = { productId: "essencia", retailPriceCents: 6990, wholesalePriceCents: 4490, wholesaleMinQty: 10 };
const line = (productId: string, variantId: string, quantity: number) => ({ productId, variantId, quantity });

describe("motor de precificação", () => {
  it("9 unidades do mesmo modelo: varejo", () => {
    const r = priceCart([line("minimal", "a", 9)], [minimal]);
    expect(r.lines[0].mode).toBe("RETAIL");
    expect(r.subtotalCents).toBe(9 * 5990);
    expect(r.missingForWholesale.minimal).toBe(1);
  });
  it("10 unidades: atacado", () => {
    const r = priceCart([line("minimal", "a", 10)], [minimal]);
    expect(r.lines[0].mode).toBe("WHOLESALE");
    expect(r.subtotalCents).toBe(39900);
  });
  it("10 unidades com cores e tamanhos diferentes: atacado (exemplo do briefing = R$ 399,00)", () => {
    const r = priceCart(
      [line("minimal", "pP", 2), line("minimal", "pM", 3), line("minimal", "bG", 2), line("minimal", "eM", 2), line("minimal", "eGG", 1)],
      [minimal],
    );
    expect(r.lines.every((l) => l.mode === "WHOLESALE")).toBe(true);
    expect(r.subtotalCents).toBe(39900);
  });
  it("6 de um modelo + 4 de outro: nenhum recebe atacado", () => {
    const r = priceCart([line("minimal", "a", 6), line("essencia", "b", 4)], [minimal, essencia]);
    expect(r.lines.every((l) => l.mode === "RETAIL")).toBe(true);
    expect(r.subtotalCents).toBe(6 * 5990 + 4 * 6990);
  });
  it("10 de dois modelos: cada um recebe seu atacado", () => {
    const r = priceCart([line("minimal", "a", 10), line("essencia", "b", 10)], [minimal, essencia]);
    expect(r.subtotalCents).toBe(10 * 3990 + 10 * 4490);
  });
  it("reduzir de 10 para 9 volta ao varejo", () => {
    expect(priceCart([line("minimal", "a", 10)], [minimal]).lines[0].mode).toBe("WHOLESALE");
    expect(priceCart([line("minimal", "a", 9)], [minimal]).lines[0].mode).toBe("RETAIL");
  });
  it("respeita quantidade mínima configurável", () => {
    const r = priceCart([line("minimal", "a", 5)], [{ ...minimal, wholesaleMinQty: 5 }]);
    expect(r.lines[0].mode).toBe("WHOLESALE");
  });
  it("rejeita quantidade inválida", () => {
    expect(() => priceCart([line("minimal", "a", 0)], [minimal])).toThrow();
  });
});
