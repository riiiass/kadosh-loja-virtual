import { NextResponse } from "next/server";
import { cartInputSchema } from "@/lib/validations/cart";
import { priceCartFromDb } from "@/modules/cart/service";
import { checkCoupon } from "@/modules/coupons/service";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = cartInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Carrinho inválido." }, { status: 400 });
  try {
    const view = await priceCartFromDb(parsed.data);
    // prévia do cupom (primeira compra / uso único são conferidos no checkout, com o e-mail)
    let coupon: { code: string; discountCents: number } | null = null;
    let couponError: string | null = null;
    if (parsed.data.couponCode && view.lines.length) {
      // evita tentativa e erro de códigos
      if (!rateLimit(req, "coupon", 15, 60_000)) return NextResponse.json({ error: "Muitas tentativas de cupom. Aguarde um instante." }, { status: 429 });
      const r = await checkCoupon(parsed.data.couponCode, view.subtotalCents);
      if (r.ok) coupon = { code: r.code, discountCents: r.discountCents };
      else couponError = r.reason;
    }
    return NextResponse.json({ ...view, coupon, couponError }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[cart/price]", e);
    return NextResponse.json({ error: "Não foi possível calcular o carrinho." }, { status: 500 });
  }
}
