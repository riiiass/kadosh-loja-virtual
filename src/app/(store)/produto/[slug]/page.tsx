import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductShowcase } from "@/components/products/ProductShowcase";
import { ProductTabs, shippingTabBody } from "@/components/products/ProductTabs";
import { ProductCard } from "@/components/products/ProductCard";
import { getProductBySlug, getRelatedProducts } from "@/modules/products/queries";
import { productBadges } from "@/modules/products/badges";
import { toCardVariants } from "@/modules/products/mappers";
import { getSettings, installmentsMax, lowStockThreshold, productionDays } from "@/modules/settings/service";
import { productReviews } from "@/modules/reviews/service";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { Stars } from "@/components/reviews/Stars";
import { absoluteUrl, productJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Produto não encontrado", robots: { index: false } };
  const description = p.description.replace(/\s+/g, " ").slice(0, 155);
  const image = p.images[0]?.url;
  return {
    title: p.name, description,
    alternates: { canonical: `/produto/${p.slug}` },
    openGraph: { type: "website", title: p.name, description, url: `/produto/${p.slug}`, ...(image ? { images: [{ url: image, width: 1080, height: 1080, alt: p.name }] } : {}) },
    twitter: { card: "summary_large_image", title: p.name, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [related, settings, reviews] = await Promise.all([getRelatedProducts(product.id, product.categoryId), getSettings(), productReviews(product.id)]);
  const available = product.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
  const lowStock = lowStockThreshold(settings);
  const badges = productBadges({ createdAt: product.createdAt, available }, { lowStock });
  const mainColor = product.variants.find((v) => v.stock - v.reserved > 0)?.color ?? product.variants[0]?.color ?? "Preto";

  const tabs = [
    { id: "desc", title: "Descrição", body: product.description },
    product.fabricCare && { id: "care", title: "Tecido e cuidados", body: product.fabricCare },
    product.sizeGuide && { id: "medidas", title: "Medidas", body: product.sizeGuide },
    { id: "entrega", title: "Entrega e trocas", body: shippingTabBody },
  ].filter(Boolean) as { id: string; title: string; body: React.ReactNode }[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <p className="mb-6 text-xs text-bronze">{product.category.name}</p>
      <ProductShowcase
        name={product.name}
        images={product.images.map((i) => ({ url: i.url, color: i.color }))}
        header={<>
          {badges.length > 0 && (
            <ul className="mb-3 flex gap-2" aria-label="Selos">
              {badges.map((b) => (
                <li key={b.kind} className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-widest ${b.kind === "soldout" ? "bg-ink/10 text-ink/60" : b.kind === "new" ? "bg-ink text-bone" : "bg-gold text-ink"}`}>{b.label}</li>
              ))}
            </ul>
          )}
          <h1 className="mb-4 font-serif text-4xl">{product.name}</h1>
          {reviews.count > 0 && (
            <a href="#avaliacoes" className="-mt-2 mb-4 inline-flex items-center gap-2 text-xs text-bronze hover:underline">
              <Stars value={reviews.average} /> {reviews.average.toLocaleString("pt-BR")} · {reviews.count} {reviews.count === 1 ? "avaliação" : "avaliações"}
            </a>
          )}
        </>}
        purchase={{
          productId: product.id,
          retailPriceCents: product.retailPriceCents, wholesalePriceCents: product.wholesalePriceCents,
          wholesaleMinQty: product.wholesaleMinQty,
          variants: product.variants.map((v) => ({ id: v.id, color: v.color, size: v.size, available: Math.max(0, v.stock - v.reserved) })),
          hasSizeGuide: !!product.sizeGuide,
          installments: installmentsMax(settings),
          productionDays: productionDays(settings),
        }}
      />

      <ProductTabs tabs={tabs} detailImage={product.images[0]?.url} fallbackColor={mainColor} />

      <ProductReviews reviews={reviews.reviews} average={reviews.average} count={reviews.count} />

      <script
        type="application/ld+json"
        // dados estruturados para o Google (produto, preço, disponibilidade e avaliações aprovadas)
        dangerouslySetInnerHTML={{ __html: productJsonLd({
          name: product.name, description: product.description, slug: product.slug, sku: product.variants[0]?.sku,
          images: product.images.map((i) => absoluteUrl(i.url)), priceCents: product.retailPriceCents, inStock: available > 0,
          category: product.category.name, rating: reviews.count > 0 ? { average: reviews.average, count: reviews.count } : null,
          reviews: reviews.reviews.slice(0, 5).map((r) => ({ author: r.authorName, rating: r.rating, text: r.text, date: r.createdAt })),
        }) }}
      />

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
