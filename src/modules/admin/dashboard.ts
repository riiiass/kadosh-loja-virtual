import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseBRL } from "@/lib/money";
import { SOLD_STATUSES } from "@/lib/order-status";
import { localParts, monthRange, startOfLocalDay, ymOf } from "@/lib/time";
import { getSettings, lowStockThreshold } from "@/modules/settings/service";
import { coversDay } from "@/modules/hr/calc";

export const PIPELINE: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "READY_TO_SHIP", "SHIPPED"];
const TO_SHIP: OrderStatus[] = ["PAID", "PROCESSING", "READY_TO_SHIP"];
const DAY = 864e5;

export async function getDashboard() {
  const now = new Date();
  const t = localParts(now);
  const today = startOfLocalDay(t.y, t.m, t.d);
  const month = monthRange(ymOf(now));
  const prevMonthStart = startOfLocalDay(t.y, t.m - 1, 1);
  const prevSamePoint = new Date(prevMonthStart.getTime() + (now.getTime() - month.start.getTime()));
  const yearStart = startOfLocalDay(t.y, 0, 1);
  const since30 = new Date(now.getTime() - 30 * DAY);
  const since14 = new Date(now.getTime() - 14 * DAY), since7 = new Date(now.getTime() - 7 * DAY);

  const [settings, sold, created14, toShip, recent30, toShipList, prodMonth, employees, absToday, contacts, variants] = await Promise.all([
    getSettings(),
    prisma.order.findMany({ where: { status: { in: SOLD_STATUSES }, paidAt: { gte: new Date(Math.min(yearStart.getTime(), prevMonthStart.getTime())) } }, select: { paidAt: true, totalCents: true } }),
    prisma.order.findMany({ where: { createdAt: { gte: since14 } }, select: { createdAt: true } }),
    prisma.order.count({ where: { status: { in: TO_SHIP } } }),
    prisma.order.findMany({ where: { createdAt: { gte: since30 }, status: { in: PIPELINE } }, orderBy: { createdAt: "desc" }, select: { id: true, number: true, status: true, totalCents: true, customerName: true, createdAt: true, paidAt: true } }),
    prisma.order.findMany({ where: { status: { in: TO_SHIP } }, orderBy: { paidAt: "asc" }, take: 3, select: { id: true, number: true, customerName: true, paidAt: true } }),
    prisma.productionEntry.groupBy({ by: ["employeeId"], _sum: { quantity: true }, where: { date: { gte: month.start, lt: month.end } } }),
    prisma.employee.findMany({ where: { active: true }, select: { id: true, name: true, role: true } }),
    prisma.absence.findMany({ where: { startDate: { lte: today, gte: new Date(today.getTime() - 366 * DAY) } }, include: { employee: { select: { name: true, active: true } } } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, subject: true, createdAt: true } }),
    prisma.productVariant.findMany({ where: { active: true, product: { archived: false } }, select: { stock: true, reserved: true } }),
  ]);

  // indicadores com comparação
  const orders7 = created14.filter((o) => o.createdAt >= since7).length;
  const ordersPrev7 = created14.length - orders7;
  const sum = (from: Date, to: Date) => sold.filter((o) => o.paidAt && o.paidAt >= from && o.paidAt < to).reduce((s, o) => s + o.totalCents, 0);
  const revenueMTD = sum(month.start, now);
  const revenuePrev = sum(prevMonthStart, prevSamePoint);
  const target = parseBRL(settings.salesTargetMonthly || "") || null;

  // faturamento por mês do ano
  const year = new Array(12).fill(0);
  for (const o of sold) if (o.paidAt && o.paidAt >= yearStart) year[localParts(o.paidAt).m] += o.totalCents;

  // funil de pedidos (30 dias)
  const pipeline = PIPELINE.map((status) => {
    const list = recent30.filter((o) => o.status === status);
    return { status, count: list.length, cents: list.reduce((s, o) => s + o.totalCents, 0), sample: list.slice(0, 3) };
  });

  // desempenho da equipe (produção no mês)
  const names = new Map(employees.map((e) => [e.id, e]));
  const team = prodMonth.filter((p) => names.has(p.employeeId)).map((p) => ({ ...names.get(p.employeeId)!, qty: p._sum.quantity ?? 0 })).sort((a, b) => b.qty - a.qty).slice(0, 5);

  // lembretes de hoje
  const absentToday = absToday.filter((a) => a.employee.active && coversDay(a.startDate, a.days, today));

  // linha do tempo
  type Ev = { at: Date; kind: "order" | "paid" | "contact"; title: string; sub: string; href: string };
  const events: Ev[] = [
    ...recent30.slice(0, 8).map((o) => ({ at: o.createdAt, kind: "order" as const, title: "Pedido criado", sub: `#${o.number} · ${o.customerName}`, href: `/admin/pedidos/${o.id}` })),
    ...recent30.filter((o) => o.paidAt).slice(0, 8).map((o) => ({ at: o.paidAt!, kind: "paid" as const, title: "Pagamento confirmado", sub: `#${o.number} · ${o.customerName}`, href: `/admin/pedidos/${o.id}` })),
    ...contacts.map((c) => ({ at: c.createdAt, kind: "contact" as const, title: "Mensagem recebida", sub: c.name, href: "/admin/mensagens" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 5);

  const threshold = lowStockThreshold(settings);
  return {
    hour: t.h, currentMonth: t.m,
    orders7, ordersPrev7, toShip, revenueMTD, revenuePrev, target,
    targetPct: target ? revenueMTD / target : null,
    year, pipeline, team, toShipList, absentToday, events,
    lowStock: variants.filter((v) => v.stock - v.reserved <= threshold).length, threshold,
  };
}
