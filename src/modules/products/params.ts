export type CatalogFilters = {
  categoria?: string;
  busca?: string;
  tamanho: string[];
  cor: string[];
  minCents?: number;
  maxCents?: number;
  disponivel: boolean;
  ordem: "recentes" | "menor" | "maior" | "vendidos";
};
type SP = Record<string, string | string[] | undefined>;

const arr = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const cents = (v?: string) => {
  if (!v) return undefined;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : undefined;
};

export function parseCatalogParams(sp: SP): CatalogFilters {
  const ordem = one(sp.ordem);
  return {
    categoria: one(sp.categoria) || undefined,
    busca: one(sp.busca)?.trim().slice(0, 60) || undefined,
    tamanho: arr(sp.tamanho),
    cor: arr(sp.cor),
    minCents: cents(one(sp.min)),
    maxCents: cents(one(sp.max)),
    disponivel: one(sp.disponivel) === "1",
    ordem: ordem === "menor" || ordem === "maior" || ordem === "vendidos" ? ordem : "recentes",
  };
}

/** Serializa os filtros em query string (usado para os "chips" de filtros ativos). */
export function filtersToQuery(f: CatalogFilters): string {
  const q = new URLSearchParams();
  if (f.busca) q.set("busca", f.busca);
  if (f.categoria) q.set("categoria", f.categoria);
  f.tamanho.forEach((t) => q.append("tamanho", t));
  f.cor.forEach((c) => q.append("cor", c));
  if (f.minCents !== undefined) q.set("min", String(f.minCents / 100));
  if (f.maxCents !== undefined) q.set("max", String(f.maxCents / 100));
  if (f.disponivel) q.set("disponivel", "1");
  if (f.ordem !== "recentes") q.set("ordem", f.ordem);
  const s = q.toString();
  return s ? `?${s}` : "";
}
