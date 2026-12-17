/**
 * Recortes (só a camiseta, sem fundo) das peças do catálogo, usados na arara da home.
 * Gerados a partir das fotos de catalogo/fotos; ficam em public/img/arara.
 * Peça nova cadastrada pelo painel não tem recorte: a arara mostra a foto normal com cabide desenhado.
 */
export const CUTOUTS: Record<string, Record<string, string>> = {};

/** Recorte da peça, alternando as cores pela posição para a arara ficar variada. */
export function cutoutFor(slug: string, color: string, index: number): string | null {
  const byColor = CUTOUTS[slug];
  if (!byColor) return null;
  const colors = Object.keys(byColor);
  if (!colors.length) return null;
  return byColor[colors[index % colors.length]] ?? byColor[color] ?? null;
}
