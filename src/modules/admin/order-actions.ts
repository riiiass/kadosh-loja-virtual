"use server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { NEXT_STATUS, STATUS_LABEL } from "@/lib/order-status";
import { cancelPendingOrder } from "@/modules/orders/service";
import { sendOrderShippedEmail } from "@/modules/notifications/orders";
import { done, fail, type ActionState } from "@/lib/action-state";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function updateOrderStatus(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id: str(f, "orderId") } });
  if (!order) return fail("Pedido não encontrado.");
  const next = str(f, "status") as OrderStatus;
  if (!NEXT_STATUS[order.status].includes(next)) return fail("Essa mudança de status não é permitida.");
  const tracking = str(f, "trackingCode");

  if (next === "CANCELLED") {
    if (!(await cancelPendingOrder(order.id, `Cancelado no painel por ${admin.email}`))) return fail("O pedido já mudou de status.");
  } else {
    if (next === "SHIPPED" && !tracking && !order.trackingCode) return fail("Informe o código de rastreamento para marcar como enviado.");
    const res = await prisma.order.updateMany({
      where: { id: order.id, status: order.status },
      data: { status: next, ...(tracking ? { trackingCode: tracking } : {}) },
    });
    if (res.count === 0) return fail("O pedido foi alterado por outro processo. Recarregue a página.");
  }
  console.info(`[admin] pedido #${order.number}: ${order.status} → ${next} (${admin.email})`);

  if (next === "SHIPPED") {
    const quote = order.shippingQuote as { company?: string; name?: string } | null;
    await sendOrderShippedEmail({ ...order, trackingCode: tracking || order.trackingCode || "", carrier: [quote?.company, quote?.name].filter(Boolean).join(" ") || undefined })
      .catch((e) => console.error("[email enviado]", e));
  }
  revalidatePath("/admin", "layout");
  return done(`Status atualizado para “${STATUS_LABEL[next]}”.${next === "REFUNDED" ? " Lembre de devolver o valor também no painel do PagBank e ajustar o estoque, se a peça voltou." : ""}`);
}

export async function saveOrderNote(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  await prisma.order.update({ where: { id: str(f, "orderId") }, data: { adminNote: str(f, "note") || null } });
  revalidatePath("/admin", "layout");
  return done("Anotação salva.");
}

export async function saveTrackingCode(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  await prisma.order.update({ where: { id: str(f, "orderId") }, data: { trackingCode: str(f, "trackingCode") || null } });
  revalidatePath("/admin", "layout");
  return done("Código salvo.");
}
