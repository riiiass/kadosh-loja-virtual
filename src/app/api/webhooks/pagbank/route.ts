import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { getOrder } from "@/lib/integrations/pagbank/client";
import { toPaymentUpdate } from "@/lib/integrations/pagbank/mapper";
import { verifyPagBankSignature } from "@/lib/integrations/pagbank/signature";
import { applyPaymentResult } from "@/modules/payments/service";

/**
 * Webhook do PagBank. Três barreiras: assinatura (x-authenticity-token), idempotência
 * e consulta do pedido na API oficial — o corpo da notificação nunca é usado como verdade.
 */
export async function POST(req: Request) {
  const raw = await req.text(); // corpo exato, necessário para conferir a assinatura
  if (!env.PAGBANK_TOKEN) return NextResponse.json({ error: "PagBank não configurado." }, { status: 503 });
  if (!verifyPagBankSignature(raw, req.headers.get("x-authenticity-token"), env.PAGBANK_TOKEN)) {
    console.warn("[webhook pagbank] assinatura inválida");
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  let body: { id?: string; charges?: unknown[] };
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "JSON inválido." }, { status: 400 }); }
  // notificações do próprio checkout (ativo/expirado) não trazem cobrança: nada a fazer
  if (!body.id || !Array.isArray(body.charges) || !body.id.startsWith("ORDE_")) return NextResponse.json({ ignored: true });

  const eventId = createHash("sha256").update(raw).digest("hex");
  try {
    await prisma.webhookEvent.create({ data: { provider: "pagbank", externalId: eventId } });
  } catch {
    return NextResponse.json({ duplicated: true });
  }

  try {
    const update = toPaymentUpdate(await getOrder(body.id));
    if (update) await applyPaymentResult(update);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[webhook pagbank]", e);
    await prisma.webhookEvent.deleteMany({ where: { provider: "pagbank", externalId: eventId } }); // permite reprocessar no reenvio
    return NextResponse.json({ error: "Falha ao processar." }, { status: 500 });
  }
}
