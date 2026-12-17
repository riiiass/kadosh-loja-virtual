# KADOSH — loja virtual + painel (contexto para o Claude Code)

E-commerce da **KADOSH — Moda Cristã** (camisetas e blusas, varejo e atacado) com painel administrativo e controle da equipe da confecção. Dona do projeto: **Bre (Brena)**. Fale sempre em **português do Brasil**, de forma clara e passo a passo: ela usa **Windows + PowerShell + VS Code**, e o projeto fica em `C:\Users\Pc\OneDrive\Documentos\loja-kadosh` (OneDrive; se `prisma generate` der EPERM, é o OneDrive travando arquivos).

O plano de trabalho pendente está em **`docs/ROADMAP.md`**. Comece por ele.

## Stack (decidida — não trocar sem pedir)
- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind 3 + framer-motion + lucide-react
- Prisma 6 + PostgreSQL no **Neon** (projeto `kadosh`, região São Paulo). `DATABASE_URL` = pooled, `DIRECT_URL` = direta
- Pagamento: **PagBank Checkout** (substituiu o Mercado Pago — ela quer receber o cartão na hora)
- Frete: **SuperFrete** (substituiu o Melhor Envio — ela não conseguiu conta lá)
- Deploy: **Netlify** (+ função agendada `netlify/functions/release-reservations.mts`). Ela **não usa** Vercel, Figma nem Sentry
- E-mail transacional: Resend (ainda sem chave)
- Testes: Vitest (`tests/unit`). CI: `.github/workflows/ci.yml`

## Arquitetura (monólito modular)
- `src/app` rotas (só orquestram) · `src/components` interface · `src/modules/<domínio>` regras de negócio · `src/lib` infra (prisma, auth, sessão, integrações em `lib/integrations/{pagbank,superfrete,email}`)
- Loja pública em `src/app/(store)`, painel em `src/app/admin/(panel)` (login em `/admin/login`)
- Docs técnicas em `docs/` (ARCHITECTURE, DATABASE, BUSINESS_RULES, PAYMENTS, SHIPPING, ADMIN, DEPLOYMENT, CHANGELOG). **Atualize o CHANGELOG a cada mudança.**

## Regras de negócio que não podem quebrar
- **Atacado:** por modelo, Q = soma das variações no carrinho; Q ≥ mínimo do produto (padrão 10) → todas as unidades daquele modelo no preço de atacado. Cores/tamanhos se misturam; modelos diferentes **nunca** se somam. Motor puro em `modules/pricing/engine.ts` (testado).
- Preço, estoque e frete são **sempre recalculados no servidor**; nada do navegador é confiável. Valores em **centavos** (Int).
- Estoque: disponível = `stock − reserved`; reserva atômica de 30 min ao criar pedido; vira baixa no pagamento; volta se expirar/cancelar.
- Pedido só vira **PAID** pelo webhook do PagBank (assinatura SHA-256 + idempotência + consulta à API + valor igual ao total). A página de retorno nunca confirma pagamento.
- Pedido guarda snapshot (nome, SKU, preço). Status: PENDING_PAYMENT → PAID → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED; CANCELLED; REFUNDED. Não existe "marcar como pago" manual.
- **WhatsApp nunca finaliza compra** (só canal de dúvidas).
- **Funcionários não são CLT: ganham por diária.** Cada dia com ponto = 1 diária. Fechamento = dias × diária + bônus − descontos − vales − pagamentos. Faltas/atestados não geram diária. Regras puras em `modules/hr/calc.ts`.
- Atestados são dado de saúde (LGPD): ficam em `Media` com `private = true`, servidos só para admin logada (`/api/media/[id]`). Nunca registrar CID.

## Convenções
- Fuso da loja: **America/Fortaleza (UTC−3 fixo)** — use `src/lib/time.ts`.
- Toda página/ação do painel chama `requireAdmin()` (não confiar só no middleware). Ações retornam `ActionState` e usam `components/admin/ActionForm`.
- Painel usa tokens de tema `adm-*` (tailwind.config.ts + `.admin` em globals.css), claro/escuro via cookie `kadosh_admin_theme`. Loja usa paleta da marca: preto #080808, dourado #C9A15A, off-white #F5F1E8, bronze #8C7655; títulos Cormorant Garamond, texto Jost.
- Logo: peixe (ichthys) dourado em traço + "KADOSH" espaçado (`components/ui/FishMark.tsx`, `Logo.tsx`).
- Não instalar dependência sem necessidade real; não refatorar o que não precisa.

## Comandos
```
npm install            # roda prisma generate (postinstall)
npm run dev            # http://localhost:3000  ·  painel em /admin
npm test               # vitest
npm run typecheck
npx prisma migrate dev --name <nome>   # só local, com revisão
npx prisma db seed     # categorias + admin (ADMIN_EMAIL/ADMIN_PASSWORD do .env)
```

## Proibido sem pedir à Bre
- `prisma migrate reset`, `db push --accept-data-loss`, DROP/DELETE em produção, ou qualquer migration destrutiva no Neon.
- Commitar `.env` ou qualquer token/senha (o `.gitignore` já cobre). Ela já colou senhas no chat: lembre-a de **trocar a senha do banco no Neon e a do painel** antes do lançamento.
- Inventar credenciais, valores de frete, CNPJ, dados de clientes ou depoimentos.
- Simular pagamento aprovado em produção.

## Estado em 17/12/2026 (conferido no banco)
- 1 admin criado · 1 produto publicado (provavelmente o DEMO) · **0 fotos** · 3 pedidos de teste, **nenhum pago** (webhook exige HTTPS) · 0 funcionários · migrations até `20261217175403_diarias` aplicadas.
- Repositório criado agora; **site ainda não publicado no Netlify**.
- Sem typecheck/build rodados fora do PC dela: o primeiro `npm run typecheck` e `npm run build` podem apontar erros — corrija antes de seguir.
