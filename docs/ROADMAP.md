# Roadmap para terminar a KADOSH

Ordem de execução: **Fase 0 → 1 → 2 → 3**. Cada item tem critério de pronto. Itens marcados **[Bre]** dependem de algo que só a dona pode fazer (contas, fotos, dados legais): prepare o código e deixe instruções passo a passo para ela, sem inventar valores.

Ao terminar cada item: `npm run typecheck`, `npm test`, `npm run build` passando; atualizar `docs/CHANGELOG.md` e marcar aqui.

---

## Fase 0 — Saúde do código (antes de tudo)
- [x] Rodar `npm ci`, `npm run typecheck`, `npm test`, `npm run build` e corrigir todos os erros (o código foi escrito sem typecheck rodado).
- [x] Remover sobras: `src/components/admin/SalesChart.tsx` e pastas com nome `{...}` se existirem no PC dela.
- [x] Conferir o botão de tema claro/escuro do painel (ela relatou que não trocava). Pronto quando: alterna na hora, sobrevive a navegação e a F5.

## Fase 1 — Lançar (vender de verdade)
- [ ] **Deploy no Netlify** a partir deste repositório (Node 22). Variáveis no painel do Netlify conforme `docs/DEPLOYMENT.md`; `NEXT_PUBLIC_SITE_URL` com https. **[Bre]** criar conta/conectar repo e colar as variáveis. _Código pronto (0.15.0: motor do Prisma para o Netlify); falta a Bre seguir `docs/LANCAMENTO.md` §2._
- [x] Rodar `prisma migrate deploy` + seed no banco de produção (branch de produção do Neon) — sem reset. _Conferido em 17/12/2026: as 5 migrations aplicadas, 2 categorias e 1 admin; nada a rodar._
- [ ] **Compra de teste ponta a ponta** no sandbox (PagBank + SuperFrete): carrinho → checkout → pagar → webhook → pedido "Pago" no painel → estoque baixado → e-mail. Documentar o resultado. _Fluxo coberto por `tests/integration/order-flow.test.ts` (PagBank/SuperFrete simulados, roda no CI). Falta o sandbox real, que precisa dos tokens e do site em HTTPS: `docs/LANCAMENTO.md` §3._
- [ ] **E-mail transacional (Resend):** domínio verificado, templates bonitos (marca) para: pedido recebido, pagamento confirmado, pedido enviado (com rastreio), mensagem de contato para a admin. **[Bre]** conta Resend + DNS do domínio. _Templates prontos (0.15.0); falta conta e DNS: `docs/LANCAMENTO.md` §4._
- [ ] **Domínio próprio** + HTTPS. **[Bre]** comprar/apontar domínio.
- [ ] **Credenciais de produção** PagBank e SuperFrete, `*_ENV=production`. **[Bre]**
- [ ] **Segurança:** trocar senha do banco (Neon) e do painel; revisar CSP para o checkout do PagBank e imagens. _CSP revisada: o checkout redireciona para o PagBank (navegação não é bloqueada pela CSP) e as imagens são servidas pelo próprio site; sem mudança necessária. Falta a Bre trocar as senhas e o AUTH_SECRET: `docs/LANCAMENTO.md` §1._
- [ ] **Dados legais** nas políticas (nome empresarial, CNPJ/CPF, endereço — Decreto 7.962/2013) e decisão de NF-e x DC-e com o contador. **[Bre]** _Campos prontos em Configurações → Dados da empresa, exibidos no rodapé (0.15.0); falta preencher: `docs/LANCAMENTO.md` §7._
- [ ] **Cadastro real:** produtos, variações, medidas de embalagem e **fotos reais**. Apagar o produto DEMO. **[Bre]** fotos.

