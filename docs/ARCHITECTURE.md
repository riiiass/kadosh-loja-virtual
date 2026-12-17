# Arquitetura

Monólito modular em Next.js (App Router). Camadas: `app/` (rotas e páginas, só orquestram) → `components/` (interface) → `modules/` (regras de negócio por domínio) → `lib/` (infra: Prisma, auth, integrações).

Módulos: `pricing` (motor varejo/atacado, puro), `cart`, `orders` (criação + reserva de estoque), `payments` (webhook), `shipping`, `products`, `settings`, `notifications`, `admin` (ações do painel), `contact`, `newsletter`.

Princípios: preços, estoque e frete sempre recalculados no servidor; pedido só é pago por webhook confirmado na API oficial; valores em centavos; cada ação do painel chama `requireAdmin()`.
Integrações em `lib/integrations/` (PagBank, SuperFrete, e-mail).
