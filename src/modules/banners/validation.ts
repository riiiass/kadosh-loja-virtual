/** Regras puras dos banners (testadas em tests/unit/banners.test.ts). */
import { z } from "zod";

/** Só links internos ("/produtos?...") ou https externos. Bloqueia "javascript:", "//site" etc. */
export function safeHref(raw: string): string | null {
  const v = raw.trim();
  if (/^\/(?!\/)[^\s]*$/.test(v)) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export const bannerSchema = z.object({
  placement: z.enum(["HERO", "COLLECTION"], { errorMap: () => ({ message: "Escolha onde o banner aparece." }) }),
  title: z.string().trim().min(2, "Informe o título.").max(80, "Título com no máximo 80 caracteres."),
  subtitle: z.string().trim().max(200, "Texto com no máximo 200 caracteres.").transform((v) => v || null),
  buttonLabel: z.string().trim().max(30, "Texto do botão com no máximo 30 caracteres.").transform((v) => v || null),
  href: z.string().transform((v, ctx) => {
    const ok = safeHref(v);
    if (!ok) ctx.addIssue({ code: "custom", message: "Link inválido: use um endereço da loja (ex.: /produtos?categoria=feminino) ou https://." });
    return ok ?? "";
  }),
  position: z.coerce.number().int().min(0).max(999).default(0),
  active: z.boolean(),
});
export type BannerInput = z.infer<typeof bannerSchema>;

export function parseBannerForm(f: FormData) {
  return bannerSchema.safeParse({
    placement: f.get("placement"),
    title: String(f.get("title") ?? ""),
    subtitle: String(f.get("subtitle") ?? ""),
    buttonLabel: String(f.get("buttonLabel") ?? ""),
    href: String(f.get("href") ?? ""),
    position: String(f.get("position") ?? "0") || "0",
    active: f.get("active") === "on",
  });
}
