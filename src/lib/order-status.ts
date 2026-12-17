import type { OrderStatus } from "@prisma/client";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Aguardando pagamento", PAID: "Pago", PROCESSING: "Em preparação", READY_TO_SHIP: "Pronto para envio",
  SHIPPED: "Enviado", DELIVERED: "Entregue", CANCELLED: "Cancelado", REFUNDED: "Reembolsado",
};
export const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-900", PAID: "bg-emerald-100 text-emerald-900", PROCESSING: "bg-sky-100 text-sky-900",
  READY_TO_SHIP: "bg-indigo-100 text-indigo-900", SHIPPED: "bg-violet-100 text-violet-900", DELIVERED: "bg-green-200 text-green-950",
  CANCELLED: "bg-zinc-200 text-zinc-700", REFUNDED: "bg-rose-100 text-rose-900",
};
/** Transições permitidas pelo painel. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CANCELLED"],
  PAID: ["PROCESSING", "READY_TO_SHIP", "SHIPPED", "REFUNDED"],
  PROCESSING: ["READY_TO_SHIP", "SHIPPED", "REFUNDED"],
  READY_TO_SHIP: ["SHIPPED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};
export const SOLD_STATUSES: OrderStatus[] = ["PAID", "PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"];
