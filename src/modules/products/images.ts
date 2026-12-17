/**
 * Fotos por cor (função pura, testada em tests/unit/images.test.ts).
 * Mostra primeiro as fotos da cor escolhida, depois as que valem para todas as cores.
 * Se a cor não tem foto própria, mostra todas (melhor que galeria vazia).
 */
export function imagesForColor<T extends { color: string | null }>(images: T[], color: string): T[] {
  const norm = (c: string | null) => (c ?? "").trim().toLowerCase();
  const own = images.filter((i) => norm(i.color) === norm(color) && norm(color) !== "");
  if (own.length === 0) return images;
  return [...own, ...images.filter((i) => !i.color)];
}

/** Capa de cada cor (para cards e arara): a primeira foto daquela cor, senão a capa geral. */
export function coverForColor<T extends { color: string | null; url: string }>(images: T[], color: string): string | undefined {
  return imagesForColor(images, color)[0]?.url;
}
