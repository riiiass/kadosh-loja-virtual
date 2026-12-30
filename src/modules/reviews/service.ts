import { prisma } from "@/lib/prisma";
import { summarize } from "./rules";

/** Produtos que a cliente recebeu (pedido entregue) e ainda não avaliou. */
export async function reviewableProducts(userId: string) {
  const items = await prisma.orderItem.findMany({
    where: { order: { userId, status: "DELIVERED" } },
    select: { productId: true, productName: true, orderId: true },
    orderBy: { order: { createdAt: "desc" } },
  });
  const done = new Set((await prisma.review.findMany({ where: { userId }, select: { productId: true } })).map((r) => r.productId));
  const seen = new Map<string, { productId: string; productName: string; orderId: string }>();
  for (const i of items) if (!done.has(i.productId) && !seen.has(i.productId)) seen.set(i.productId, i);
  const products = await prisma.product.findMany({ where: { id: { in: [...seen.keys()] } }, select: { id: true, slug: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  return [...seen.values()].filter((i) => byId.has(i.productId)).map((i) => ({ ...i, slug: byId.get(i.productId)!.slug, imageUrl: byId.get(i.productId)!.images[0]?.url ?? null }));
}

/** Pedido entregue desta cliente com o produto (prova de compra). */
export const deliveredOrderWith = (userId: string, productId: string) =>
  prisma.order.findFirst({ where: { userId, status: "DELIVERED", items: { some: { productId } } }, orderBy: { createdAt: "desc" }, select: { id: true } });

/** Avaliações aprovadas de um produto, com média. */
export async function productReviews(productId: string) {
  const reviews = await prisma.review.findMany({
    where: { productId, status: "APPROVED" }, orderBy: { createdAt: "desc" }, take: 50,
    select: { id: true, authorName: true, rating: true, text: true, mediaId: true, createdAt: true },
  });
  const all = await prisma.review.findMany({ where: { productId, status: "APPROVED" }, select: { rating: true } });
  return { reviews, ...summarize(all.map((r) => r.rating)) };
}
