/** Variações no formato enxuto usado pelos cards (estoque disponível = estoque − reservas). */
export const toCardVariants = (variants: { id: string; color: string; size: string; stock: number; reserved: number }[]) =>
  variants.map((v) => ({ id: v.id, color: v.color, size: v.size, available: Math.max(0, v.stock - v.reserved) }));
