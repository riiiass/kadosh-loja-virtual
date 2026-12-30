import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { labelPrintUrl } from "@/lib/integrations/superfrete/client";

/** Abre o PDF da etiqueta (link pedido na hora à SuperFrete). Só para a admin logada. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const order = await prisma.order.findUnique({ where: { id: (await params).id }, select: { labelId: true, labelUrl: true } });
  if (!order?.labelId) return NextResponse.json({ error: "Pedido sem etiqueta." }, { status: 404 });
  try {
    const url = await labelPrintUrl(order.labelId);
    return NextResponse.redirect(url, 303);
  } catch (e) {
    if (order.labelUrl) return NextResponse.redirect(order.labelUrl, 303);
    console.error("[etiqueta] imprimir", e);
    return NextResponse.json({ error: "A SuperFrete não liberou a etiqueta agora. Confira se ela foi paga e tente de novo." }, { status: 502 });
  }
}
