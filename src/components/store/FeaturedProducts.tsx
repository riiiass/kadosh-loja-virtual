import Link from "next/link";
import { getFeaturedProducts } from "@/modules/products/queries";
import { Reveal } from "@/components/ui/Reveal";
import { toCardVariants } from "@/modules/products/mappers";
import { ProductCard } from "@/components/products/ProductCard";

export async function FeaturedProducts() {
  const products = await getFeaturedProducts(4);
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
      <Reveal className="mb-8 flex items-end justify-between">
        <h2 className="section-title">Produtos em destaque</h2>
        <Link href="/produtos" className="btn-outline">Ver todos</Link>
      </Reveal>
      {products.length === 0 ? (
        <p className="border border-bronze/40 p-10 text-center text-sm text-bronze">
          Nenhum produto publicado ainda. Cadastre produtos no painel administrativo para exibi-los aqui.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
            <ProductCard slug={p.slug} name={p.name} retailPriceCents={p.retailPriceCents} wholesalePriceCents={p.wholesalePriceCents} wholesaleMinQty={p.wholesaleMinQty}
              imageUrl={p.images[0]?.url} secondImageUrl={p.images[1]?.url} variants={toCardVariants(p.variants)} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
