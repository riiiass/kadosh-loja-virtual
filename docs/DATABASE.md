# Banco de dados (PostgreSQL / Prisma)

Esquema em `prisma/schema.prisma`. Principais: Category, Product (preços em centavos, medidas de envio), ProductVariant (SKU, estoque, reservado), StockMovement (histórico), Order/OrderItem (snapshot), Payment, WebhookEvent (idempotência), User (ADMIN/CUSTOMER), Media (fotos), Setting, Banner, ContactMessage, NewsletterSubscriber.

Migrations: `npx prisma migrate dev --name <nome>` (local) e `npx prisma migrate deploy` (produção, com `DIRECT_URL`). Em produção, mudanças de schema em duas etapas (adicionar → migrar dados → remover).
