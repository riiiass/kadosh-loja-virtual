/**
 * Fluxo de pedido ponta a ponta contra um Postgres DE TESTE (nunca o Neon de produção):
 * carrinho → pedido com reserva → pagamento aprovado → PAID + baixa de estoque + e-mail.
 * PagBank, SuperFrete e e-mail são simulados aqui; a integração real é testada no sandbox (docs/PAYMENTS.md).
 *
 * Só roda com TEST_DATABASE_URL definido (ex.: Postgres local ou do CI, já com `prisma migrate deploy`).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url; // antes de qualquer import do Prisma

const sent: { to: string; subject: string }[] = [];
vi.mock("@/lib/integrations/email", () => ({ sendEmail: async (to: string, subject: string) => { sent.push({ to, subject }); } }));
vi.mock("@/lib/integrations/superfrete/client", () => ({
  calculateShipping: async () => [{ id: 1, name: "PAC (teste)", company: "Correios", priceCents: 1500, days: 5 }],
}));
vi.mock("@/lib/integrations/pagbank/client", () => ({
  createCheckout: async () => ({ id: "CHEC_TESTE", payUrl: "https://sandbox.pagseguro.example/pay" }),
}));

describe.skipIf(!url)("fluxo de pedido (banco de teste)", async () => {
  const { prisma } = await import("@/lib/prisma");
  const { createOrder, startPayment, releaseExpiredOrders } = await import("@/modules/orders/service");
  const { applyPaymentResult } = await import("@/modules/payments/service");

  const tag = `it-${Date.now()}`;
  let productId = "";
  const variants: { id: string }[] = [];

  const input = (items: { variantId: string; quantity: number }[]) => ({
    items, shippingServiceId: 1,
    customer: { name: "Cliente Teste", email: "cliente@teste.local", phone: "85999998888", cpf: "52998224725" },
    address: { zip: "60000000", state: "CE", city: "Fortaleza", district: "Centro", street: "Rua Teste", number: "1" },
  });
  const stock = async (id: string) => prisma.productVariant.findUniqueOrThrow({ where: { id }, select: { stock: true, reserved: true } });

  beforeAll(async () => {
    const cat = await prisma.category.upsert({ where: { slug: "masculino" }, update: {}, create: { name: "Masculino", slug: "masculino" } });
    const p = await prisma.product.create({
      data: { name: `Camiseta ${tag}`, slug: tag, description: "Produto de teste automatizado.", categoryId: cat.id, retailPriceCents: 5990, wholesalePriceCents: 3990, wholesaleMinQty: 10, published: true },
    });
    productId = p.id;
    for (const size of ["P", "M"]) variants.push(await prisma.productVariant.create({ data: { productId, sku: `${tag}-${size}`, color: "Preto", size, stock: 20 } }));
  });

  afterAll(async () => {
    // pedidos de teste apontam para o produto: em vez de apagar, tira da loja
    await prisma.product.update({ where: { id: productId }, data: { published: false, archived: true } });
    await prisma.$disconnect();
  });

  it("varejo: reserva, paga, baixa estoque e envia e-mail", async () => {
    const order = await createOrder(input([{ variantId: variants[0].id, quantity: 2 }]));
    expect(order.status).toBe("PENDING_PAYMENT");
    expect(order.subtotalCents).toBe(2 * 5990);
    expect(order.totalCents).toBe(2 * 5990 + 1500);
    expect(await stock(variants[0].id)).toEqual({ stock: 20, reserved: 2 });

    expect(await startPayment(order)).toContain("https://");
    expect(sent.some((m) => m.to === "cliente@teste.local" && m.subject === `Recebemos seu pedido #${order.number}`)).toBe(true);

    const pay = { provider: "pagbank", orderId: order.id, externalId: `CHAR_${tag}_1`, rawStatus: "PAID", outcome: "approved" as const, method: "PIX", amountCents: order.totalCents };
    await applyPaymentResult(pay);
    await applyPaymentResult(pay); // webhook repetido: idempotente

    const after = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after.status).toBe("PAID");
    expect(await stock(variants[0].id)).toEqual({ stock: 18, reserved: 0 });
    expect(await prisma.stockMovement.count({ where: { orderId: order.id, type: "OUT" } })).toBe(1);
    expect(sent.filter((m) => m.to === "cliente@teste.local" && m.subject === `Pagamento confirmado — pedido #${order.number}`)).toHaveLength(1);
  });

  it("atacado: tamanhos do mesmo modelo somam para o mínimo", async () => {
    const order = await createOrder(input([{ variantId: variants[0].id, quantity: 6 }, { variantId: variants[1].id, quantity: 4 }]));
    expect(order.subtotalCents).toBe(10 * 3990);
    expect(order.items.every((i) => i.pricingMode === "WHOLESALE" || i.unitPriceCents === 3990)).toBe(true);
  });

  it("valor divergente não marca como pago", async () => {
    const order = await createOrder(input([{ variantId: variants[1].id, quantity: 1 }]));
    await applyPaymentResult({ provider: "pagbank", orderId: order.id, externalId: `CHAR_${tag}_2`, rawStatus: "PAID", outcome: "approved", amountCents: order.totalCents - 1 });
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("PENDING_PAYMENT");
  });

  it("reserva vencida volta ao estoque", async () => {
    const before = await stock(variants[1].id);
    const order = await createOrder(input([{ variantId: variants[1].id, quantity: 3 }]));
    expect((await stock(variants[1].id)).reserved).toBe(before.reserved + 3);
    await prisma.order.update({ where: { id: order.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await releaseExpiredOrders()).toBeGreaterThanOrEqual(1);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("CANCELLED");
    expect(await stock(variants[1].id)).toEqual(before);
  });

  it("cupom: desconto no total, limite de usos e uso devolvido quando o pedido expira", async () => {
    const code = `IT${Date.now()}`.slice(0, 30);
    const c = await prisma.coupon.create({ data: { code, type: "PERCENT", value: 10, maxUses: 1 } });
    const order = await createOrder({ ...input([{ variantId: variants[0].id, quantity: 2 }]), couponCode: code.toLowerCase() });
    expect(order.discountCents).toBe(Math.floor((2 * 5990) / 10));
    expect(order.totalCents).toBe(2 * 5990 - order.discountCents + 1500);
    expect(order.couponCode).toBe(code);
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usedCount).toBe(1);

    // limite atingido: segundo pedido é recusado
    await expect(createOrder({ ...input([{ variantId: variants[0].id, quantity: 1 }]), couponCode: code })).rejects.toMatchObject({ code: "COUPON" });

    // pedido expira: uso volta
    await prisma.order.update({ where: { id: order.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await releaseExpiredOrders();
    expect((await prisma.coupon.findUniqueOrThrow({ where: { id: c.id } })).usedCount).toBe(0);
    await prisma.coupon.update({ where: { id: c.id }, data: { active: false } });
  });

  it("cupom de primeira compra é recusado para quem já comprou", async () => {
    const code = `IT1A${Date.now()}`.slice(0, 30);
    await prisma.coupon.create({ data: { code, type: "FIXED", value: 1000, firstPurchaseOnly: true, active: true } });
    // cliente@teste.local já tem pedido pago no primeiro teste
    await expect(createOrder({ ...input([{ variantId: variants[0].id, quantity: 1 }]), couponCode: code })).rejects.toMatchObject({ code: "COUPON" });
    await prisma.coupon.update({ where: { code }, data: { active: false } });
  });
});
