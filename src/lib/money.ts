/** "59,90", "1.299,90" ou "59.90" → centavos. Retorna null se inválido. */
export function parseBRL(value: string): number | null {
  const s = value.trim().replace("R$", "").replace(/\s/g, "");
  if (!s) return null;
  const normalized = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = Number(normalized);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}
export const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
