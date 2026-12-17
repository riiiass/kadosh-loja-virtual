# Frete (SuperFrete)

Substituiu o Melhor Envio (a conta não pôde ser criada). Documentação da API: https://developers.superfrete.com

- Cotação: `POST /api/shipping/quote` → `POST /api/v0/calculator` da SuperFrete, enviando os produtos (peso e medidas de cada um: `weightGrams`, `lengthCm`, `widthCm`, `heightCm`). A SuperFrete monta a caixa.
- Serviços cotados: PAC (1), SEDEX (2), Mini Envios (17), Jadlog (3), Loggi (31). Só aparecem os ligados na integração no painel da SuperFrete; Jadlog e Loggi dependem de ponto de postagem perto do CEP de origem.
- Seguro pelo valor dos produtos.
- No fechamento do pedido o frete é **cotado de novo no servidor**; o valor vindo do navegador nunca é usado.
- Sem token/CEP configurados, o checkout informa "configuração pendente" e não permite concluir.
- Variáveis: `SUPERFRETE_TOKEN`, `SUPERFRETE_ENV` (sandbox|production), `SHIPPING_ORIGIN_ZIP`, `SHIPPING_CONTACT_EMAIL`. Token de sandbox só funciona no sandbox; o de produção, só em produção.
- Etiquetas: emitidas no painel da SuperFrete (pagas com saldo); o código de rastreio é registrado no painel da loja.
