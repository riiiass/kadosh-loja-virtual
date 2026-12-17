import { prisma } from "@/lib/prisma";
import { sendOrderPaidEmail } from "@/modules/notifications/orders";
import type { PaymentUpdate } from "./types";

/**
 * Aplica um resultado de pagamento CONSULTADO na API oficial do provedor.
 * Idempotente: pode ser chamado várias vezes para o mesmo pagamento.
 */
export async function applyPaymentResult(p: PaymentUpdate): Promise<void> {
  const { orderId, externalId, amountCents } = p;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) { console.error("[payments] pedido não encontrado para o pagamento", externalId); return; }

  const data = { provider: p.provider, status: p.rawStatus, method: p.method, amountCents };
  const existing = await prisma.payment.findUnique({ where: { externalId } });
  if (existing) {
    await prisma.payment.update({ where: { externalId }, data });
  } else {
    // reaproveita o registro pendente criado com o pedido
    const pending = await prisma.payment.findFirst({ where: { orderId, externalId: null } });
    if (pending) await prisma.payment.update({ where: { id: pending.id }, data: { ...data, externalId } });
    else await prisma.payment.create({ data: { ...data, orderId, externalId } });
  }

  if (p.outcome === "approved") {
    if (amountCents !== order.totalCents) {
      console.error(`[payments] valor divergente no pedido #${order.number}: pago ${amountCents}, esperado ${order.totalCents}. Pedido NÃO marcado como pago.`);
      return;
    }
    const paid = await prisma.$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({ where: { id: orderId, status: "PENDING_PAYMENT" }, data: { status: "PAID", paidAt: new Date() } });
      if (claimed.count === 0) return false;
      for (const it of order.items) {
        // a reserva vira baixa definitiva de estoque
        await tx.$executeRaw`UPDATE "ProductVariant" SET "stock" = "stock" - ${it.quantity}, "reserved" = GREATEST("reserved" - ${it.quantity}, 0) WHERE "id" = ${it.variantId}`;
        await tx.stockMovement.create({ data: { variantId: it.variantId, type: "OUT", quantity: it.quantity, orderId, reason: `Venda do pedido #${order.number}` } });
      }
      return true;
    });
    if (paid) {
      await sendOrderPaidEmail(order).catch((e) => console.error("[payments] e-mail falhou", e));
    } else if (order.status === "CANCELLED") {
      console.error(`[payments] ATENÇÃO: pagamento aprovado para o pedido #${order.number}, que já estava cancelado/expirado. Revisar manualmente (estoque ou estorno).`);
    }
  } else if (p.outcome === "canceled") {
    // cobrança paga e depois cancelada no provedor = estorno
    await prisma.order.updateMany({ where: { id: orderId, status: { in: ["PAID", "PROCESSING", "READY_TO_SHIP"] } }, data: { status: "REFUNDED" } });
  }
}
