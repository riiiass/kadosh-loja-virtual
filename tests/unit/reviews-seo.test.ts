import { describe, expect, it } from "vitest";
import { publicAuthorName, summarize, validateReview } from "@/modules/reviews/rules";
import { productJsonLd, safeJsonLd } from "@/lib/seo";

describe("avaliações", () => {
  it("mostra só primeiro nome + inicial", () => {
    expect(publicAuthorName("maria das graças souza")).toBe("Maria S.");
    expect(publicAuthorName("ANA")).toBe("Ana");
    expect(publicAuthorName("  ")).toBe("Cliente");
  });
  it("valida nota e texto", () => {
    expect(validateReview(0, "muito bom mesmo")).toMatch(/nota/);
    expect(validateReview(5, "curto")).toMatch(/mínimo/);
    expect(validateReview(4, "Tecido ótimo, caimento perfeito.")).toBeNull();
  });
  it("média com uma casa", () => {
    expect(summarize([5, 4, 5])).toEqual({ average: 4.7, count: 3 });
    expect(summarize([])).toEqual({ average: 0, count: 0 });
  });
});

describe("SEO", () => {
  it("JSON-LD não deixa fechar a tag script", () => {
    expect(safeJsonLd({ t: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
  it("Product com preço em reais, disponibilidade e nota só quando há avaliações", () => {
    const base = { name: "Camiseta", description: "d", slug: "camiseta", images: ["https://x/1.webp"], priceCents: 5999, inStock: true, reviews: [] };
    const sem = JSON.parse(productJsonLd({ ...base, rating: null }));
    expect(sem.offers).toMatchObject({ price: "59.99", priceCurrency: "BRL", availability: "https://schema.org/InStock" });
    expect(sem.aggregateRating).toBeUndefined();
    const com = JSON.parse(productJsonLd({ ...base, inStock: false, rating: { average: 4.5, count: 2 } }));
    expect(com.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
    expect(com.offers.availability).toBe("https://schema.org/OutOfStock");
  });
});

describe("feed de produtos", async () => {
  const { buildProductFeed } = await import("@/modules/products/feed");
  it("um item por variação, foto da cor, preço em BRL e texto escapado", () => {
    const xml = buildProductFeed([{
      slug: "camiseta-eu-sou", name: "Camiseta Eu Sou", description: "Algodão & fé <3", retailPriceCents: 5999, categorySlug: "unissex",
      images: [{ url: "/api/media/a", color: "Preto" }, { url: "/api/media/b", color: "Azul" }],
      variants: [{ sku: "ES-PRE-M", color: "Preto", size: "M", available: 10 }, { sku: "ES-AZU-G", color: "Azul", size: "G", available: 0 }],
    }], "https://kadoshinchrist.com.br");
    expect(xml.match(/<item>/g)).toHaveLength(2);
    expect(xml).toContain("<g:image_link>https://kadoshinchrist.com.br/api/media/b</g:image_link>");
    expect(xml).toContain("<g:price>59.99 BRL</g:price>");
    expect(xml).toContain("<g:availability>out_of_stock</g:availability>");
    expect(xml).toContain("<g:gender>unisex</g:gender>");
    expect(xml).toContain("Algodão &amp; fé &lt;3");
  });
});
