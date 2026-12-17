# Regras de negócio

- **Atacado:** para cada modelo, Q = soma das unidades de todas as suas variações no carrinho. Q ≥ mínimo (padrão 10, configurável por produto) → todas as unidades do modelo usam o preço de atacado. Modelos diferentes nunca se somam; cores e tamanhos se misturam. Não é progressivo.
- **Estoque:** disponível = estoque − reservado. Reserva de 30 min ao criar o pedido; vira baixa no pagamento aprovado; é devolvida se o pedido expirar ou for cancelado.
- **Pedido:** guarda nome, SKU e preço do momento da compra. Status: PENDING_PAYMENT → PAID → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED; CANCELLED (só antes do pagamento); REFUNDED.
- **Pagamento:** o valor pago deve ser igual ao total do pedido.
Implementação e testes: `src/modules/pricing`, `tests/unit`.


## Minha conta (cliente)
- Login por **e-mail + senha** (scrypt). A conta é opcional: comprar sem conta continua funcionando, e "Acompanhar pedido" continua valendo para todos.
- Sessão da cliente usa cookie próprio (`kadosh_cliente`, 30 dias) e escopo `customer` no token: **nunca abre o painel**. Contas ADMIN não entram pela loja.
- O pedido é vinculado à conta (`Order.userId`) pelo servidor, a partir da sessão. Pedidos feitos sem estar logada **não** aparecem na conta (não há verificação de e-mail para ligá-los com segurança).
- "Esqueci minha senha": link por e-mail (Resend) válido por 1 h e uso único; a resposta da tela é a mesma exista ou não a conta. Trocar/recuperar a senha derruba as outras sessões.
- Excluir conta (LGPD): apaga a conta e os endereços; os pedidos ficam (obrigação fiscal) sem vínculo.
