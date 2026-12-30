/** Regras puras das avaliações. */
export const REVIEW_TEXT_MIN = 10;
export const REVIEW_TEXT_MAX = 1000;

/** Nome público: primeiro nome + inicial do sobrenome ("Maria S."). Nunca o nome completo. */
export function publicAuthorName(full: string): string {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Cliente";
  const first = parts[0][0].toUpperCase() + parts[0].slice(1).toLowerCase();
  return parts.length > 1 ? `${first} ${parts[parts.length - 1][0].toUpperCase()}.` : first;
}

export function validateReview(rating: number, text: string): string | null {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return "Escolha uma nota de 1 a 5 estrelas.";
  const t = text.trim();
  if (t.length < REVIEW_TEXT_MIN) return `Conte um pouco mais (mínimo ${REVIEW_TEXT_MIN} caracteres).`;
  if (t.length > REVIEW_TEXT_MAX) return `Texto muito longo (máximo ${REVIEW_TEXT_MAX} caracteres).`;
  return null;
}

/** Média com uma casa (ex.: 4.7) e total. */
export function summarize(ratings: number[]): { average: number; count: number } {
  if (!ratings.length) return { average: 0, count: 0 };
  return { average: Math.round((ratings.reduce((s, r) => s + r, 0) / ratings.length) * 10) / 10, count: ratings.length };
}
