# Catálogo de camisetas (PDF de 17/12/2026)

Fotos recortadas dos prints do PDF (só a foto, sem a tela do celular), convertidas para WebP. Nome: `<estampa>-<cor>.webp`.

Preços: varejo **R$ 59,99**, atacado **R$ 49,99** (a partir de 10 peças do mesmo modelo). Categoria **Unissex** (criada na importação), tamanhos **P, M, G, GG**, estoque inicial **1000** por cor e tamanho (estampa sob encomenda), publicadas.

| Pág. | Produto | Preta | Azul | Nude |
|---|---|---|---|---|
| 1 | Camiseta Ele Veio Para Salvar | `ele-veio-para-salvar-preta.webp` | `ele-veio-para-salvar-azul.webp` | `ele-veio-para-salvar-nude.webp` |
| 2 | Camiseta Base de Tudo é o Amor | `base-de-tudo-e-o-amor-preta.webp` | `base-de-tudo-e-o-amor-azul.webp` | `base-de-tudo-e-o-amor-nude.webp` |
| 3 | Camiseta Nas Mãos do Oleiro | `nas-maos-do-oleiro-preta.webp` | `nas-maos-do-oleiro-azul.webp` | `nas-maos-do-oleiro-nude.webp` |
| 4 | Camiseta Jesus é a Luz do Mundo | `jesus-e-a-luz-do-mundo-preta.webp` | `jesus-e-a-luz-do-mundo-azul.webp` | `jesus-e-a-luz-do-mundo-nude.webp` |
| 5 | Camiseta Jesus, Nome Acima de Todo Nome | `jesus-nome-acima-de-todo-nome-preta.webp` | `jesus-nome-acima-de-todo-nome-azul.webp` | `jesus-nome-acima-de-todo-nome-nude.webp` |
| 6 | Camiseta Deus é Bom Todo o Tempo | `deus-e-bom-todo-o-tempo-preta.webp` | `deus-e-bom-todo-o-tempo-azul.webp` | `deus-e-bom-todo-o-tempo-nude.webp` |
| 7 | Camiseta Jesus, Sempre com Você | `jesus-sempre-com-voce-preta.webp` | `jesus-sempre-com-voce-azul.webp` | `jesus-sempre-com-voce-nude.webp` |
| 8 | Camiseta Cristo Vive em Mim | `cristo-vive-em-mim-preta.webp` | `cristo-vive-em-mim-azul.webp` | `cristo-vive-em-mim-nude.webp` |
| 9 | Camiseta Jesus, Meu Melhor Amigo | `jesus-meu-melhor-amigo-preta.webp` | `jesus-meu-melhor-amigo-azul.webp` | — (só preta e azul) |
| 10 | Camiseta Jesus Is King | `jesus-is-king-preta.webp` | `jesus-is-king-azul.webp` | `jesus-is-king-nude.webp` |
| 11 | Camiseta Eu Entrego, Eu Confio | `eu-entrego-eu-confio-preta.webp` | `eu-entrego-eu-confio-azul.webp` | `eu-entrego-eu-confio-nude.webp` |
| 12 | Camiseta Eu Sou | `eu-sou-preta.webp` | `eu-sou-azul.webp` | `eu-sou-nude.webp` |
| 13 | Camiseta Jesus, Árvore de Natal | `jesus-arvore-de-natal-preta.webp` | `jesus-arvore-de-natal-azul.webp` | `jesus-arvore-de-natal-nude.webp` |
| 14 | Camiseta Jesus e a Cruz | `jesus-e-a-cruz-preta.webp` | `jesus-e-a-cruz-azul.webp` | `jesus-e-a-cruz-nude.webp` |
| 15 | Camiseta Jesus, o Caminho (Círculo) | `jesus-o-caminho-circular-preta.webp` | `jesus-o-caminho-circular-azul.webp` | `jesus-o-caminho-circular-nude.webp` |
| 16 | Camiseta Guerreiros de Cristo | `guerreiros-de-cristo-preta.webp` | `guerreiros-de-cristo-azul.webp` | `guerreiros-de-cristo-nude.webp` |
| 17 | Camiseta Porque Ele Vive | `porque-ele-vive-preta.webp` | `porque-ele-vive-azul.webp` | `porque-ele-vive-nude.webp` |
| 18 | Camiseta Jesus é o Caminho, a Verdade e a Vida | `jesus-o-caminho-a-verdade-e-a-vida-preta.webp` | `jesus-o-caminho-a-verdade-e-a-vida-azul.webp` | `jesus-o-caminho-a-verdade-e-a-vida-nude.webp` |

## Para conferir
- **Página 9:** a foto nude veio com outra estampa (“Jesus é o Caminho, a Verdade e a Vida”, a mesma da página 18). Ela está em `conferir-pagina-9-nude.webp` e **não** foi usada. Decisão da Bre: “Jesus, Meu Melhor Amigo” fica só em preta e azul.
- As fotos vieram de prints do celular (540 px de largura). Se tiver os arquivos originais, a qualidade na loja melhora bastante.

## Como importar
1. Já está tudo preenchido em `catalogo.json` (categoria, tamanhos, estoque e publicar).
2. No PowerShell, na pasta do projeto: `npm run catalogo:importar` (usa o banco do `.env`).
3. Rodar de novo não duplica: quem já existe é pulado.
