# Changelog
## 0.1.0
- Estrutura inicial, schema Prisma (produtos, variações, estoque, pedidos, pagamentos, webhooks, banners)
- Motor de precificação varejo/atacado com testes

## 0.2.0 — Fase 2 (identidade visual)
- Tailwind com a paleta KADOSH; fontes Cormorant Garamond e Jost
- Barra de benefícios, cabeçalho, rodapé e logo
- Home: hero, coleções, destaques (lidos do banco), benefícios, institucional e newsletter funcional (server action + Zod)
- O botão "Comprar pelo WhatsApp" do carrinho da referência foi omitido: o briefing proíbe WhatsApp para finalizar pedidos

## 0.2.1 — Movimento e microinterações
- Dependência: framer-motion (animações de entrada, gaveta mobile, parallax)
- Header fixo que encolhe ao rolar; menu mobile em gaveta; sublinhado dourado nos links
- Hero com texto revelado linha a linha e peixe desenhado em traço; parallax suave
- Entradas ao rolar (Reveal), cards com elevação e "Ver produto", coleções com preenchimento no hover
- Respeita prefers-reduced-motion

## 0.3.0 — Fase 3 (produtos)
- Catálogo /produtos: filtros (categoria, tamanho, cor, preço, disponibilidade) e ordenação, via URL
- Página de produto: galeria, cores, tamanhos, estoque por variação, quantidade, preço de atacado com barra de progresso (usa o motor de precificação)
- Abas de descrição, tecido/cuidados e tabela de medidas (campos novos em Product)
- Seed de desenvolvimento com 1 produto DEMO
- Botão "Adicionar ao carrinho" desativado até a Fase 5

## 0.4.0 — Carrinho
- Carrinho persistido no navegador (localStorage), sincronizado entre abas; contador animado no cabeçalho
- POST /api/cart/price: preços e estoque calculados no servidor a partir de ids e quantidades (o navegador não envia preço)
- Página /carrinho: agrupamento por modelo, mensagens dinâmicas de atacado, economia, ajuste automático por estoque
- Página do produto: adiciona ao carrinho; unidades já no carrinho contam para o atacado
- Testes: operações do carrinho

## 0.5.0 — Checkout, frete e pagamento
- Checkout em 3 etapas (dados, entrega, pagamento), CEP com preenchimento automático, CPF validado
- Frete real via Melhor Envio (recotado no servidor); Mercado Pago Checkout Pro (Pix e cartão)
- Pedido criado com snapshot de preços e reserva de estoque atômica (30 min); liberação de reservas expiradas
- Webhook autenticado, idempotente, com consulta à API oficial e conferência de valor
- Página do pedido com atualização automática; e-mail de confirmação (Resend) quando configurado
- Schema: medidas de envio no produto; expiresAt/paidAt no pedido; preferenceId/checkoutUrl no pagamento

## 0.6.0 — Experiência estilo grandes marcas
- Símbolo do peixe (ichthys) redesenhado e reutilizado no logo e no hero
- Hero em tela cheia, faixa editorial em rolagem, atalhos Masculino/Feminino
- Cabeçalho: mega menu no desktop, esconde ao descer e volta ao subir, busca em painel com sugestões ao vivo
- Carrinho lateral (abre ao adicionar), card de produto com troca de cor e compra rápida por tamanho, segunda foto no hover
- Catálogo: busca por texto e chips de filtros ativos removíveis; barra de compra fixa no celular na página do produto

## 0.7.0 — Narrativa ao rolar (estilo Apple)
- Logo: peixe dourado preenchido (corpo, cauda, olho e guelra)
- Vitrine fixa: a peça gira em 3D, troca de cor e dá zoom no símbolo conforme a rolagem
- Coleções em rolagem horizontal guiada pela rolagem vertical
- Seção do atacado: contador de 1 a 10 peças que "acende" e libera o preço de atacado
- Manifesto com palavras que acendem ao rolar; barra de progresso, voltar ao topo e transição entre páginas
- Tudo respeita "reduzir movimento" (versões estáticas)

## 0.8.0 — Painel administrativo
- Login seguro, painel com vendas reais, pedidos, produtos (fotos e variações), categorias, estoque com histórico, clientes, mensagens e configurações
- Páginas públicas: Sobre, Contato (salva no banco e avisa por e-mail), Coleções, Políticas (editáveis no painel), Acompanhar pedido
- Rodapé e links sem páginas mortas; WhatsApp só como canal opcional de dúvidas

