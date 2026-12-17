import { prisma } from "@/lib/prisma";
import { calculateShipping, type ShippingOption } from "@/lib/integrations/superfrete/client";
import type { CartView } from "@/modules/cart/types";

/** Cotação real na SuperFrete com peso/medidas cadastrados em cada produto. Nunca inventa valores. */
export async function getShippingOptions(zip: string, view: CartView): Promise<ShippingOption[]> {
  const ids = [...new Set(view.lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const items = view.lines.map((l) => {
    const p = byId.get(l.productId)!;
    return { quantity: l.quantity, weight: p.weightGrams / 1000, length: p.lengthCm, width: p.widthCm, height: p.heightCm };
  });
  // seguro pelo valor dos produtos (sem frete)
  return calculateShipping(zip, items, view.subtotalCents / 100);
}
