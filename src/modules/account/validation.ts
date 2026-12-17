import { z } from "zod";
import { isValidCpf } from "@/lib/validations/cpf";
import { checkoutSchema } from "@/lib/validations/checkout";

const digits = (v: string) => v.replace(/\D/g, "");

/** Senha da cliente: 8+ caracteres com letra e número (sem regras chatas além disso). */
export const passwordSchema = z.string()
  .min(8, "A senha precisa ter ao menos 8 caracteres.")
  .max(200, "Senha longa demais.")
  .refine((v) => /[A-Za-zÀ-ÿ]/.test(v) && /\d/.test(v), "Use letras e números na senha.");

export const emailSchema = z.string().trim().toLowerCase().email("E-mail inválido.").max(160);
const nameSchema = z.string().trim().min(5, "Informe o nome completo.").max(120).refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome.");
const phoneSchema = z.string().transform(digits).pipe(z.string().min(10, "Telefone inválido.").max(11, "Telefone inválido."));
const optionalCpf = z.string().transform(digits).refine((v) => v === "" || isValidCpf(v), "CPF inválido.");

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirm: z.string(),
  accept: z.literal("on", { errorMap: () => ({ message: "Para criar a conta, aceite os termos e a política de privacidade." }) }),
}).refine((d) => d.password === d.confirm, { message: "As senhas não conferem.", path: ["confirm"] });

export const profileSchema = z.object({
  name: nameSchema,
  phone: z.union([z.literal(""), phoneSchema]),
  cpf: optionalCpf,
});

export const addressSchema = checkoutSchema.shape.address.extend({
  recipient: nameSchema,
  label: z.string().trim().max(40).optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

/** Só caminhos internos da loja (evita redirecionar para fora depois do login). */
export function safeBack(v: unknown, fallback = "/conta") {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") && !v.startsWith("/admin") ? v : fallback;
}
