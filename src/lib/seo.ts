/** SEO: URLs absolutas e dados estruturados (schema.org) a partir de dados do servidor. */
import { env } from "@/lib/env";

export const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${siteUrl()}${path.startsWith("/") ? "" : "/"}${path}`);

/** JSON seguro para <script type="application/ld+json"> (impede fechar a tag com "</script>"). */
export const safeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export type ProductLd = {
  name: string; description: string; slug: string; sku?: string; images: string[]; priceCents: number; inStock: boolean; category?: string;
  rating: { average: number; count: number } | null;
  reviews: { author: string; rating: number; text: string; date: Date }[];
};

export function productJsonLd(p: ProductLd): string {
  return safeJsonLd({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description.slice(0, 5000),
    image: p.images,
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.category ? { category: p.category } : {}),
    brand: { "@type": "Brand", name: "KADOSH" },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/produto/${p.slug}`),
      priceCurrency: "BRL",
      price: (p.priceCents / 100).toFixed(2),
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(p.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.average, reviewCount: p.rating.count, bestRating: 5, worstRating: 1 } } : {}),
    ...(p.reviews.length ? {
      review: p.reviews.map((r) => ({
        "@type": "Review", author: { "@type": "Person", name: r.author }, datePublished: r.date.toISOString().slice(0, 10),
        reviewBody: r.text, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
      })),
    } : {}),
  });
}
