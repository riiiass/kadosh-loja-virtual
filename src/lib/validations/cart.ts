import { z } from "zod";

export const cartInputSchema = z.object({
  items: z.array(z.object({
    variantId: z.string().min(1).max(60),
    quantity: z.number().int().min(1).max(999),
  })).max(100),
  /** cupom opcional: só o código; o desconto é calculado no servidor */
  couponCode: z.string().trim().max(40).optional(),
});
export type CartInput = z.infer<typeof cartInputSchema>;
