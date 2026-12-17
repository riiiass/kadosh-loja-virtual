import { z } from "zod";

const blank = (v: unknown) => (v === "" ? undefined : v);
const opt = z.preprocess(blank, z.string().optional());

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.preprocess(blank, z.string().url().default("http://localhost:3000")),
  PAGBANK_TOKEN: opt,
  PAGBANK_ENV: z.preprocess(blank, z.enum(["sandbox", "production"]).default("sandbox")),
  SUPERFRETE_TOKEN: opt,
  SUPERFRETE_ENV: z.preprocess(blank, z.enum(["sandbox", "production"]).default("sandbox")),
  SHIPPING_ORIGIN_ZIP: z.preprocess(blank, z.string().transform((v) => v.replace(/\D/g, "")).optional()),
  SHIPPING_CONTACT_EMAIL: opt,
  EMAIL_API_KEY: opt,
  EMAIL_FROM: opt,
  ADMIN_NOTIFY_EMAIL: opt,
  CRON_SECRET: opt,
});

export const env = schema.parse(process.env);

/** Erro de configuração pendente (token/chave ainda não informado pelo proprietário). */
export class ConfigError extends Error {}
export function need<T>(value: T | undefined, name: string): T {
  if (!value) throw new ConfigError(`Configuração pendente: variável ${name} não informada.`);
  return value;
}
