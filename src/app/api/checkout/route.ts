import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validations/checkout";
import { createOrder, startPayment } from "@/modules/orders/service";
import { OrderError } from "@/modules/orders/errors";
import { ConfigError } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { getCustomer } from "@/lib/customer-auth";
import { saveAddress } from "@/modules/account/service";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!rateLimit(req, "checkout", 8, 60_000)) return NextResponse.json({ error: "Muitas tentativas. Aguarde um instante." }, { status: 429 });
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const customer = await getCustomer();
    const order = await createOrder(parsed.data, { userId: customer?.id });
    if (customer && parsed.data.saveAddress) {
      // guarda o endereço se ainda não houver um igual (falha aqui não atrapalha a compra)
      const a = parsed.data.address;
      const same = await prisma.address.findFirst({ where: { userId: customer.id, zip: a.zip, number: a.number, street: a.street } });
      if (!same) await saveAddress(customer.id, { ...a, recipient: parsed.data.customer.name }).catch((e) => console.error("[checkout] salvar endereço", e));
    }
    const url = await startPayment(order);
    return NextResponse.json({ orderId: order.id, redirectUrl: url });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message, code: e.code }, { status: 409 });
    if (e instanceof ConfigError) return NextResponse.json({ error: "Pagamento indisponível no momento (configuração pendente)." }, { status: 503 });
    console.error("[checkout]", e);
    return NextResponse.json({ error: "Não foi possível iniciar o pagamento. Tente novamente." }, { status: 502 });
  }
}
