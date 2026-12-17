import { NextResponse } from "next/server";
import { cartInputSchema } from "@/lib/validations/cart";
import { priceCartFromDb } from "@/modules/cart/service";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = cartInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Carrinho inválido." }, { status: 400 });
  try {
    return NextResponse.json(await priceCartFromDb(parsed.data), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[cart/price]", e);
    return NextResponse.json({ error: "Não foi possível calcular o carrinho." }, { status: 500 });
  }
}
