import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import { POLICIES } from "@/modules/settings/service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/produtos"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/colecoes"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/sobre"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/contato"), changeFrequency: "monthly", priority: 0.3 },
    ...Object.keys(POLICIES).map((slug) => ({ url: absoluteUrl(`/politicas/${slug}`), changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({ where: { published: true, archived: false }, select: { slug: true, updatedAt: true, images: { orderBy: { position: "asc" }, take: 3, select: { url: true } } } }),
      prisma.category.findMany({ where: { products: { some: { published: true, archived: false } } }, select: { slug: true } }),
    ]);
    return [
      ...fixed,
      ...categories.map((c) => ({ url: absoluteUrl(`/produtos?categoria=${c.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
      ...products.map((p) => ({ url: absoluteUrl(`/produto/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7, images: p.images.map((i) => absoluteUrl(i.url)) })),
    ];
  } catch {
    return fixed; // banco indisponível: ao menos as páginas fixas
  }
}
