/** Feed de produtos (Google Merchant Center e catálogo do Instagram/Meta aceitam o mesmo formato RSS 2.0 com g:). */
import { imagesForColor } from "./images";

export type FeedProduct = {
  slug: string; name: string; description: string; retailPriceCents: number; categorySlug: string;
  images: { url: string; color: string | null }[];
  variants: { sku: string; color: string; size: string; available: number }[];
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const GENDER: Record<string, string> = { masculino: "male", feminino: "female" };

/** Um item por variação (cor + tamanho), agrupados pelo modelo — exigência do Google para roupas. */
export function buildProductFeed(products: FeedProduct[], site: string, now = new Date()): string {
  const abs = (u: string) => (/^https?:\/\//.test(u) ? u : `${site}${u}`);
  const items = products.flatMap((p) => p.variants.map((v) => {
    const imgs = imagesForColor(p.images, v.color).map((i) => abs(i.url));
    const tags = [
      ["g:id", v.sku], ["g:item_group_id", p.slug], ["g:title", `${p.name} — ${v.color} ${v.size}`],
      ["g:description", p.description.replace(/\s+/g, " ").slice(0, 4900)], ["g:link", `${site}/produto/${p.slug}`],
      ...(imgs[0] ? [["g:image_link", imgs[0]]] : []), ...imgs.slice(1, 10).map((u) => ["g:additional_image_link", u]),
      ["g:availability", v.available > 0 ? "in_stock" : "out_of_stock"], ["g:price", `${(p.retailPriceCents / 100).toFixed(2)} BRL`],
      ["g:brand", "KADOSH"], ["g:condition", "new"], ["g:identifier_exists", "no"],
      ["g:google_product_category", "212"], ["g:product_type", "Roupas > Camisetas"],
      ["g:color", v.color], ["g:size", v.size], ["g:gender", GENDER[p.categorySlug] ?? "unisex"], ["g:age_group", "adult"],
    ];
    return `<item>${tags.map(([k, val]) => `<${k}>${esc(val)}</${k}>`).join("")}</item>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>KADOSH — Moda Cristã</title><link>${esc(site)}</link><description>Catálogo KADOSH</description><lastBuildDate>${now.toUTCString()}</lastBuildDate>
${items.join("\n")}
</channel></rss>`;
}
