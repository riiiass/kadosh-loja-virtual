# Guia de lançamento — o que a Bre faz (Windows)

Este guia cobre os itens **[Bre]** da Fase 1 do `ROADMAP.md`. Siga na ordem. Onde aparecer `SEU-SITE`, use o endereço do seu site (primeiro o `.netlify.app`, depois o domínio próprio).

> Comandos são para o **PowerShell**, dentro da pasta do projeto:
> `cd C:\Users\Pc\OneDrive\Documentos\loja-kadosh`

---

## 0. Trazer as mudanças do GitHub para o seu PC

1. No GitHub, aceite (faça o *merge* do) Pull Request da branch `claude/fase-0-1` para a `main`.
2. No PowerShell:
   ```
   git pull
   npm install
   ```
   Se aparecer erro `EPERM` no `prisma generate`, é o OneDrive travando arquivos: feche o VS Code, pause a sincronização do OneDrive (ícone da nuvem → Pausar) e rode `npm install` de novo.

---

## 1. Segurança (faça ANTES de publicar)

As senhas já foram coladas em conversas, então considere-as expostas.

**1.1 Trocar a senha do banco (Neon)**
1. Entre em https://console.neon.tech → projeto **kadosh** → branch **production**.
2. Menu **Roles** → no usuário dono do banco (ex.: `neondb_owner`) clique em **Reset password** e confirme.
3. Clique em **Connect** (no topo) e copie as duas URLs novas: a **pooled** (tem `-pooler` no endereço) e a **direta** (sem `-pooler`).
4. No seu arquivo `.env`, substitua `DATABASE_URL` (pooled) e `DIRECT_URL` (direta). Guarde essas URLs para o passo 2 (Netlify).

**1.2 Gerar uma chave nova de sessão (AUTH_SECRET)**
Isso também desconecta qualquer sessão antiga do painel.
```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
Copie o resultado para `AUTH_SECRET` no `.env` (e use o mesmo no Netlify).

**1.3 Trocar a senha do painel**
1. No `.env`, coloque uma senha nova e forte em `ADMIN_PASSWORD` (mínimo 10 caracteres; use frase longa).
2. Rode:
   ```
   npx prisma db seed
   ```
   Deve aparecer `Administrador pronto: <seu e-mail>`. O seed **não apaga nada**: só cria categorias que faltarem e atualiza a senha.

---

## 2. Publicar no Netlify

O administrador e as categorias já existem no banco de produção. Antes do primeiro deploy, aplique as migrations novas (fotos, banners, Minha conta e foto por cor — só acrescentam tabelas e colunas, não apagam nada). No PowerShell, com o `.env` apontando para o Neon:
```
npx prisma migrate deploy
```
Deve terminar com `All migrations have been successfully applied.`

1. Entre em https://app.netlify.com e faça login **com o GitHub**.
2. **Add new project → Import an existing project → GitHub**. Autorize o Netlify e escolha o repositório **riiiass/kadosh-loja-virtual**.
3. Configurações de build (o Netlify detecta sozinho; confira):
   - Branch: `main`
   - Build command: `npm run build`
   - Node: 22 (já está no `netlify.toml`)
4. Antes de clicar em **Deploy**, abra **Add environment variables** e cadastre (uma por uma):

   | Variável | Valor |
   |---|---|
   | `DATABASE_URL` | URL **pooled** do Neon (passo 1.1) |
   | `DIRECT_URL` | URL **direta** do Neon |
   | `AUTH_SECRET` | o valor gerado no passo 1.2 |
   | `NEXT_PUBLIC_SITE_URL` | deixe `https://example.com` por enquanto; troque no passo 5 |
   | `CRON_SECRET` | gere outro valor com o mesmo comando do passo 1.2 |
   | `PAGBANK_TOKEN` / `PAGBANK_ENV` | token de **sandbox** / `sandbox` (passo 3) |
   | `SUPERFRETE_TOKEN` / `SUPERFRETE_ENV` | token de **sandbox** / `sandbox` (passo 3) |
   | `SHIPPING_ORIGIN_ZIP` | CEP de onde as peças saem (só números) |
   | `SHIPPING_CONTACT_EMAIL` | seu e-mail (a SuperFrete exige um contato) |
   | `EMAIL_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | passo 4 (pode deixar em branco por enquanto) |

   **Não** cadastre `ADMIN_EMAIL`/`ADMIN_PASSWORD` no Netlify: eles só servem para o seed no seu PC.
5. Clique em **Deploy**. Leva uns 3 minutos. Quando terminar, o Netlify mostra um endereço como `https://nome-aleatorio.netlify.app`.
6. Volte em **Site configuration → Environment variables**, troque `NEXT_PUBLIC_SITE_URL` por esse endereço (com `https://`, sem barra no fim) e vá em **Deploys → Trigger deploy → Deploy site** para publicar de novo.
7. Teste: abra o endereço, depois `/admin` e entre com o e-mail e a senha nova.

Se o deploy falhar, abra o deploy com erro, copie o final do log e me mande.

---

## 3. Compra de teste (sandbox)

Ainda com `PAGBANK_ENV=sandbox` e `SUPERFRETE_ENV=sandbox`:

**Tokens de teste**
- **PagBank:** crie uma conta em https://developer.pagbank.com.br (Portal do Desenvolvedor), entre no ambiente **Sandbox** e gere o **token**. Cole em `PAGBANK_TOKEN` no Netlify.
- **SuperFrete:** crie uma conta em https://sandbox.superfrete.com, gere o **token de API** na área de integrações e cole em `SUPERFRETE_TOKEN`.
- Depois de colar, faça **Trigger deploy** de novo.

