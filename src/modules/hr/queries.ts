import { prisma } from "@/lib/prisma";
import { localParts, monthRange, startOfLocalDay, ymOf } from "@/lib/time";
import { coversDay, daysInRange, summarizeMonth } from "./calc";

const WEEK = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const dayKey = (d: Date) => localParts(d).key;

export function todayRange() {
  const t = localParts(new Date());
  return { start: startOfLocalDay(t.y, t.m, t.d), end: startOfLocalDay(t.y, t.m, t.d + 1) };
}

/** Visão geral da equipe no mês atual. */
export async function getHrOverview() {
  const ym = ymOf();
  const { start, end } = monthRange(ym);
  const today = todayRange();
  const t = localParts(new Date());
  const since14 = startOfLocalDay(t.y, t.m, t.d - 13);

  const [employees, prodMonth, prod14, absMonth, paidMonth, todayTime, recentAbs, monthTime] = await Promise.all([
    prisma.employee.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] }),
    prisma.productionEntry.groupBy({ by: ["employeeId"], _sum: { quantity: true }, where: { date: { gte: start, lt: end } } }),
    prisma.productionEntry.findMany({ where: { date: { gte: since14, lt: today.end } }, select: { date: true, quantity: true } }),
    prisma.absence.findMany({ where: { startDate: { lt: end, gte: new Date(start.getTime() - 366 * 864e5) } }, select: { employeeId: true, startDate: true, days: true, type: true } }),
    prisma.employeePayment.aggregate({ _sum: { amountCents: true }, where: { month: ym, type: { in: ["PAYMENT", "ADVANCE"] } } }),
    prisma.timeEntry.findMany({ where: { clockIn: { gte: today.start, lt: today.end } }, orderBy: { clockIn: "asc" } }),
    prisma.absence.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { employee: { select: { name: true } } } }),
    prisma.timeEntry.findMany({ where: { clockIn: { gte: start, lt: end } }, select: { employeeId: true, clockIn: true } }),
  ]);
  // dias trabalhados no mês (dias com ponto), por funcionário
  const daysBy = new Map<string, Set<string>>();
  for (const t of monthTime) { if (!daysBy.has(t.employeeId)) daysBy.set(t.employeeId, new Set()); daysBy.get(t.employeeId)!.add(dayKey(t.clockIn)); }
  const worked = (id: string) => daysBy.get(id)?.size ?? 0;

  const active = employees.filter((e) => e.active);
  const prodBy = new Map(prodMonth.map((p) => [p.employeeId, p._sum.quantity ?? 0]));
  const absBy = (id: string, type?: string) => absMonth.filter((a) => a.employeeId === id && (!type || a.type === type)).reduce((s, a) => s + daysInRange(a.startDate, a.days, start, end), 0);
  const absentToday = new Set(absMonth.filter((a) => coversDay(a.startDate, a.days, today.start)).map((a) => a.employeeId));

  const days14 = Array.from({ length: 14 }, (_, i) => localParts(new Date(since14.getTime() + i * 864e5 + 3600e3)));
  const per = new Map(days14.map((d) => [d.key, 0]));
  for (const p of prod14) { const k = dayKey(p.date); if (per.has(k)) per.set(k, per.get(k)! + p.quantity); }

  const presence = active.map((e) => {
    const entries = todayTime.filter((x) => x.employeeId === e.id);
    const open = entries.find((x) => !x.clockOut);
    return { id: e.id, name: e.name, role: e.role, firstIn: entries[0]?.clockIn ?? null, working: !!open, absent: absentToday.has(e.id) };
  });

  return {
    ym, employees, active,
    kpi: {
      active: active.length,
      presentToday: presence.filter((p) => p.firstIn).length,
      absences: active.reduce((s, e) => s + absBy(e.id, "UNJUSTIFIED") + absBy(e.id, "JUSTIFIED"), 0),
      medical: active.reduce((s, e) => s + absBy(e.id, "MEDICAL"), 0),
      production: prodMonth.reduce((s, p) => s + (p._sum.quantity ?? 0), 0),
      payroll: employees.reduce((s, e) => s + worked(e.id) * e.dailyRateCents, 0),
      paid: paidMonth._sum.amountCents ?? 0,
    },
    ranking: active.map((e) => ({ id: e.id, name: e.name, role: e.role, qty: prodBy.get(e.id) ?? 0 })).sort((a, b) => b.qty - a.qty),
    rows: employees.map((e) => ({ ...e, days: worked(e.id), prod: prodBy.get(e.id) ?? 0, abs: absBy(e.id, "UNJUSTIFIED") + absBy(e.id, "JUSTIFIED"), med: absBy(e.id, "MEDICAL") })),
    production14: days14.map((d) => ({ label: String(d.d).padStart(2, "0"), full: `${WEEK[d.dow]}, ${String(d.d).padStart(2, "0")}/${String(d.m + 1).padStart(2, "0")}`, value: per.get(d.key)! })),
    presence, recentAbs,
  };
}

/** Ficha de um funcionário num mês. */
export async function getEmployeeMonth(id: string, ym: string) {
  const { start, end } = monthRange(ym);
  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) return null;
  const [time, production, absences, payments, openEntry] = await Promise.all([
    prisma.timeEntry.findMany({ where: { employeeId: id, clockIn: { gte: start, lt: end } }, orderBy: { clockIn: "desc" } }),
    prisma.productionEntry.findMany({ where: { employeeId: id, date: { gte: start, lt: end } }, orderBy: { date: "desc" } }),
    prisma.absence.findMany({ where: { employeeId: id, startDate: { lt: end, gte: new Date(start.getTime() - 366 * 864e5) } }, orderBy: { startDate: "desc" } }),
    prisma.employeePayment.findMany({ where: { employeeId: id, month: ym }, orderBy: { date: "desc" } }),
    prisma.timeEntry.findFirst({ where: { employeeId: id, clockOut: null } }),
  ]);
  const monthAbsences = absences.filter((a) => daysInRange(a.startDate, a.days, start, end) > 0);
  const summary = summarizeMonth({ dailyRateCents: employee.dailyRateCents, start, end, absences: monthAbsences, payments, production, time, dayKey });
  return { employee, time, production, absences: monthAbsences, payments, openEntry, summary };
}
