/**
 * Etiqueta SuperFrete gerada pelo painel: envia o frete, paga com o saldo da carteira, guarda rastreio e link.
 * O e-mail com o rastreio sai quando a Bre marca o pedido como "Enviado" (depois de postar).
 */
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { getSettings } from "@/modules/settings/service";
import { cancelLabel, createLabel, labelInfo, payLabel } from "@/lib/integrations/superfrete/client";
import type { LabelSender } from "@/lib/integrations/superfrete/mapper";

export const LABEL_STATUSES = ["PAID", "PROCESSING", "READY_TO_SHIP"] as const;

export class LabelError extends Error {}

async function sender(): Promise<LabelSender> {
  const s = await getSettings();
  const zip = env.SHIPPING_ORIGIN_ZIP ?? "";
  const missing = [
    !s.senderName.trim().includes(" ") && "nome (duas palavras)", !s.senderStreet && "rua", !s.senderDistrict && "bairro",
    !s.senderCity && "cidade", s.senderState.trim().length !== 2 && "UF", zip.length !== 8 && "CEP de origem (SHIPPING_ORIGIN_ZIP)",
  ].filter(Boolean);
  if (missing.length) throw new LabelError(`Preencha o remetente em Configurações → Remetente da etiqueta: ${missing.join(", ")}.`);
  return { name: s.senderName.trim(), street: s.senderStreet, number: s.senderNumber, complement: s.senderComplement, district: s.senderDistrict, city: s.senderCity, state: s.senderState.trim(), zip };
}

/** Cria a etiqueta (se ainda não houver) e tenta pagar. Retorna a mensagem para o painel. */
export async function generateLabel(orderId: string): Promise<string> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new LabelError("Pedido não encontrado.");
  if (!(LABEL_STATUSES as readonly string[]).includes(order.status)) throw new LabelError("A etiqueta só pode ser gerada para pedidos pagos que ainda não foram enviados.");

  let labelId = order.labelId;
  if (!labelId) {
    const quote = order.shippingQuote as { id?: number } | null;
    if (!quote?.id) throw new LabelError("O pedido não tem a transportadora escolhida.");
    const products = await prisma.product.findMany({ where: { id: { in: [...new Set(order.items.map((i) => i.productId))] } } });
    const byId = new Map(products.map((p) => [p.id, p]));
    const from = await sender();
    const created = await createLabel({
      number: order.number, customerName: order.customerName, customerEmail: order.customerEmail, customerCpf: order.customerCpf,
      address: order.address as never, serviceId: quote.id, subtotalCents: order.subtotalCents - order.discountCents,
      items: order.items.map((i) => ({ productName: i.productName, color: i.color, size: i.size, quantity: i.quantity, unitPriceCents: i.unitPriceCents })),
      packages: order.items.map((i) => {
        const p = byId.get(i.productId);
        return { quantity: i.quantity, weightGrams: p?.weightGrams ?? 300, lengthCm: p?.lengthCm ?? 30, widthCm: p?.widthCm ?? 25, heightCm: p?.heightCm ?? 2 };
      }),
    }, from, `${env.NEXT_PUBLIC_SITE_URL}/admin/pedidos/${order.id}`);
    labelId = created.id;
    // guarda já: se o pagamento falhar, a etiqueta continua no carrinho da SuperFrete e não é criada de novo
    await prisma.order.update({ where: { id: order.id }, data: { labelId, labelStatus: created.status } });
  }

  try {
    const paid = await payLabel(labelId);
    let tracking = paid.tracking;
    if (!tracking) tracking = (await labelInfo(labelId).catch(() => null))?.tracking ?? null;
    await prisma.order.update({
      where: { id: order.id },
      data: { labelStatus: paid.status, labelUrl: paid.url, ...(tracking ? { trackingCode: tracking } : {}), ...(order.status !== "READY_TO_SHIP" ? { status: "READY_TO_SHIP" } : {}) },
    });
    return tracking ? `Etiqueta paga. Rastreio ${tracking} salvo e pedido em “Pronto para envio”.` : "Etiqueta paga e pedido em “Pronto para envio”. O rastreio aparece depois: use “Atualizar rastreio”.";
  } catch (e) {
    console.error("[etiqueta] pagamento", e);
    return `Etiqueta criada no carrinho da SuperFrete, mas não foi paga: ${(e as Error).message} Adicione saldo na carteira SuperFrete e clique em “Pagar etiqueta”.`;
  }
}

export async function refreshLabel(orderId: string): Promise<string> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.labelId) throw new LabelError("Este pedido não tem etiqueta.");
  const info = await labelInfo(order.labelId);
  await prisma.order.update({ where: { id: order.id }, data: { labelStatus: info.status ?? order.labelStatus, ...(info.tracking ? { trackingCode: info.tracking } : {}) } });
  return info.tracking ? `Rastreio: ${info.tracking}.` : "A SuperFrete ainda não informou o rastreio.";
}

export async function voidLabel(orderId: string, by: string): Promise<string> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.labelId) throw new LabelError("Este pedido não tem etiqueta.");
  if (order.status === "SHIPPED" || order.status === "DELIVERED") throw new LabelError("O pedido já foi enviado: não dá para cancelar a etiqueta.");
  await cancelLabel(order.labelId, `Cancelado no painel por ${by}`);
  await prisma.order.update({ where: { id: order.id }, data: { labelId: null, labelStatus: null, labelUrl: null, trackingCode: null } });
  return "Etiqueta cancelada. O valor volta para a carteira da SuperFrete.";
}
