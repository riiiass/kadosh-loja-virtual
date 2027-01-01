/**
 * Modelos de e-mail transacional com a identidade KADOSH. Funções puras (sem rede/banco), testadas.
 * HTML em tabelas e estilos inline: é o que os leitores de e-mail (Gmail, Outlook, iPhone) entendem.
 */
import { formatBRL } from "@/lib/utils";

export type Email = { subject: string; html: string };

const C = { ink: "#080808", gold: "#C9A15A", bone: "#F5F1E8", bronze: "#8C7655", text: "#1A1712", muted: "#6B5D49" };
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "Jost, 'Helvetica Neue', Arial, sans-serif";
/** Fundo fixo: o app do Gmail no modo escuro inverte "background", mas não "background-image". */
const solid = (c: string) => `background-color:${c};background-image:linear-gradient(${c},${c})`;

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px"><tr><td style="${solid(C.gold)};border-radius:2px">
<a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.ink};text-decoration:none">${esc(label)}</a>
</td></tr></table>`;
}

function layout(opts: { preheader: string; title: string; body: string; siteUrl: string }) {
  const site = esc(opts.siteUrl);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><style>:root{color-scheme:light only}</style><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:${C.bone}">
<span style="display:none!important;opacity:0;height:0;width:0;overflow:hidden">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bone}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF">
<tr><td align="center" style="${solid(C.ink)};padding:30px 24px 22px">
<a href="${site}" style="text-decoration:none"><img src="${site}/img/email-logo.png" width="170" height="77" alt="KADOSH" style="display:block;border:0;width:170px;height:auto;color:${C.gold};font-family:${SANS};font-size:24px;letter-spacing:8px"></a>
<div style="font-family:${SANS};font-size:10px;letter-spacing:4px;text-transform:uppercase;color:${C.bronze};margin-top:12px">Moda cristã</div>
</td></tr>
<tr><td style="${solid(C.gold)};height:3px;line-height:3px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:36px 32px 32px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.text}">
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:30px;font-weight:500;line-height:1.2;color:${C.ink}">${esc(opts.title)}</h1>
${opts.body}
</td></tr>
<tr><td align="center" style="${solid(C.ink)};padding:26px 32px;font-family:${SANS};font-size:12px;line-height:1.7;color:#BFB6A3">
<div style="font-family:${SERIF};font-size:20px;color:${C.bone};margin-bottom:12px">Vista sua fé. <span style="color:${C.gold}">Expresse sua essência.</span></div>
<a href="${site}/produtos" style="color:${C.gold};text-decoration:none">Loja</a> &nbsp;·&nbsp;
<a href="${site}/conta" style="color:${C.gold};text-decoration:none">Minha conta</a> &nbsp;·&nbsp;
<a href="${site}/contato" style="color:${C.gold};text-decoration:none">Fale conosco</a>
<div style="margin-top:14px;font-size:11px;color:${C.bronze}">KADOSH — Moda Cristã · ${site.replace(/^https?:\/\//, "")}<br>Este é um e-mail automático. Para falar com a gente, use a página de contato.</div>
</td></tr>
</table></td></tr></table></body></html>`;
}

type OrderLine = { productName: string; color: string; size: string; quantity: number; unitPriceCents: number };
export type OrderForEmail = {
  id: string; number: number; customerName: string;
  subtotalCents: number; shippingCents: number; discountCents?: number; totalCents: number;
  items: OrderLine[];
};

function itemsTable(o: OrderForEmail) {
  const rows = o.items.map((i) => `<tr>
<td style="padding:10px 0;border-bottom:1px solid #EDE6D6">${esc(i.productName)}<br><span style="font-size:13px;color:${C.muted}">${esc(i.color)} · ${esc(i.size)} · ${i.quantity}×</span></td>
<td align="right" style="padding:10px 0;border-bottom:1px solid #EDE6D6;white-space:nowrap">${formatBRL(i.unitPriceCents * i.quantity)}</td></tr>`).join("");
  const line = (label: string, v: string, strong = false) =>
    `<tr><td style="padding:4px 0;${strong ? `font-weight:600;color:${C.ink}` : `color:${C.muted}`}">${label}</td><td align="right" style="padding:4px 0;${strong ? `font-weight:600;color:${C.ink}` : ""}">${v}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px">${rows}
${line("Subtotal", formatBRL(o.subtotalCents))}
${o.discountCents ? line("Desconto", `− ${formatBRL(o.discountCents)}`) : ""}
${line("Frete", formatBRL(o.shippingCents))}
${line("Total", formatBRL(o.totalCents), true)}</table>`;
}

const firstName = (n: string) => esc(n.trim().split(/\s+/)[0] ?? n);
const orderUrl = (site: string, id: string) => `${site}/pedido/${id}`;

/** Logo após criar o pedido: ainda aguardando pagamento. */
export function orderReceivedEmail(o: OrderForEmail, siteUrl: string, payUrl?: string): Email {
  return {
    subject: `Recebemos seu pedido #${o.number}`,
    html: layout({
      siteUrl, preheader: `Pedido #${o.number} aguardando pagamento.`, title: "Recebemos seu pedido",
      body: `<p style="margin:0 0 12px">Olá, ${firstName(o.customerName)}! Que bom ter você com a KADOSH.</p>
<p style="margin:0">Seu pedido <strong>#${o.number}</strong> foi registrado e as peças estão <strong>reservadas por 30 minutos</strong> enquanto aguardamos o pagamento (Pix ou cartão, pelo PagBank).</p>
${itemsTable(o)}
${payUrl ? button(payUrl, "Concluir pagamento") : button(orderUrl(siteUrl, o.id), "Ver pedido")}
<p style="margin:16px 0 0;font-size:13px;color:${C.muted}">Se o pagamento não for concluído no prazo, a reserva é liberada automaticamente. Você recebe outro e-mail assim que o pagamento for confirmado.</p>`,
    }),
  };
}

