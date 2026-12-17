export type PricingMode = "RETAIL" | "WHOLESALE";

export interface PricingProduct {
  productId: string;
  retailPriceCents: number;
  wholesalePriceCents: number;
  wholesaleMinQty: number;
}

export interface PricingLineInput {
  variantId: string;
  productId: string;
  quantity: number;
}

export interface PricedLine extends PricingLineInput {
  unitPriceCents: number;
  lineTotalCents: number;
  mode: PricingMode;
}

export interface PricingResult {
  lines: PricedLine[];
  subtotalCents: number;
  /** Unidades que faltam por produto para liberar o atacado (0 quando já atingiu). */
  missingForWholesale: Record<string, number>;
}
