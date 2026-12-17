/** Operações puras sobre os itens do carrinho (sem preço: preço é sempre calculado no servidor). */
export type CartItem = { variantId: string; quantity: number };

export const countItems = (items: CartItem[]) => items.reduce((s, i) => s + i.quantity, 0);

export function addItem(items: CartItem[], variantId: string, qty: number, max = Infinity) {
  const current = items.find((i) => i.variantId === variantId)?.quantity ?? 0;
  const next = Math.min(current + qty, max);
  const added = Math.max(0, next - current);
  if (added === 0) return { items, added: 0 };
  const exists = current > 0;
  return {
    added,
    items: exists ? items.map((i) => (i.variantId === variantId ? { ...i, quantity: next } : i)) : [...items, { variantId, quantity: next }],
  };
}

export function setQuantity(items: CartItem[], variantId: string, qty: number, max = Infinity): CartItem[] {
  if (qty <= 0) return removeItem(items, variantId);
  return items.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(qty, max) } : i));
}

export const removeItem = (items: CartItem[], variantId: string) => items.filter((i) => i.variantId !== variantId);

/** Valida o que veio do localStorage (pode estar corrompido ou ter sido editado). */
export function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const r of raw) {
    if (r && typeof r.variantId === "string" && r.variantId && Number.isInteger(r.quantity) && r.quantity > 0) {
      merged.set(r.variantId, Math.min(999, (merged.get(r.variantId) ?? 0) + r.quantity));
    }
  }
  return [...merged].map(([variantId, quantity]) => ({ variantId, quantity }));
}
