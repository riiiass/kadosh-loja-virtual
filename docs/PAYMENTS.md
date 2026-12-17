# Pagamentos (PagBank — Checkout)

Substituiu o Mercado Pago. Documentação: https://developer.pagbank.com.br/docs/checkout

Fluxo: carrinho → `POST /api/checkout` (recalcula preço, estoque e frete; cria pedido PENDING_PAYMENT; reserva estoque) → cria um **Checkout PagBank** (`POST /checkouts`, Pix e cartão em até 6x, frete como `shipping FIXED`, `reference_id` = id do pedido) → cliente paga na página do PagBank → webhook `POST /api/webhooks/pagbank`.

Regras:
- A volta para o site **não** confirma pagamento; a página do pedido só informa e se atualiza.
- O webhook confere o header `x-authenticity-token` = SHA-256 de `{PAGBANK_TOKEN}-{corpo bruto}`, registra o evento (idempotência), **consulta o pedido na API oficial** (`GET /orders/{id}`) e só então atualiza.
- O valor pago precisa ser igual ao total do pedido; divergência não marca como pago.
- Cobrança `PAID`: pedido vira PAID e a reserva vira baixa de estoque. Cobrança `CANCELED` de pedido já pago: REFUNDED.
- Reserva de 30 min; o checkout expira junto. Rota de liberação: `GET /api/cron/release-reservations`.
- Variáveis: `PAGBANK_TOKEN`, `PAGBANK_ENV` (sandbox|production).
- Teste local: o PagBank só notifica URL pública com HTTPS. Use um túnel (ngrok/Cloudflare Tunnel) em `NEXT_PUBLIC_SITE_URL`, ou teste o webhook após o deploy.
- Parcelamento sem juros: definido nas configurações da conta PagBank (o site limita a 6 parcelas).
