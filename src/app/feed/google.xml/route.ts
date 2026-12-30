import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/seo";
import { buildProductFeed } from "@/modules/products/feed";

export const dynamic = "force-dynamic";

/** /feed/google.xml — cadastre este endereço no Google Merchant Center e no Gerenciador de Comércio da Meta. */
export async function GET() {
  const rows = await prisma.product.findMany({
    where: { published: true, archived: false },
    select: {
      slug: true, name: true, description: true, retailPriceCents: true, category: { select: { slug: true } },
      images: { orderBy: { position: "asc" }, select: { url: true, color: true } },
      variants: { where: { active: true }, select: { sku: true, color: true, size: true, stock: true, reserved: true } },
    },
  });
  const xml = buildProductFeed(rows.map((p) => ({
    ...p, categorySlug: p.category.slug,
    variants: p.variants.map((v) => ({ sku: v.sku, color: v.color, size: v.size, available: Math.max(0, v.stock - v.reserved) })),
  })), siteUrl());
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