## 0.9.0 — Fase 7 (finalização)
- Cabeçalhos de segurança (CSP, HSTS, etc.), .gitignore, Netlify (netlify.toml + função agendada), CI no GitHub Actions
- Testes: dinheiro, slug, máscaras, status de pedido, senha e sessão
- Documentação: ARCHITECTURE, DATABASE, BUSINESS_RULES, DEPLOYMENT

## 0.10.0 — Frete com SuperFrete
- Melhor Envio substituído pela SuperFrete (cotação por produtos, seguro pelo valor, recotação no servidor)
- Variáveis: SUPERFRETE_TOKEN, SUPERFRETE_ENV, SHIPPING_ORIGIN_ZIP, SHIPPING_CONTACT_EMAIL

## 0.11.0 — Pagamento com PagBank
- Mercado Pago substituído pelo Checkout PagBank (Pix e cartão até 6x)
- Webhook /api/webhooks/pagbank: assinatura SHA-256, idempotência, consulta do pedido na API oficial
- Módulo de pagamentos independente do provedor (PaymentUpdate)
- Variáveis: PAGBANK_TOKEN, PAGBANK_ENV

## 0.12.0 — Logo oficial
- Logo trocada pela oficial da marca (peixe dourado em traço + KADOSH espaçado); favicon com o peixe

## 0.12.1 — Correção
- Checkout: a opção de frete escolhida não é mais apagada ao ir para a revisão (erro "Expected number, received null"); mensagem de validação em português

## 0.12.2 — Ajustes de compra
- Página do produto: foto limitada a ~460 px (4:5), miniaturas abaixo, galeria fixa ao rolar no desktop
- PagBank: URLs de retorno só enviadas em HTTPS (evita recusa em localhost); conferência de valor usa o valor do pedido, sem juros de parcelamento

## 0.13.0 — Novo visual do painel
- Painel no estilo dashboard: menu lateral em gradiente, cards arredondados, busca no topo, tema claro/escuro (salvo em cookie, respeita o sistema)
- Início do painel: boas-vindas, indicadores, rosca de enviados, atividade dos últimos 7 dias, faturamento da semana, pedidos recentes, calendário de vendas e fila de envio — tudo com dados reais
- Gráficos em SVG puro, cor de série validada para contraste nos dois temas

## 0.14.0 — Painel estilo CRM + Funcionários
- Painel: menu lateral escuro com ações rápidas, busca com Ctrl/⌘+K, botão "+" de criação, indicadores com variação, funil de pedidos, meta de vendas (velocímetro + barras do ano), desempenho da equipe, lembretes de hoje e linha do tempo
- Novo módulo Funcionários: cadastro, ponto, produção, faltas e atestados (anexo privado), pagamentos/vales/bônus/descontos e fechamento mensal
- Configurações: meta de faturamento mensal
- Schema: Employee, Absence, EmployeePayment, ProductionEntry, TimeEntry; Media.private
- next.config: limite de 4 MB para Server Actions (envio de atestados)

## 0.14.1 — Diárias
- Funcionários pagos por diária: campo dailyRateCents (substitui salário), fechamento = dias com ponto × diária + bônus − descontos − vales − pagamentos
- Botão de tema: também atualiza o servidor (router.refresh) para não voltar ao tema anterior

## 0.14.2 — Fase 0 (saúde do código)
- Primeira verificação fora do PC: `npm ci`, `npm run typecheck`, `npm test` (38 testes) e `npm run build` passam sem erros (Node 22, Next 15.5, Prisma 6.19)
- tsconfig: `allowJs` fixado (o `next build` reescrevia o arquivo a cada build)
- `SalesChart.tsx` e pastas `{...}` não existem no repositório (eram sobras só do PC local)
- Botão de tema do painel conferido no navegador (dev e produção, sistema claro e escuro): alterna na hora, mantém ao navegar e após F5

## 0.15.0 — Fase 1 (preparação para lançar)
- Prisma gera também o motor `rhel-openssl-3.0.x`, usado pelas funções do Netlify
- E-mails transacionais com a identidade da marca (`modules/notifications/templates.ts`): pedido recebido (novo, com link de pagamento), pagamento confirmado (+ aviso para a admin), pedido enviado com rastreio, contato para a admin (responder vai direto para a cliente via `reply_to`)
- Configurações → Dados da empresa (nome empresarial, CNPJ/CPF, endereço), mostrados no rodapé (Decreto 7.962/2013)
- Teste de integração do pedido (`tests/integration/order-flow.test.ts`): reserva, pagamento aprovado, idempotência do webhook, baixa de estoque, e-mails, atacado, valor divergente e reserva vencida. Só roda com `TEST_DATABASE_URL`
- CI: Postgres descartável + `prisma migrate deploy` para rodar o teste de integração
- Banco de produção conferido: migrations e seed já aplicados
- Novo `docs/LANCAMENTO.md`: passo a passo (Windows) dos itens que dependem da dona

