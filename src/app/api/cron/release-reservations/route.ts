import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { releaseExpiredOrders } from "@/modules/orders/service";

/** Libera reservas de pedidos não pagos. Chamar a cada ~10 min (agendador). Protegido por CRON_SECRET. */
export async function GET(req: Request) {
  if (!env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  return NextResponse.json({ released: await releaseExpiredOrders() });
}