/** Disparado pelo webhook do PagBank, depois da confirmação na API. */
export function orderPaidEmail(o: OrderForEmail, siteUrl: string): Email {
  return {
    subject: `Pagamento confirmado — pedido #${o.number}`,
    html: layout({
      siteUrl, preheader: `Pagamento do pedido #${o.number} confirmado.`, title: "Pagamento confirmado",
      body: `<p style="margin:0 0 12px">Olá, ${firstName(o.customerName)}!</p>
<p style="margin:0">Recebemos o pagamento do pedido <strong>#${o.number}</strong>. Agora começamos a separar e embalar suas peças com todo o cuidado.</p>
${itemsTable(o)}
${button(orderUrl(siteUrl, o.id), "Acompanhar pedido")}
<p style="margin:16px 0 0;font-size:13px;color:${C.muted}">Quando o pedido for enviado, mandaremos o código de rastreamento.</p>`,
    }),
  };
}

/** Disparado quando a admin marca o pedido como enviado. */
export function orderShippedEmail(o: { id: string; number: number; customerName: string; trackingCode: string; carrier?: string }, siteUrl: string): Email {
  return {
    subject: `Seu pedido #${o.number} foi enviado`,
    html: layout({
      siteUrl, preheader: `Código de rastreamento: ${o.trackingCode}`, title: "Seu pedido está a caminho",
      body: `<p style="margin:0 0 12px">Olá, ${firstName(o.customerName)}!</p>
<p style="margin:0">Seu pedido <strong>#${o.number}</strong> foi postado${o.carrier ? ` (${esc(o.carrier)})` : ""}.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr><td align="center" style="background:${C.bone};padding:18px">
<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.bronze}">Código de rastreamento</div>
<div style="margin-top:6px;font-size:22px;letter-spacing:2px;font-weight:600;color:${C.ink}">${esc(o.trackingCode)}</div>
</td></tr></table>
${button(orderUrl(siteUrl, o.id), "Acompanhar pedido")}`,
    }),
  };
}

/** Aviso interno de pedido pago, para a admin. */
export function adminOrderPaidEmail(o: OrderForEmail, siteUrl: string): Email {
  return {
    subject: `Novo pedido pago #${o.number} — ${formatBRL(o.totalCents)}`,
    html: layout({
      siteUrl, preheader: `${o.items.reduce((s, i) => s + i.quantity, 0)} peça(s) para separar.`, title: `Pedido #${o.number} pago`,
      body: `<p style="margin:0">Cliente: <strong>${esc(o.customerName)}</strong></p>${itemsTable(o)}${button(`${siteUrl}/admin/pedidos/${o.id}`, "Abrir no painel")}`,
    }),
  };
}

/** Mensagem do formulário de contato, para a admin (responder vai direto para a cliente). */
export function contactEmail(m: { name: string; email: string; subject: string; message: string }, siteUrl: string): Email {
  return {
    subject: `Contato: ${m.subject}`,
    html: layout({
      siteUrl, preheader: `${m.name} escreveu pelo site.`, title: "Nova mensagem pelo site",
      body: `<p style="margin:0 0 4px"><strong>${esc(m.name)}</strong> · <a href="mailto:${esc(m.email)}" style="color:${C.bronze}">${esc(m.email)}</a></p>
<p style="margin:0 0 16px;color:${C.muted}">Assunto: ${esc(m.subject)}</p>
<div style="background:${C.bone};padding:18px;white-space:normal">${esc(m.message).replace(/\n/g, "<br>")}</div>
<p style="margin:16px 0 0;font-size:13px;color:${C.muted}">É só responder este e-mail para falar com a cliente. A mensagem também fica no painel, em Mensagens.</p>`,
    }),
  };
}

/** Link de nova senha (Minha conta). O link vale 1 hora e uma única vez. */
export function passwordResetEmail(u: { name: string }, resetUrl: string, siteUrl: string): Email {
  return {
    subject: "Crie uma nova senha — KADOSH",
    html: layout({
      siteUrl, preheader: "O link vale por 1 hora.", title: "Nova senha",
      body: `<p style="margin:0 0 12px">Olá, ${firstName(u.name)}!</p>
<p style="margin:0">Recebemos um pedido para trocar a senha da sua conta. Clique no botão abaixo para criar uma nova. O link vale por <strong>1 hora</strong> e só pode ser usado uma vez.</p>
${button(resetUrl, "Criar nova senha")}
<p style="margin:0;font-size:13px;color:${C.muted}">Se não foi você, é só ignorar este e-mail: sua senha continua a mesma.</p>`,
    }),
  };
}

/** Boas-vindas ao criar a conta. */
export function welcomeEmail(u: { name: string }, siteUrl: string): Email {
  return {
    subject: "Sua conta KADOSH está pronta",
    html: layout({
      siteUrl, preheader: "Acompanhe pedidos e salve seus endereços.", title: "Boas-vindas à KADOSH",
      body: `<p style="margin:0 0 12px">Olá, ${firstName(u.name)}!</p>
<p style="margin:0">Sua conta foi criada. Nela você acompanha seus pedidos e guarda seus endereços para comprar mais rápido.</p>
${button(`${siteUrl}/conta`, "Ir para Minha conta")}`,
    }),
  };
}
