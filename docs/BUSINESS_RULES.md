# Regras de negócio

- **Atacado:** para cada modelo, Q = soma das unidades de todas as suas variações no carrinho. Q ≥ mínimo (padrão 10, configurável por produto) → todas as unidades do modelo usam o preço de atacado. Modelos diferentes nunca se somam; cores e tamanhos se misturam. Não é progressivo.
- **Estoque:** disponível = estoque − reservado. Reserva de 30 min ao criar o pedido; vira baixa no pagamento aprovado; é devolvida se o pedido expirar ou for cancelado.
- **Pedido:** guarda nome, SKU e preço do momento da compra. Status: PENDING_PAYMENT → PAID → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED; CANCELLED (só antes do pagamento); REFUNDED.
- **Pagamento:** o valor pago deve ser igual ao total do pedido.
Implementação e testes: `src/modules/pricing`, `tests/unit`.
