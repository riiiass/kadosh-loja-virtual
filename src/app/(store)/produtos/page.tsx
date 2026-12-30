import type { Metadata } from "next";
import { ProductCard } from "@/components/products/ProductCard";
import { CatalogFilters } from "@/components/products/CatalogFilters";
import { Reveal } from "@/components/ui/Reveal";
import { getFilterOptions, listProducts } from "@/modules/products/queries";
import { parseCatalogParams, filtersToQuery, type CatalogFilters as Filters } from "@/modules/products/params";
import { toCardVariants } from "@/modules/products/mappers";
import Link from "next/link";
import { X } from "lucide-react";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const money = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function activeChips(f: Filters) {
  const chips: { label: string; next: Filters }[] = [];
  if (f.busca) chips.push({ label: `Busca: ${f.busca}`, next: { ...f, busca: undefined } });
  if (f.categoria) chips.push({ label: TITLES[f.categoria]?.replace("Coleção ", "") ?? f.categoria, next: { ...f, categoria: undefined } });
  f.tamanho.forEach((t) => chips.push({ label: `Tamanho ${t}`, next: { ...f, tamanho: f.tamanho.filter((x) => x !== t) } }));
  f.cor.forEach((c) => chips.push({ label: c, next: { ...f, cor: f.cor.filter((x) => x !== c) } }));
  if (f.minCents !== undefined) chips.push({ label: `A partir de ${money(f.minCents)}`, next: { ...f, minCents: undefined } });
  if (f.maxCents !== undefined) chips.push({ label: `Até ${money(f.maxCents)}`, next: { ...f, maxCents: undefined } });
  if (f.disponivel) chips.push({ label: "Disponíveis", next: { ...f, disponivel: false } });
  return chips;
}

const TITLES: Record<string, string> = { masculino: "Coleção Masculina", feminino: "Coleção Feminina", unissex: "Coleção Unissex" };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseCatalogParams(await searchParams);
  const title = (f.categoria && TITLES[f.categoria]) || "Produtos";
  // filtros de cor/tamanho/preço geram muitas combinações: o Google indexa só a categoria
  const filtered = f.tamanho.length > 0 || Object.keys(await searchParams).some((k) => k !== "categoria");
  return {
    title,
    description: `${title} KADOSH: camisetas cristãs no varejo e no atacado, com entrega para todo o Brasil.`,
    alternates: { canonical: f.categoria ? `/produtos?categoria=${f.categoria}` : "/produtos" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CatalogPage({ searchParams }: Props) {
  const filters = parseCatalogParams(await searchParams);
  const [products, options] = await Promise.all([listProducts(filters), getFilterOptions()]);
  const title = (filters.categoria && TITLES[filters.categoria]) || "Todos os produtos";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <Reveal className="mb-10 text-center">
        <h1 className="section-title">{title}</h1>
        <p className="mt-2 text-sm text-bronze">Estilo, propósito e fé para o seu dia a dia.</p>
        <div className="mx-auto mt-4 h-px w-16 bg-gold" />
      </Reveal>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside><CatalogFilters options={options} current={filters} /></aside>
        <section aria-live="polite">
          {activeChips(filters).length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2" aria-label="Filtros ativos">
              {activeChips(filters).map((c) => (
                <li key={c.label}><Link href={`/produtos${filtersToQuery(c.next)}`} className="inline-flex items-center gap-1.5 border border-ink/30 px-3 py-1 text-xs transition hover:border-ink hover:bg-ink hover:text-gold">{c.label}<X size={12} /></Link></li>
              ))}
            </ul>
          )}
          <p className="mb-4 text-xs text-bronze">{products.length} {products.length === 1 ? "produto" : "produtos"}</p>
          {products.length === 0 ? (
            <div className="border border-bronze/40 p-12 text-center">
              <p className="font-serif text-2xl">Nada por aqui</p>
              <p className="mt-2 text-sm text-bronze">Nenhum produto encontrado com esses filtros.</p>
              <a href="/produtos" className="btn-outline mt-6">Limpar filtros</a>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {products.map((p, i) => (
                <Reveal key={p.id} delay={(i % 6) * 0.05}>
                  <ProductCard slug={p.slug} name={p.name} retailPriceCents={p.retailPriceCents}
                    wholesalePriceCents={p.wholesalePriceCents} wholesaleMinQty={p.wholesaleMinQty}
                    imageUrl={p.images[0]?.url} secondImageUrl={p.images[1]?.url} variants={toCardVariants(p.variants)} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
