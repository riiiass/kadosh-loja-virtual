export type CartLine = {
  variantId: string; sku: string; productId: string; slug: string; name: string; color: string; size: string;
  imageUrl?: string; quantity: number; available: number;
  retailPriceCents: number; unitPriceCents: number; lineTotalCents: number; mode: "RETAIL" | "WHOLESALE";
};
export type CartProductSummary = {
  productId: string; name: string; quantity: number; mode: "RETAIL" | "WHOLESALE";
  wholesaleMinQty: number; wholesalePriceCents: number; missing: number;
};
export type CartView = {
  lines: CartLine[];
  products: CartProductSummary[];
  subtotalCents: number;
  savingsCents: number;
  /** variantIds que ficaram indisponíveis (removidos) ou tiveram a quantidade reduzida por estoque */
  removed: string[];
  adjusted: string[];
};
