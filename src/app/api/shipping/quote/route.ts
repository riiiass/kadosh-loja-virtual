import { NextResponse } from "next/server";
import { quoteSchema } from "@/lib/validations/checkout";
import { priceCartFromDb } from "@/modules/cart/service";
import { getShippingOptions } from "@/modules/shipping/service";
import { ConfigError } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(req, "quote", 20, 60_000)) return NextResponse.json({ error: "Muitas tentativas. Aguarde um instante." }, { status: 429 });
  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "CEP ou carrinho inválido." }, { status: 400 });
  try {
    const view = await priceCartFromDb({ items: parsed.data.items });
    if (view.lines.length === 0) return NextResponse.json({ error: "Carrinho vazio ou indisponível." }, { status: 400 });
    const options = await getShippingOptions(parsed.data.zip, view);
    return NextResponse.json({ options }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof ConfigError) return NextResponse.json({ error: "Cálculo de frete indisponível no momento (configuração pendente)." }, { status: 503 });
    console.error("[shipping/quote]", e);
    return NextResponse.json({ error: "Não foi possível calcular o frete agora. Tente novamente." }, { status: 502 });
  }
}
