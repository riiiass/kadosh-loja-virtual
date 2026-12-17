# Painel administrativo (/admin)

Acesso: `/admin/login`. O administrador é criado pelo seed (`ADMIN_EMAIL`, `ADMIN_PASSWORD` no `.env`, depois `npx prisma db seed`).

Segurança: senha com scrypt; sessão assinada (HMAC) em cookie HttpOnly de 7 dias; middleware + verificação em toda página e ação; limite de tentativas de login. `AUTH_SECRET` (≥ 32 caracteres) é obrigatório.

Módulos: Painel (vendas), Pedidos (status, rastreio, anotações), Produtos (dados, fotos, variações, arquivar/excluir), Categorias, Estoque (ajustes com histórico), Clientes, Mensagens, Configurações (contatos, textos, políticas, alerta de estoque).

Fotos: enviadas pelo painel, reduzidas no navegador (1600 px, WebP) e guardadas no próprio banco (tabela Media), servidas por `/api/media/[id]` com cache longo. Para um catálogo grande, migrar para armazenamento de objetos (Supabase Storage, Cloudinary ou Vercel Blob).

## Funcionários (confecção) — /admin/funcionarios

- **Visão geral:** ativos, presença de hoje (botões de entrada/saída), produção da equipe (14 dias), ranking do mês, faltas/atestados recentes e tabela da equipe.
- **Ficha mensal** (`/admin/funcionarios/[id]?mes=AAAA-MM`): ponto (rápido ou manual), produção por peça/modelo, faltas (não justificada, justificada, atestado com anexo), pagamentos/vales/bônus/descontos e fechamento do mês.
- **Pagamento por diária** (equipe não CLT): devido = dias com ponto × diária + bônus − descontos; saldo = devido − (vales + pagamentos). Faltas e atestados não geram diária; pagamentos extras entram como bônus.
- **Atestados:** guardados na tabela Media com `private = true`; `/api/media/[id]` só os entrega para administradora logada (404 para os demais) e sem cache. Atestado é dado de saúde (LGPD, art. 11): não registrar CID, acesso só da administração, excluir quando não for mais necessário.
- Regras puras em `src/modules/hr/calc.ts`, testadas em `tests/unit/hr.test.ts`.


## Banners (/admin/banners)
- **Destaque principal:** foto, título, texto, botão e link do topo da home. Vale o primeiro ativo (menor ordem).
- **Blocos de coleção:** cartões da faixa "Explore as coleções", na ordem definida.
- Links aceitos: endereços da loja (`/produtos?...`) ou `https://`. Imagens JPG/PNG/WebP até 3 MB; ao trocar ou excluir, a imagem antiga é apagada.
- Sem nenhum banner ativo, a home mostra a arte padrão (peixe dourado e os 4 blocos fixos).