## 0.16.0 — Fase 2: fotos fora do banco
- Dependência: `@netlify/blobs` (armazenamento de arquivos do próprio Netlify, sem conta nova)
- `src/lib/storage.ts`: no Netlify, fotos vão para o Blobs (`kadosh-media`) e atestados para uma store separada (`kadosh-private`); fora do Netlify continuam no banco. Arquivos antigos no banco seguem funcionando
- Migration `media_storage`: `Media.storageKey` (nova) e `Media.data` opcional. Não apaga dados
- `/api/media/[id]`: fotos públicas com cache de CDN do Netlify (1 ano, imutável); atestados continuam só para a admin, sem cache
- Loja usa `next/image` (AVIF/WebP, tamanhos responsivos) em cards, galeria, carrinho, mini-carrinho, busca e hero
- Teste de integração do armazenamento com o servidor local do Netlify Blobs

## 0.17.0 — Fase 2: banners administráveis
- Banner ganhou `placement` (HERO ou COLLECTION), `buttonLabel`, `mediaId` e `createdAt` (migration `banners`, só acrescenta)
- Painel: nova tela **Banners** (criar, editar, trocar imagem, ativar/desativar, ordem, excluir)
- Home: o hero e a faixa "Explore as coleções" usam os banners ativos; sem banner, mantêm o visual padrão
- Links validados (`modules/banners/validation.ts`): só endereços da loja ou https (bloqueia `javascript:` e similares)

## 0.18.0 — Arara, desenhos e página de produto (inspirada nas referências da Bre)
- Home: seção "Na arara" — peças penduradas em cabides desenhados num varão, com rolagem, setas, balanço ao passar o mouse e etiquetas reais (Novo ≤ 30 dias, Últimas unidades, Esgotado). Nada de desconto ou avaliação inventados
- `ShirtArt`: camiseta desenhada (SVG) na cor da variação com o peixe dourado; aparece quando o produto ainda não tem foto (card, galeria, arara e detalhe)
- Página de produto: miniaturas na lateral, zoom em tela cheia (Esc fecha), selos, link "Guia de medidas" que abre a aba de medidas, item "Trocas e devoluções" na faixa de confiança, abas (Descrição, Tecido e cuidados, Medidas, Entrega e trocas) com imagem de detalhe (2ª foto ou desenho) e "Você também pode gostar" (mesma categoria)
- Mais cores no mapa `lib/colors.ts` (off-white, vinho, cinza, azul, verde, rosa, nude etc.)
- Teste de integração tira da loja o produto de teste ao terminar

## 0.19.0 — Fase 2: Minha conta (e-mail e senha)
- Loja: `/conta/cadastro`, `/conta/entrar`, `/conta/esqueci-senha`, `/conta/nova-senha`, e área logada com **Meus pedidos**, **Endereços** (principal, editar, excluir; CEP preenche o endereço) e **Meus dados** (nome, telefone, CPF, trocar senha, excluir conta)
- Checkout: logada, nome/e-mail/CPF/telefone e endereço principal vêm preenchidos; opção "Salvar este endereço na minha conta"; o pedido fica ligado à conta (definido no servidor)
- Sessão com escopo (`lib/session.ts`): token de cliente não abre o painel e vice-versa; tokens de admin antigos continuam válidos
- Segurança: limite de tentativas no login/cadastro/recuperação; link de nova senha guardado só como hash, 1 h, uso único; trocar senha derruba outras sessões; redirecionamento pós-login só para páginas internas
- E-mails: boas-vindas e "Crie uma nova senha" (precisam do Resend configurado)
- Cabeçalho e rodapé: link "Minha conta" (o "Acompanhar pedido" continua)
- Migration `minha_conta` (só acrescenta: tabelas `Address` e `PasswordReset`, coluna `User.passwordChangedAt`)
- Testes: `tests/unit/account.test.ts` e `tests/integration/account.test.ts`

