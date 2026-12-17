import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { getProductBySlug } from "@/modules/products/queries";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 150) } : { title: "Produto não encontrado" };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const tabs = [
    { id: "desc", title: "Descrição", body: product.description },
    product.fabricCare && { id: "care", title: "Tecido e cuidados", body: product.fabricCare },
    product.sizeGuide && { id: "sizes", title: "Tabela de medidas", body: product.sizeGuide },
  ].filter(Boolean) as { id: string; title: string; body: string }[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <p className="mb-6 text-xs text-bronze">{product.category.name}</p>
      <div className="grid items-start gap-10 lg:grid-cols-[460px_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28"><ProductGallery images={product.images} name={product.name} /></div>
        <div>
          <h1 className="mb-4 font-serif text-4xl">{product.name}</h1>
          <ProductPurchase
            productId={product.id}
            retailPriceCents={product.retailPriceCents} wholesalePriceCents={product.wholesalePriceCents}
            wholesaleMinQty={product.wholesaleMinQty}
            variants={product.variants.map((v) => ({ id: v.id, color: v.color, size: v.size, available: Math.max(0, v.stock - v.reserved) }))}
          />
        </div>
      </div>

      <div className="mt-14 space-y-3">
        {tabs.map((t, i) => (
          <details key={t.id} open={i === 0} className="group border-b border-ink/15 pb-3">
            <summary className="cursor-pointer list-none py-2 font-serif text-xl transition hover:text-bronze">{t.title}</summary>
            <p className="whitespace-pre-line pt-2 text-sm leading-relaxed text-ink/80">{t.body}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
