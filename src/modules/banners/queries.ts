import { prisma } from "@/lib/prisma";

export type StoreBanner = { id: string; title: string; subtitle: string | null; buttonLabel: string | null; imageUrl: string; href: string };

/** Banners ativos da home, na ordem definida no painel. Se o banco falhar, a home usa o conteúdo padrão. */
export async function getHomeBanners(): Promise<{ hero: StoreBanner | null; collections: StoreBanner[] }> {
  try {
    const rows = await prisma.banner.findMany({
      where: { active: true },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: { id: true, placement: true, title: true, subtitle: true, buttonLabel: true, imageUrl: true, href: true },
    });
    return {
      hero: rows.find((r) => r.placement === "HERO") ?? null,
      collections: rows.filter((r) => r.placement === "COLLECTION"),
    };
  } catch (e) {
    console.error("[banners]", e);
    return { hero: null, collections: [] };
  }
}
