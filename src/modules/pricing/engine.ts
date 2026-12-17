import type { PricedLine, PricingLineInput, PricingProduct, PricingResult } from "./types";

/**
 * Motor de precificação (puro, sem I/O).
 * Q = soma das quantidades de todas as variações de um MESMO produto.
 * Q >= wholesaleMinQty → todas as unidades daquele produto usam o preço de atacado.
 * Produtos diferentes nunca são somados.
 */
export function priceCart(
  lines: PricingLineInput[],
  products: PricingProduct[],
): PricingResult {
  const byId = new Map(products.map((p) => [p.productId, p]));
  const qtyByProduct = new Map<string, number>();

  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new Error(`Quantidade inválida para a variação ${line.variantId}`);
    }
    if (!byId.has(line.productId)) {
      throw new Error(`Produto não encontrado: ${line.productId}`);
    }
    qtyByProduct.set(line.productId, (qtyByProduct.get(line.productId) ?? 0) + line.quantity);
  }

  const priced: PricedLine[] = lines.map((line) => {
    const product = byId.get(line.productId)!;
    const total = qtyByProduct.get(line.productId)!;
    const wholesale = total >= product.wholesaleMinQty;
    const unitPriceCents = wholesale ? product.wholesalePriceCents : product.retailPriceCents;
    return {
      ...line,
      unitPriceCents,
      lineTotalCents: unitPriceCents * line.quantity,
      mode: wholesale ? "WHOLESALE" : "RETAIL",
    };
  });

  const missingForWholesale: Record<string, number> = {};
  for (const [productId, qty] of qtyByProduct) {
    missingForWholesale[productId] = Math.max(0, byId.get(productId)!.wholesaleMinQty - qty);
  }

  return {
    lines: priced,
    subtotalCents: priced.reduce((sum, l) => sum + l.lineTotalCents, 0),
    missingForWholesale,
  };
}