## Fase 2 — Nível de marca grande
- [x] **Fotos fora do banco:** migrar `Media`/uploads para armazenamento de objetos (ex.: Neon Storage, Cloudinary ou Netlify Blobs) com URL de CDN; manter atestados privados. Usar `next/image` com tamanhos responsivos. _Netlify Blobs (0.16.0): `src/lib/storage.ts`; atestados numa store privada; cache de CDN; `next/image` na loja._
- [x] **Banners administráveis** (modelo `Banner` já existe): CRUD no painel com upload, título, texto, link, ordem, ativo; hero e blocos de coleção da home passam a usar. _0.17.0: /admin/banners; sem banner ativo a home mantém a arte padrão._
- [x] **Minha conta (cliente):** cadastro/login (e-mail + senha ou link mágico), histórico de pedidos, endereços salvos, carrinho associado à conta. O link "Acompanhar pedido" continua funcionando para quem não tem conta. _0.19.0: e-mail + senha (escolha da Bre), pedidos, endereços, dados, troca/recuperação de senha, excluir conta; checkout preenchido. Ficou de fora: carrinho sincronizado entre aparelhos (o carrinho segue no navegador) e lista de clientes no painel._
- [ ] **Cupons:** modelo, regras (percentual/valor, mínimo, validade, limite de uso, primeira compra), aplicação no carrinho e checkout **recalculada no servidor** junto com o atacado; gestão no painel.
- [ ] **Frete grátis acima de X** e **desconto no Pix** (configuráveis no painel), com barra de progresso no carrinho e mini-carrinho.
- [ ] **Etiqueta pelo painel:** emitir etiqueta SuperFrete a partir do pedido pago, salvar rastreio automaticamente e enviar e-mail. Consultar a API oficial (developers.superfrete.com).
- [ ] **Avaliações** com nota, texto e foto, moderadas no painel; média na página do produto; só de quem comprou (pedido entregue).
- [ ] **Favoritos** e **"avise-me quando chegar"** para variações esgotadas (e-mail quando o estoque voltar).
- [ ] **Carrinho abandonado:** salvar e-mail no checkout e enviar lembrete (com consentimento) após X horas.
- [ ] **SEO e redes:** `sitemap.xml`, `robots.txt`, metadados e imagem Open Graph por produto, dados estruturados `Product`, feed para Google Merchant e catálogo do Instagram.
- [ ] **Métricas:** GA4 e Meta Pixel **só após consentimento** (banner de cookies LGPD), eventos de e-commerce (view_item, add_to_cart, begin_checkout, purchase).
- [ ] **Página de produto:** guia de medidas visual e "qual meu tamanho". _0.18.0: galeria com zoom, abas, "Guia de medidas" (texto do produto), relacionados e desenho da peça sem foto; falta a tabela visual e o "qual meu tamanho"._

## Fase 3 — Para durar (operação da confecção)
- [ ] **Backup diário** do banco (o Neon gratuito guarda poucas horas): exportação agendada para armazenamento externo + instrução de restauração.
- [ ] **Custo por peça e lucro:** cadastro de insumos (tecido, linha, etiqueta, embalagem, estampa) com custo; ficha técnica por produto (consumo por peça); custo de mão de obra a partir das diárias e da produção; painel mostra custo, margem e lucro por produto e por mês.
- [ ] **Estoque de matéria-prima:** entradas (compras), saídas, alerta de estoque baixo.
- [ ] **Ordem de produção:** criar OP (modelo, cores, tamanhos, quantidade) → lançar produção da equipe contra a OP → ao concluir, baixa insumos e soma ao estoque do produto acabado.
- [ ] **Usuários e permissões no painel:** papéis (admin, produção: só ponto/produção, vendas: só pedidos), histórico de quem alterou o quê.
- [ ] **Relatórios exportáveis** (CSV/Excel): vendas, pedidos, diárias da equipe por mês, produção.
- [ ] **Limitador de requisições compartilhado** (hoje é em memória por instância).
- [ ] **Testes E2E** (Playwright) dos fluxos: navegar, filtrar, comprar varejo, comprar atacado, pagar (sandbox), acompanhar pedido, painel (produto, pedido, funcionário).
- [ ] **Acessibilidade** (WCAG 2.2 AA) e **performance** (Core Web Vitals) revisadas antes do lançamento oficial.
