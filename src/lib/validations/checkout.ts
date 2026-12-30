import { z } from "zod";
import { cartInputSchema } from "./cart";
import { isValidCpf } from "./cpf";

const digits = (v: string) => v.replace(/\D/g, "");

export const zipSchema = z.string().transform(digits).pipe(z.string().length(8, "CEP inválido."));

export const checkoutSchema = z.object({
  items: cartInputSchema.shape.items.min(1, "Seu carrinho está vazio."),
  shippingServiceId: z.number({ required_error: "Escolha uma opção de entrega.", invalid_type_error: "Escolha uma opção de entrega." }).int().positive("Escolha uma opção de entrega."),
  customer: z.object({
    name: z.string().trim().min(5, "Informe o nome completo.").max(120).refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome."),
    email: z.string().trim().toLowerCase().email("E-mail inválido."),
    phone: z.string().transform(digits).pipe(z.string().min(10, "Telefone inválido.").max(11, "Telefone inválido.")),
    cpf: z.string().refine(isValidCpf, "CPF inválido.").transform(digits),
  }),
  address: z.object({
    zip: zipSchema,
    state: z.string().trim().toUpperCase().length(2, "UF inválida."),
    city: z.string().trim().min(2, "Informe a cidade.").max(80),
    district: z.string().trim().min(2, "Informe o bairro.").max(80),
    street: z.string().trim().min(2, "Informe a rua.").max(120),
    number: z.string().trim().min(1, "Informe o número.").max(10),
    complement: z.string().trim().max(60).optional(),
  }),
  /** só para quem está logada: guarda o endereço em Minha conta */
  saveAddress: z.boolean().optional(),
  couponCode: z.string().trim().max(40).optional(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const quoteSchema = z.object({ zip: zipSchema, items: cartInputSchema.shape.items.min(1) });