**Roteiro da compra**
1. No site publicado, adicione uma peça ao carrinho e vá até o checkout.
2. Preencha os dados com um CPF válido, calcule o frete e escolha uma opção.
3. Você será levada para a página do PagBank. Pague com Pix de teste ou com um **cartão de teste** da página "Cartões de teste" da documentação do PagBank.
4. Abra `/admin/pedidos`. Em até 1 minuto o pedido deve aparecer como **Pago**.
5. Confira em **Estoque** que a quantidade da peça diminuiu.
6. Se o e-mail já estiver configurado (passo 4), confira a caixa de entrada.
7. Anote o resultado (deu certo / o que deu errado) e me mande. Se o pedido não ficar "Pago", abra no Netlify **Logs → Functions** e copie as linhas com `[webhook pagbank]`.

O fluxo inteiro (reserva → pago → baixa de estoque → e-mail) já é testado automaticamente no código, com o PagBank simulado. O que falta é a prova real com o sandbox.

---

## 4. E-mail transacional (Resend)

Os modelos já estão prontos, com a identidade da marca: pedido recebido, pagamento confirmado, pedido enviado (com rastreio) e mensagem de contato para você. Só falta a conta.

1. Crie a conta em https://resend.com.
2. **Domains → Add domain**. Use o seu domínio (passo 5) ou um subdomínio, ex.: `envio.seudominio.com.br`.
3. O Resend mostra alguns registros DNS (tipos **TXT** e **MX**). Cadastre cada um onde o DNS do domínio estiver: se seguir o passo 5, é no Netlify, em **Domains → seu domínio → DNS settings → Add new record**. Depois clique em **Verify** no Resend (pode levar de minutos a algumas horas).
4. **API Keys → Create API key** (permissão *Sending access*). Copie a chave (ela só aparece uma vez).
5. No Netlify, cadastre:
   - `EMAIL_API_KEY` = a chave
   - `EMAIL_FROM` = `KADOSH <pedidos@seudominio.com.br>` (precisa ser do domínio verificado)
   - `ADMIN_NOTIFY_EMAIL` = o e-mail onde você quer receber avisos de pedido pago e de contato
6. Faça **Trigger deploy** e teste pela página **Contato** do site: você deve receber o e-mail, e é só clicar em "Responder" para falar com a cliente.

---

## 5. Domínio próprio + HTTPS

1. Compre o domínio (para `.com.br`, em https://registro.br — precisa de CPF ou CNPJ).
2. No Netlify: **Domain management → Add a domain** → digite o domínio → escolha **usar o Netlify DNS**. Ele mostra 4 *nameservers* (ex.: `dns1.p01.nsone.net`).
3. No registro.br: entre no domínio → **DNS → Alterar servidores DNS** → cole os 4 nameservers → salve. A propagação pode levar até 24 h.
4. O HTTPS (cadeado) é ativado sozinho pelo Netlify quando o domínio passa a responder.
5. Troque `NEXT_PUBLIC_SITE_URL` para `https://seudominio.com.br` e faça **Trigger deploy**. Isso é importante: o endereço do webhook do PagBank é montado a partir dessa variável.

---

## 6. Credenciais de produção

Só depois que a compra de teste do passo 3 der certo:
1. **PagBank:** na sua conta PagBank (vendedor), gere o **token de produção** e cole em `PAGBANK_TOKEN`; mude `PAGBANK_ENV` para `production`.
   - **Parcelamento:** o site não promete "sem juros"; vale o padrão da sua conta PagBank. Veja no app do PagBank em quantas vezes o cartão pode ser parcelado e coloque esse número no painel → **Configurações → Pagamento → Parcelamento máximo**. O site passa a mostrar "Parcele em até Nx no cartão".
2. **SuperFrete:** na conta de produção (https://web.superfrete.com), gere o token, cole em `SUPERFRETE_TOKEN` e mude `SUPERFRETE_ENV` para `production`. Ligue no painel da SuperFrete as transportadoras que quer oferecer e coloque saldo para as etiquetas.
3. **Trigger deploy.** Faça uma compra real de valor baixo e, depois, cancele ou estorne pelo PagBank.

---

## 7. Dados legais e nota fiscal

1. No painel: **Configurações → Dados da empresa** → preencha nome empresarial, CNPJ (ou CPF) e endereço completo, e também o **e-mail de contato**. Eles aparecem no rodapé de todas as páginas, como exige o Decreto 7.962/2013.
2. Em **Configurações → Políticas**, revise os textos (privacidade, trocas, termos, entrega, pagamentos) com os seus dados. Prazo de arrependimento de 7 dias (CDC, art. 49) precisa estar na política de trocas.
3. Converse com o contador: emitir **NF-e** (se tiver CNPJ com inscrição estadual) ou **Declaração de Conteúdo (DC-e)** para enviar sem nota. Me conte a decisão para eu registrar na documentação.

---

## 8. Cadastro real

0. **As 18 camisetas do PDF já estão prontas para importar** (`catalogo/`). Depois de responder à Claude a categoria, os tamanhos e o estoque, e com as migrations aplicadas (seção 2), rode no PowerShell: `npm run catalogo:importar`. Detalhes em `catalogo/LEIA-ME.md`.
1. Para peças novas, painel → **Produtos → Novo produto**: nome, descrição, preços varejo/atacado, mínimo do atacado, **peso e medidas da peça embalada** (usados no frete; os valores padrão são provisórios), variações (cor × tamanho) com estoque e **fotos reais**.
2. Apague o produto **"Camiseta Kadosh Minimal (DEMO)"** (Produtos → abrir → arquivar/excluir).
3. Os 3 pedidos de teste antigos podem ficar: estão cancelados ou pendentes e não afetam o estoque depois que a reserva vence.

Quando terminar cada passo, me avise. Eu marco no `ROADMAP.md` e sigo para a Fase 2.
