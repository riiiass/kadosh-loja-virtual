import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { ProductTabs, shippingTabBody } from "@/components/products/ProductTabs";
import { ProductCard } from "@/components/products/ProductCard";
import { getProductBySlug, getRelatedProducts } from "@/modules/products/queries";
import { productBadges } from "@/modules/products/badges";
import { toCardVariants } from "@/modules/products/mappers";
import { getSettings, lowStockThreshold } from "@/modules/settings/service";
import { colorHex } from "@/lib/colors";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 150) } : { title: "Produto não encontrado" };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [related, settings] = await Promise.all([getRelatedProducts(product.id, product.categoryId), getSettings()]);
  const available = product.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
  const lowStock = lowStockThreshold(settings);
  const badges = productBadges({ createdAt: product.createdAt, available }, { lowStock });
  const mainColor = colorHex(product.variants.find((v) => v.stock - v.reserved > 0)?.color ?? product.variants[0]?.color ?? "Preto");

  const tabs = [
    { id: "desc", title: "Descrição", body: product.description },
    product.fabricCare && { id: "care", title: "Tecido e cuidados", body: product.fabricCare },
    product.sizeGuide && { id: "medidas", title: "Medidas", body: product.sizeGuide },
    { id: "entrega", title: "Entrega e trocas", body: shippingTabBody },
  ].filter(Boolean) as { id: string; title: string; body: React.ReactNode }[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <p className="mb-6 text-xs text-bronze">{product.category.name}</p>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28"><ProductGallery images={product.images} name={product.name} fallbackColor={mainColor} /></div>
        <div>
          {badges.length > 0 && (
            <ul className="mb-3 flex gap-2" aria-label="Selos">
              {badges.map((b) => (
                <li key={b.kind} className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-widest ${b.kind === "soldout" ? "bg-ink/10 text-ink/60" : b.kind === "new" ? "bg-ink text-bone" : "bg-gold text-ink"}`}>{b.label}</li>
              ))}
            </ul>
          )}
          <h1 className="mb-4 font-serif text-4xl">{product.name}</h1>
          <ProductPurchase
            productId={product.id}
            retailPriceCents={product.retailPriceCents} wholesalePriceCents={product.wholesalePriceCents}
            wholesaleMinQty={product.wholesaleMinQty}
            variants={product.variants.map((v) => ({ id: v.id, color: v.color, size: v.size, available: Math.max(0, v.stock - v.reserved) }))}
            hasSizeGuide={!!product.sizeGuide}
          />
        </div>
      </div>

      <ProductTabs tabs={tabs} detailImage={product.images[1]?.url} fallbackColor={mainColor} />

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="relacionados">
          <h2 id="relacionados" className="section-title mb-8">Você também pode gostar</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} slug={p.slug} name={p.name} retailPriceCents={p.retailPriceCents} wholesalePriceCents={p.wholesalePriceCents} wholesaleMinQty={p.wholesaleMinQty}
                imageUrl={p.images[0]?.url} secondImageUrl={p.images[1]?.url} variants={toCardVariants(p.variants)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
