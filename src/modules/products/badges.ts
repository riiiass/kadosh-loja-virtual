/**
 * Selos dos produtos, sempre a partir de dados reais (nada de desconto ou avaliação inventados).
 * Funções puras, testadas em tests/unit/badges.test.ts.
 */
export type Badge = { kind: "new" | "last" | "soldout"; label: string };

export const NEW_DAYS = 30;

export function productBadges(p: { createdAt: Date; available: number }, opts: { now?: Date; lowStock?: number } = {}): Badge[] {
  const now = opts.now ?? new Date();
  const low = opts.lowStock ?? 5;
  if (p.available <= 0) return [{ kind: "soldout", label: "Esgotado" }];
  const out: Badge[] = [];
  if (now.getTime() - p.createdAt.getTime() <= NEW_DAYS * 86_400_000) out.push({ kind: "new", label: "Novo" });
  if (p.available <= low) out.push({ kind: "last", label: "Últimas unidades" });
  return out;
}