## 0.20.0 — Catálogo das 18 estampas + foto por cor
- `catalogo/`: 53 fotos das camisetas (preta, azul e nude), recortadas dos prints do PDF e nomeadas `<estampa>-<cor>.webp`; `catalogo.json` com nomes, descrições (só o que está na estampa) e preços R$ 59,99 / atacado R$ 49,99; `LEIA-ME.md` com a tabela
- `npm run catalogo:importar` (`scripts/importar-catalogo.ts`): cria produtos, variações e fotos; não duplica (pula slug existente) e para se categoria/tamanhos não estiverem definidos
- Foto por cor: `ProductImage.color` (migration `foto_por_cor`, só acrescenta). Na página do produto, escolher a cor troca a galeria (`ProductShowcase`, `modules/products/images.ts`); no painel, cada foto tem "Cor da foto"
- Aba de detalhe mostra um close da estampa (foto principal ampliada)
- Cores: "Azul" agora é o azul-marinho das peças e "Nude" foi ajustado ao tom das fotos
- Página 9 do PDF: a foto nude é de outra estampa; não foi usada (ver `catalogo/LEIA-ME.md`)
- Decisões da Bre: categoria nova **Unissex** (criada pelo importador; link no menu, na busca e em Coleções), tamanhos P/M/G/GG, estoque inicial 1000 por variação (camisetas lisas prontas, estampa feita sob encomenda), publicadas; "Jesus, Meu Melhor Amigo" só em preta e azul

## 0.20.1 — Foto oficial no lugar do desenho
- Pedido da Bre: o desenho da camiseta (`ShirtArt`, removido) foi trocado por **fotos oficiais da KADOSH** (`public/img/camiseta-oficial-{preta,azul,nude}.webp`, estampa "Jesus é a Luz do Mundo") onde o produto ainda não tem foto: card, galeria, arara e close de detalhe
- A foto escolhida segue a cor da variação (azul → azul; cores claras → nude; escuras → preta) e sempre leva a etiqueta **"Foto ilustrativa"**, porque a estampa não é a do produto
- `next.config.mjs`: `next/image` também aceita `/img/**`

## 0.21.0 — Fotos melhores, peças sem fundo, parcelamento do PagBank e Unissex em todas
- Fotos do catálogo refeitas a partir dos recortes sem perda do PDF: ampliadas 2× (1080 px) com super-resolução (EDSR) e salvas em WebP qualidade 90 (antes: 540 px, qualidade 85). `next/image` usa qualidade 90 nas fotos de produto (`images.qualities` no `next.config.mjs`)
- `npm run catalogo:atualizar-fotos` (`scripts/atualizar-fotos-catalogo.ts`): troca no banco as fotos já importadas pelas novas, por produto e cor; não mexe em preço, estoque nem variações; pode rodar de novo
- Arara: camisetas do catálogo aparecem **recortadas, sem fundo**, no cabide da própria foto, presas ao varão por um gancho (`public/img/arara`, `components/store/cutouts.ts`); peças novas sem recorte continuam com a foto e o cabide desenhado
- Vitrine da home (`ScrollShowcase`): o desenho virou a **camiseta real sem fundo**, que aproxima na estampa e troca de cor (preta → azul → nude) enquanto as frases passam (`public/img/vitrine`)
- Vitrine usa a estampa "Ele Veio Para Salvar". Foto ilustrativa (produto sem foto) agora usa "Eu Sou", para não repetir "Jesus é a Luz do Mundo" (a DEMO, sem foto, mostrava essa)
- Parcelamento: tirado o "6x sem juros" fixo. Novo campo **Configurações → Pagamento → Parcelamento máximo**: vazio = o checkout do PagBank usa o padrão da conta e a loja diz só "Parcele no cartão de crédito"; preenchido = limita o checkout e mostra "Parcele em até Nx no cartão". A loja não promete "sem juros"
- Peças **Unissex** aparecem também em Masculino e Feminino (`categorySlugs` em `modules/products/queries.ts`)
- Testes: `tests/unit/categories.test.ts`

