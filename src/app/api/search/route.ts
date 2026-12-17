import { NextResponse } from "next/server";
import { searchProducts } from "@/modules/products/queries";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!rateLimit(req, "search", 60, 60_000)) return NextResponse.json({ results: [] }, { status: 429 });
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 60) ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });
  try {
    const rows = await searchProducts(q);
    return NextResponse.json({
      results: rows.map((p) => ({ name: p.name, slug: p.slug, priceCents: p.retailPriceCents, imageUrl: p.images[0]?.url ?? null })),
    });
  } catch (e) {
    console.error("[search]", e);
    return NextResponse.json({ results: [] }, { status: 500 });
  }
}
