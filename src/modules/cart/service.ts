import { prisma } from "@/lib/prisma";
import { priceCart } from "@/modules/pricing/engine";
import type { CartInput } from "@/lib/validations/cart";
import type { CartLine, CartProductSummary, CartView } from "./types";

/**
 * Monta o carrinho a partir de ids + quantidades. Preços e estoque vêm SEMPRE do banco;
 * nada que o navegador enviar sobre preço é considerado.
 */
export async function priceCartFromDb(input: CartInput): Promise<CartView> {
  const requested = new Map<string, number>();
  for (const i of input.items) requested.set(i.variantId, (requested.get(i.variantId) ?? 0) + i.quantity);

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: [...requested.keys()] }, active: true, product: { published: true, archived: false } },
    include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } },
  });
  const byId = new Map(variants.map((v) => [v.id, v]));

  const removed: string[] = [];
  const adjusted: string[] = [];
  const kept: { variantId: string; productId: string; quantity: number; available: number }[] = [];

  for (const [variantId, wanted] of requested) {
    const v = byId.get(variantId);
    const available = v ? Math.max(0, v.stock - v.reserved) : 0;
    if (!v || available === 0) { removed.push(variantId); continue; }
    const quantity = Math.min(wanted, available);
    if (quantity < wanted) adjusted.push(variantId);
    kept.push({ variantId, productId: v.productId, quantity, available });
  }

  const products = [...new Map(kept.map((k) => [k.productId, byId.get(k.variantId)!.product])).values()];
  const priced = priceCart(
    kept.map((k) => ({ variantId: k.variantId, productId: k.productId, quantity: k.quantity })),
    products.map((p) => ({ productId: p.id, retailPriceCents: p.retailPriceCents, wholesalePriceCents: p.wholesalePriceCents, wholesaleMinQty: p.wholesaleMinQty })),
  );

  const lines: CartLine[] = priced.lines.map((l) => {
    const v = byId.get(l.variantId)!;
    return {
      variantId: l.variantId, sku: v.sku, productId: l.productId, slug: v.product.slug, name: v.product.name,
      color: v.color, size: v.size, imageUrl: v.product.images[0]?.url,
      quantity: l.quantity, available: kept.find((k) => k.variantId === l.variantId)!.available,
      retailPriceCents: v.product.retailPriceCents, unitPriceCents: l.unitPriceCents, lineTotalCents: l.lineTotalCents, mode: l.mode,
    };
  });

  const summaries: CartProductSummary[] = products.map((p) => {
    const qty = lines.filter((l) => l.productId === p.id).reduce((s, l) => s + l.quantity, 0);
    return {
      productId: p.id, name: p.name, quantity: qty, mode: qty >= p.wholesaleMinQty ? "WHOLESALE" : "RETAIL",
      wholesaleMinQty: p.wholesaleMinQty, wholesalePriceCents: p.wholesalePriceCents, missing: priced.missingForWholesale[p.id],
    };
  });

  const retailTotal = lines.reduce((s, l) => s + l.retailPriceCents * l.quantity, 0);
  return { lines, products: summaries, subtotalCents: priced.subtotalCents, savingsCents: retailTotal - priced.subtotalCents, removed, adjusted };
}