## 0.22.0 — Cupons, etiqueta pelo painel, avaliações, SEO, backup e prazo de produção
- **Prazo de produção** (pedido da Bre: até 3 dias úteis): Configurações → Pagamento → "Prazo de produção". Aparece na página do produto e é **somado ao prazo do frete** no checkout ("até N dias úteis (inclui até 3 de produção)")
- **Cupons** (`/admin/cupons`): percentual ou valor fixo, compra mínima, início/fim, limite total de usos, só 1ª compra, uma vez por cliente. Desconto sobre os produtos (já com atacado), nunca sobre o frete; **recalculado no servidor** no checkout e enviado ao PagBank como `discount_amount` (o webhook continua exigindo valor pago = total). O uso é reservado com o pedido e devolvido se ele expirar/cancelar. Regras puras em `modules/coupons/rules.ts`. Campo "Cupom de desconto" no resumo do checkout (tentativas limitadas)
- **Etiqueta SuperFrete pelo painel** (pedido pago → "Gerar etiqueta"): envia o frete, paga com o saldo da carteira SuperFrete, salva rastreio e passa o pedido para "Pronto para envio"; botões Imprimir, Atualizar rastreio e Cancelar (antes da postagem). Remetente em Configurações → Remetente da etiqueta. Declaração de conteúdo (sem NF-e). Endpoints conforme a referência oficial (`/api/v0/cart`, `/checkout`, `/tag/print`, `/order/info`, `/order/cancel`). O e-mail com rastreio continua saindo ao marcar "Enviado"
- **Avaliações**: só cliente logada com **pedido entregue** daquela peça; nota, texto e foto opcional (JPG/PNG/WebP até 3 MB, tipo conferido pelos bytes); nome público "Maria S."; moderação em `/admin/avaliacoes` (publicar, recusar, excluir). Página do produto mostra média, estrelas e "compra verificada"; Minha conta lista "Avalie suas compras". Excluir a conta apaga as avaliações e fotos
- **SEO**: `sitemap.xml` (com fotos), `robots.txt`, `metadataBase`, título/descrição/canonical/Open Graph por produto e categoria, filtros fora do índice, dados estruturados `Product` (preço, disponibilidade, nota) e `Organization`/`WebSite`, e **feed** `/feed/google.xml` (um item por cor/tamanho) para Google Merchant Center e catálogo do Instagram
- **Backup diário** (`.github/workflows/backup.yml`): `pg_dump` 18 do Neon às 03:17, **criptografado (AES-256)** porque o repositório é público, guardado 30 dias. Passo a passo de ligar e restaurar em `docs/BACKUP.md`
- Migration `cupons_etiqueta_avaliacoes` (só acrescenta: tabelas `Coupon` e `Review`, colunas de cupom e etiqueta em `Order`)
- Testes: `coupons`, `superfrete-label`, `reviews-seo` (unitários) e cupom no fluxo de pedido (integração)

## 0.23.0 — Celular e atalho para o painel
- **Atalho para o painel**: com a administradora logada, aparece o botão "Painel" no topo da loja; link discreto "Área administrativa" no rodapé e no menu do celular (o painel continua protegido por senha)
- **Celular**: campos com letra de 16px (o iPhone dava zoom ao tocar em e-mail/senha e a página ficava cortada); "Explore as coleções" vira deslize lateral no celular em vez da rolagem presa; vitrine e atacado com animação mais curta (home ~30% menor para rolar); menu lateral rola em celulares pequenos

- E-mail transacional ligado: chave do Resend e remetente contato@kadoshinchrist.com.br configurados no Netlify (domínio verificado no Resend)

## 0.24.0 — E-mails com a logo
- Cabeçalho dos e-mails com a **logo em imagem** (peixe dourado + KADOSH, `public/img/email-logo.png`; se o leitor bloquear imagens, aparece "KADOSH" escrito em dourado), faixa dourada e rodapé preto com "Vista sua fé. Expresse sua essência." e links Loja · Minha conta · Fale conosco
- Boas-vindas com título neutro ("Boas-vindas à KADOSH")

- E-mails no modo escuro (Gmail no celular): logo com fundo transparente e fundos preto/dourado travados com gradiente, para o Gmail não inverter as cores

## 0.25.0 — Backup diário no próprio site
- **Backup diário automático sem configuração**: função agendada do Netlify (`daily-backup`, 03:17) exporta todas as tabelas (JSON compactado) para o Netlify Blobs privado, guardando 30 dias
- **Painel → Backups**: lista, download (só admin) e botão "Fazer backup agora"
- `scripts/restaurar-backup.ts`: restaura num banco vazio (branch nova do Neon); recusa banco com dados. Testado: backup + restauração com contagens idênticas
- Teste garante que toda tabela nova entre no backup
- Workflow do GitHub vira cópia extra opcional (só manual), pois exige segredos

## 0.25.1 — Revisão de segurança (checklist "o que um hacker testa")
- Revisados os 14 testes: /admin, troca de ID, chaves no navegador, preço, quantidade negativa, Pix falso, cupom repetido, premium, admin no cadastro, adivinhar código, IA, script (XSS), senhas no GitHub, banco aberto. Tudo já protegido, exceto:
- **Página do pedido** (`/pedido/[id]`): rua e número agora só para a dona logada ou a admin; quem tem só o link vê a cidade/UF

## 0.25.2 — Google Search Console
- Meta tag de verificação do Google (`verification.google` em `src/app/layout.tsx`)

## 0.25.3 — Tarefas automáticas e diagnóstico do frete
- `CRON_SECRET` recadastrado no Netlify: a liberação de reservas (a cada 10 min) estava recebendo 401 e o backup diário automático também falharia
- Cotação da SuperFrete registra no log a resposta quando não há opções (para diagnosticar "Nenhuma modalidade de entrega disponível")
