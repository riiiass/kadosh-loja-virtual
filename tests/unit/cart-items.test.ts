import { describe, expect, it } from "vitest";
import { addItem, removeItem, sanitize, setQuantity, countItems } from "@/modules/cart/items";

describe("itens do carrinho", () => {
  it("adiciona e soma a mesma variação", () => {
    const a = addItem([], "v1", 2).items;
    expect(addItem(a, "v1", 3).items).toEqual([{ variantId: "v1", quantity: 5 }]);
  });
  it("respeita o estoque máximo", () => {
    const r = addItem([{ variantId: "v1", quantity: 4 }], "v1", 5, 6);
    expect(r.added).toBe(2);
    expect(r.items[0].quantity).toBe(6);
  });
  it("não adiciona quando o estoque já foi atingido", () => {
    const r = addItem([{ variantId: "v1", quantity: 6 }], "v1", 1, 6);
    expect(r.added).toBe(0);
  });
  it("quantidade zero remove o item", () => {
    expect(setQuantity([{ variantId: "v1", quantity: 2 }], "v1", 0)).toEqual([]);
  });
  it("remove item", () => {
    expect(removeItem([{ variantId: "a", quantity: 1 }, { variantId: "b", quantity: 1 }], "a")).toEqual([{ variantId: "b", quantity: 1 }]);
  });
  it("sanitize descarta lixo e junta duplicados", () => {
    const raw = [{ variantId: "a", quantity: 1 }, { variantId: "a", quantity: 2 }, { variantId: "", quantity: 1 }, { variantId: "b", quantity: -1 }, "x", null];
    expect(sanitize(raw)).toEqual([{ variantId: "a", quantity: 3 }]);
    expect(sanitize("lixo")).toEqual([]);
  });
  it("conta unidades", () => {
    expect(countItems([{ variantId: "a", quantity: 2 }, { variantId: "b", quantity: 3 }])).toBe(5);
  });
});
