import { prisma } from "@/lib/prisma";
import { priceCartFromDb } from "@/modules/cart/service";
import { getShippingOptions } from "@/modules/shipping/service";
import { createCheckout } from "@/lib/integrations/pagbank/client";
import { getSettings, installmentsMax } from "@/modules/settings/service";
import type { CheckoutInput } from "@/lib/validations/checkout";
import { OrderError } from "./errors";
import { sendOrderReceivedEmail } from "@/modules/notifications/orders";
import { checkCoupon } from "@/modules/coupons/service";

export const RESERVATION_MINUTES = 30;

/**
 * Cria o pedido (aguardando pagamento) e reserva o estoque na mesma transação.
 * Preços, estoque e frete são recalculados aqui; nada vindo do navegador é confiável.
 */
/** userId vem da sessão no servidor (nunca do navegador). */
export async function createOrder(input: CheckoutInput, opts: { userId?: string } = {}) {
  const view = await priceCartFromDb({ items: input.items });
  if (view.lines.length === 0) throw new OrderError("EMPTY", "Seu carrinho está vazio ou os itens ficaram indisponíveis.");
  if (view.removed.length || view.adjusted.length) throw new OrderError("STOCK", "Alguns itens não têm estoque suficiente. Revise o carrinho.");

  const options = await getShippingOptions(input.address.zip, view);
  const shipping = options.find((o) => o.id === input.shippingServiceId);
  if (!shipping) throw new OrderError("SHIPPING", "A opção de entrega escolhida não está mais disponível. Escolha novamente.");

  // cupom: validado de novo aqui, com o e-mail da compra (primeira compra / uso único)
  let coupon: { id: string; code: string; discountCents: number } | null = null;
  if (input.couponCode?.trim()) {
    const r = await checkCoupon(input.couponCode, view.subtotalCents, input.customer.email);
    if (!r.ok) throw new OrderError("COUPON", r.reason);
    coupon = { id: r.id, code: r.code, discountCents: r.discountCents };
  }
  const discountCents = coupon?.discountCents ?? 0;
  const totalCents = view.subtotalCents - discountCents + shipping.priceCents;
  const expiresAt = new Date(Date.now() + RESERVATION_MINUTES * 60_000);

  return prisma.$transaction(async (tx) => {
    for (const l of view.lines) {
      // reserva condicional: só reserva se ainda houver disponibilidade (protege contra vendas simultâneas)
      const affected = await tx.$executeRaw`
        UPDATE "ProductVariant" SET "reserved" = "reserved" + ${l.quantity}
        WHERE "id" = ${l.variantId} AND "active" = true AND ("stock" - "reserved") >= ${l.quantity}`;
      if (affected === 0) throw new OrderError("STOCK", `Estoque insuficiente para ${l.name} (${l.color}, ${l.size}).`);
    }
    if (coupon) {
      // uso do cupom reservado junto com o estoque (volta se o pedido for cancelado ou expirar)
      const used = await tx.$executeRaw`
        UPDATE "Coupon" SET "usedCount" = "usedCount" + 1
        WHERE "id" = ${coupon.id} AND "active" = true AND ("maxUses" IS NULL OR "usedCount" < "maxUses")`;
      if (used === 0) throw new OrderError("COUPON", "Este cupom acabou de atingir o limite de usos.");
    }

    const order = await tx.order.create({
      data: {
        status: "PENDING_PAYMENT",
        userId: opts.userId ?? null,
        subtotalCents: view.subtotalCents,
        discountCents,
        couponId: coupon?.id ?? null,
        couponCode: coupon?.code ?? null,
        shippingCents: shipping.priceCents,
        totalCents,
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        customerCpf: input.customer.cpf,
        address: JSON.parse(JSON.stringify(input.address)),
        shippingQuote: { ...shipping },
        expiresAt,
        items: {
          create: view.lines.map((l) => ({
            productId: l.productId, variantId: l.variantId, productName: l.name,
            sku: l.sku, color: l.color, size: l.size, quantity: l.quantity,
            unitPriceCents: l.unitPriceCents, pricingMode: l.mode,
          })),
        },
        payments: { create: { provider: "pagbank", status: "pending", amountCents: totalCents } },
      },
      include: { items: true },
    });

    await tx.stockMovement.createMany({
      data: order.items.map((it) => ({ variantId: it.variantId, type: "RESERVE" as const, quantity: it.quantity, orderId: order.id, reason: `Reserva do pedido #${order.number}` })),
    });
    return order;
  }, { timeout: 15_000 });
}

/** Cria o checkout de pagamento (PagBank). Se falhar, libera a reserva e cancela o pedido. */
export async function startPayment(order: Awaited<ReturnType<typeof createOrder>>) {
  try {
    const checkout = await createCheckout({
      orderId: order.id,
      customer: { name: order.customerName, email: order.customerEmail, cpf: order.customerCpf ?? "", phone: order.customerPhone },
      items: order.items.map((i) => ({ id: i.sku || i.variantId, name: `${i.productName} — ${i.color} ${i.size}`, quantity: i.quantity, unitPriceCents: i.unitPriceCents })),
      shippingCents: order.shippingCents,
      discountCents: order.discountCents,
      expiresAt: order.expiresAt!,
      installmentsLimit: installmentsMax(await getSettings()),
    });
    await prisma.payment.updateMany({ where: { orderId: order.id, externalId: null }, data: { provider: "pagbank", preferenceId: checkout.id, checkoutUrl: checkout.payUrl } });
    await sendOrderReceivedEmail(order, checkout.payUrl).catch((e) => console.error("[email pedido recebido]", e));
    return checkout.payUrl;
  } catch (e) {
    await cancelPendingOrder(order.id, "Falha ao criar o pagamento");
    throw e;
  }
}

/** Cancela um pedido ainda não pago e devolve a reserva ao estoque. Idempotente. */
export async function cancelPendingOrder(orderId: string, reason: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({ where: { id: orderId, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
    if (claimed.count === 0) return false;
    const items = await tx.orderItem.findMany({ where: { orderId } });
    const o = await tx.order.findUnique({ where: { id: orderId }, select: { couponId: true } });
    if (o?.couponId) await tx.$executeRaw`UPDATE "Coupon" SET "usedCount" = GREATEST("usedCount" - 1, 0) WHERE "id" = ${o.couponId}`;
    for (const it of items) {
      await tx.$executeRaw`UPDATE "ProductVariant" SET "reserved" = GREATEST("reserved" - ${it.quantity}, 0) WHERE "id" = ${it.variantId}`;
      await tx.stockMovement.create({ data: { variantId: it.variantId, type: "RELEASE", quantity: it.quantity, orderId, reason } });
    }
    return true;
  });
}

export async function releaseExpiredOrders(): Promise<number> {
  const expired = await prisma.order.findMany({ where: { status: "PENDING_PAYMENT", expiresAt: { lt: new Date() } }, select: { id: true } });
  let released = 0;
  for (const o of expired) if (await cancelPendingOrder(o.id, "Reserva expirada")) released++;
  return released;
}
