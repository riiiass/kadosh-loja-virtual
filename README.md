# Loja KADOSH — Moda Cristã

E-commerce (varejo + atacado) em Next.js, Prisma e PostgreSQL, com painel administrativo em `/admin`.

## Rodando localmente
1. `cp .env.example .env` e preencha (mínimo: DATABASE_URL, DIRECT_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD)
2. `npm install`
3. `npx prisma migrate dev` e `npx prisma db seed`
4. `npm run dev` → loja em http://localhost:3000 e painel em /admin

## Scripts
`npm test` · `npm run typecheck` · `npm run build` · `npm run db:seed`

Documentação em `docs/` (ARCHITECTURE, DATABASE, BUSINESS_RULES, PAYMENTS, SHIPPING, ADMIN, DEPLOYMENT, CHANGELOG).
