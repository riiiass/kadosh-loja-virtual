# Deploy (Netlify + Neon)

Passo a passo para a dona da loja (Windows, sem jargão): `docs/LANCAMENTO.md`.

1. **Neon:** use a URL *pooled* em `DATABASE_URL` e a direta em `DIRECT_URL`. Crie um branch do Neon para previews; nunca aponte previews para o banco de produção.
2. **Migrations (antes de publicar):** `DIRECT_URL=<produção> npx prisma migrate deploy` e `npx prisma db seed` (cria categorias e o administrador).
3. **Netlify:** conecte o repositório do GitHub (build: `npm run build`, Node 22). Cadastre as variáveis do `.env.example` no painel (escopos separados para produção e previews). Ative HTTPS e o domínio próprio.
4. **Variáveis obrigatórias:** DATABASE_URL, DIRECT_URL, AUTH_SECRET (≥ 32 caracteres), NEXT_PUBLIC_SITE_URL (https), PAGBANK_TOKEN, PAGBANK_ENV=production, SUPERFRETE_TOKEN, SUPERFRETE_ENV=production, SHIPPING_ORIGIN_ZIP, SHIPPING_CONTACT_EMAIL, CRON_SECRET. Opcionais: EMAIL_API_KEY, EMAIL_FROM, ADMIN_NOTIFY_EMAIL.
5. **PagBank:** use o token de produção da conta em `PAGBANK_TOKEN`. A URL do webhook (`https://SEUDOMINIO/api/webhooks/pagbank`) é enviada automaticamente em cada checkout.
6. **Reservas:** a função agendada `netlify/functions/release-reservations.mts` roda a cada 10 min e usa `CRON_SECRET`.
7. **Rollback:** republique um deploy anterior no painel do Netlify. Migrations não voltam sozinhas.
8. **Antes de vender:** faça uma compra de teste (token de sandbox do PagBank), confira o webhook, troque para credenciais de produção.
Prisma: o `schema.prisma` gera o motor para `native` e `rhel-openssl-3.0.x` (funções do Netlify em Node 22). Sem isso, as páginas que usam o banco falham no Netlify com "Query engine library … not found".
CI: o GitHub Actions sobe um Postgres descartável, aplica as migrations e roda o teste de integração do pedido (`tests/integration`). Esse teste só roda com `TEST_DATABASE_URL`; **nunca** aponte para o Neon de produção.
Fotos: no Netlify ficam no **Netlify Blobs** (stores `kadosh-media` e `kadosh-private`), sem variável para cadastrar. Fora do Netlify ficam na coluna `Media.data`. `MEDIA_STORAGE=db` força o banco. Detalhes em `src/lib/storage.ts`.
Limitação: o limitador de requisições é em memória (por instância); para tráfego alto, trocar por um compartilhado (ex.: Upstash).
