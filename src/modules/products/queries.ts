import { prisma } from "@/lib/prisma";
import type { CatalogFilters } from "./params";
import { productBadges } from "./badges";

const SOLD_STATUSES = ["PAID", "PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"] as const;
const cardInclude = {
  images: { orderBy: { position: "asc" as const }, take: 2 },
  variants: { where: { active: true } },
};

export async function getFeaturedProducts(limit = 4) {
  try {
    return await prisma.product.findMany({
      where: { published: true, archived: false },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: cardInclude,
    });
  } catch {
    return [];
  }
}

/** Peças da arara da home: as mais recentes, com estoque e selos calculados no servidor. */
export async function getRackProducts(limit = 10, lowStock = 5) {
  try {
    const rows = await prisma.product.findMany({
      where: { published: true, archived: false },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { images: { orderBy: { position: "asc" }, take: 1 }, variants: { where: { active: true }, select: { color: true, stock: true, reserved: true } } },
    });
    return rows.map((p) => {
      const available = p.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
      const color = p.variants.find((v) => v.stock - v.reserved > 0)?.color ?? p.variants[0]?.color ?? "Preto";
      return {
        slug: p.slug, name: p.name, retailPriceCents: p.retailPriceCents, wholesalePriceCents: p.wholesalePriceCents, wholesaleMinQty: p.wholesaleMinQty,
        imageUrl: p.images[0]?.url ?? null, color, badges: productBadges({ createdAt: p.createdAt, available }, { lowStock }),
      };
    });
  } catch {
    return [];
  }
}

/** Peças unissex aparecem também em Masculino e Feminino (pedido da Bre). */
export const UNISEX_SLUG = "unissex";
export function categorySlugs(slug: string): string[] {
  return slug === "masculino" || slug === "feminino" ? [slug, UNISEX_SLUG] : [slug];
}

export async function listProducts(f: CatalogFilters) {
  const variantFilter = {
    active: true,
    ...(f.tamanho.length ? { size: { in: f.tamanho } } : {}),
    ...(f.cor.length ? { color: { in: f.cor } } : {}),
  };
  const rows = await prisma.product.findMany({
    where: {
      published: true,
      archived: false,
      ...(f.categoria ? { category: { slug: { in: categorySlugs(f.categoria) } } } : {}),
      ...(f.busca ? { OR: [{ name: { contains: f.busca, mode: "insensitive" as const } }, { description: { contains: f.busca, mode: "insensitive" as const } }] } : {}),
      ...(f.minCents !== undefined || f.maxCents !== undefined
        ? { retailPriceCents: { ...(f.minCents !== undefined ? { gte: f.minCents } : {}), ...(f.maxCents !== undefined ? { lte: f.maxCents } : {}) } }
        : {}),
      ...(f.tamanho.length || f.cor.length ? { variants: { some: variantFilter } } : {}),
    },
    include: cardInclude,
    orderBy: f.ordem === "menor" ? { retailPriceCents: "asc" } : f.ordem === "maior" ? { retailPriceCents: "desc" } : { createdAt: "desc" },
  });

  // estoque disponível = estoque físico − reservas (comparação entre colunas é feita aqui)
  let list = rows.map((p) => ({ ...p, available: p.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0) }));
  if (f.disponivel) list = list.filter((p) => p.available > 0);

  if (f.ordem === "vendidos") {
    const sold = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      where: { order: { status: { in: [...SOLD_STATUSES] } } },
    });
    const qty = new Map(sold.map((s) => [s.productId, s._sum.quantity ?? 0]));
    list.sort((a, b) => (qty.get(b.id) ?? 0) - (qty.get(a.id) ?? 0));
  }
  return list;
}

export async function getFilterOptions() {
  const [categories, variants] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.productVariant.findMany({
      where: { active: true, product: { published: true, archived: false } },
      select: { size: true, color: true },
      distinct: ["size", "color"],
    }),
  ]);
  return {
    categories,
    sizes: [...new Set(variants.map((v) => v.size))],
    colors: [...new Set(variants.map((v) => v.color))],
  };
}

export function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, published: true, archived: false },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      variants: { where: { active: true } },
    },
  });
}

/** "Você também pode gostar": mesma categoria, sem o próprio produto; completa com outros se faltar. */
export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  try {
    const base = { published: true, archived: false, id: { not: productId } };
    const same = await prisma.product.findMany({ where: { ...base, categoryId }, orderBy: { createdAt: "desc" }, take: limit, include: cardInclude });
    if (same.length >= limit) return same;
    const more = await prisma.product.findMany({
      where: { ...base, id: { notIn: [productId, ...same.map((p) => p.id)] } },
      orderBy: { createdAt: "desc" }, take: limit - same.length, include: cardInclude,
    });
    return [...same, ...more];
  } catch {
    return [];
  }
}

export async function searchProducts(q: string, limit = 6) {
  return prisma.product.findMany({
    where: {
      published: true, archived: false,
      OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }],
    },
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
}
