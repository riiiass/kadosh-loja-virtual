/**
 * Recortes (só a camiseta, sem fundo) das peças do catálogo, usados na arara da home.
 * Gerados a partir das fotos de catalogo/fotos; ficam em public/img/arara.
 * Peça nova cadastrada pelo painel não tem recorte: a arara mostra a foto normal com cabide desenhado.
 */
export const CUTOUTS: Record<string, Record<string, string>> = {
  "camiseta-ele-veio-para-salvar": { Preto: "/img/arara/ele-veio-para-salvar-preta.webp", Azul: "/img/arara/ele-veio-para-salvar-azul.webp", Nude: "/img/arara/ele-veio-para-salvar-nude.webp" },
  "camiseta-base-de-tudo-e-o-amor": { Preto: "/img/arara/base-de-tudo-e-o-amor-preta.webp", Azul: "/img/arara/base-de-tudo-e-o-amor-azul.webp", Nude: "/img/arara/base-de-tudo-e-o-amor-nude.webp" },
  "camiseta-nas-maos-do-oleiro": { Preto: "/img/arara/nas-maos-do-oleiro-preta.webp", Azul: "/img/arara/nas-maos-do-oleiro-azul.webp", Nude: "/img/arara/nas-maos-do-oleiro-nude.webp" },
  "camiseta-jesus-e-a-luz-do-mundo": { Preto: "/img/arara/jesus-e-a-luz-do-mundo-preta.webp", Azul: "/img/arara/jesus-e-a-luz-do-mundo-azul.webp", Nude: "/img/arara/jesus-e-a-luz-do-mundo-nude.webp" },
  "camiseta-jesus-nome-acima-de-todo-nome": { Preto: "/img/arara/jesus-nome-acima-de-todo-nome-preta.webp", Azul: "/img/arara/jesus-nome-acima-de-todo-nome-azul.webp", Nude: "/img/arara/jesus-nome-acima-de-todo-nome-nude.webp" },
  "camiseta-deus-e-bom-todo-o-tempo": { Preto: "/img/arara/deus-e-bom-todo-o-tempo-preta.webp", Azul: "/img/arara/deus-e-bom-todo-o-tempo-azul.webp", Nude: "/img/arara/deus-e-bom-todo-o-tempo-nude.webp" },
  "camiseta-jesus-sempre-com-voce": { Preto: "/img/arara/jesus-sempre-com-voce-preta.webp", Azul: "/img/arara/jesus-sempre-com-voce-azul.webp", Nude: "/img/arara/jesus-sempre-com-voce-nude.webp" },
  "camiseta-cristo-vive-em-mim": { Preto: "/img/arara/cristo-vive-em-mim-preta.webp", Azul: "/img/arara/cristo-vive-em-mim-azul.webp", Nude: "/img/arara/cristo-vive-em-mim-nude.webp" },
  "camiseta-jesus-meu-melhor-amigo": { Preto: "/img/arara/jesus-meu-melhor-amigo-preta.webp", Azul: "/img/arara/jesus-meu-melhor-amigo-azul.webp" },
  "camiseta-jesus-is-king": { Preto: "/img/arara/jesus-is-king-preta.webp", Azul: "/img/arara/jesus-is-king-azul.webp", Nude: "/img/arara/jesus-is-king-nude.webp" },
  "camiseta-eu-entrego-eu-confio": { Preto: "/img/arara/eu-entrego-eu-confio-preta.webp", Azul: "/img/arara/eu-entrego-eu-confio-azul.webp", Nude: "/img/arara/eu-entrego-eu-confio-nude.webp" },
  "camiseta-eu-sou": { Preto: "/img/arara/eu-sou-preta.webp", Azul: "/img/arara/eu-sou-azul.webp", Nude: "/img/arara/eu-sou-nude.webp" },
  "camiseta-jesus-arvore-de-natal": { Preto: "/img/arara/jesus-arvore-de-natal-preta.webp", Azul: "/img/arara/jesus-arvore-de-natal-azul.webp", Nude: "/img/arara/jesus-arvore-de-natal-nude.webp" },
  "camiseta-jesus-e-a-cruz": { Preto: "/img/arara/jesus-e-a-cruz-preta.webp", Azul: "/img/arara/jesus-e-a-cruz-azul.webp", Nude: "/img/arara/jesus-e-a-cruz-nude.webp" },
  "camiseta-jesus-o-caminho-circular": { Preto: "/img/arara/jesus-o-caminho-circular-preta.webp", Azul: "/img/arara/jesus-o-caminho-circular-azul.webp", Nude: "/img/arara/jesus-o-caminho-circular-nude.webp" },
  "camiseta-guerreiros-de-cristo": { Preto: "/img/arara/guerreiros-de-cristo-preta.webp", Azul: "/img/arara/guerreiros-de-cristo-azul.webp", Nude: "/img/arara/guerreiros-de-cristo-nude.webp" },
  "camiseta-porque-ele-vive": { Preto: "/img/arara/porque-ele-vive-preta.webp", Azul: "/img/arara/porque-ele-vive-azul.webp", Nude: "/img/arara/porque-ele-vive-nude.webp" },
  "camiseta-jesus-o-caminho-a-verdade-e-a-vida": { Preto: "/img/arara/jesus-o-caminho-a-verdade-e-a-vida-preta.webp", Azul: "/img/arara/jesus-o-caminho-a-verdade-e-a-vida-azul.webp", Nude: "/img/arara/jesus-o-caminho-a-verdade-e-a-vida-nude.webp" },
};

/** Recorte da peça, alternando as cores pela posição para a arara ficar variada. */
export function cutoutFor(slug: string, color: string, index: number): string | null {
  const byColor = CUTOUTS[slug];
  if (!byColor) return null;
  const colors = Object.keys(byColor);
  if (!colors.length) return null;
  return byColor[colors[index % colors.length]] ?? byColor[color] ?? null;
}
