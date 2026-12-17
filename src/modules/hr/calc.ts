/** Regras puras do controle de funcionários (sem banco), testadas em tests/unit/hr.test.ts. */

export type AbsenceKind = "UNJUSTIFIED" | "JUSTIFIED" | "MEDICAL";
export type PayKind = "PAYMENT" | "ADVANCE" | "BONUS" | "DEDUCTION";

export const ABSENCE_LABEL: Record<AbsenceKind, string> = { UNJUSTIFIED: "Falta não justificada", JUSTIFIED: "Falta justificada", MEDICAL: "Atestado médico" };
export const PAY_LABEL: Record<PayKind, string> = { PAYMENT: "Pagamento", ADVANCE: "Vale / adiantamento", BONUS: "Bônus / extra", DEDUCTION: "Desconto" };

const DAY = 864e5;

/** Quantos dias de uma ausência caem dentro de [start, end). */
export function daysInRange(startDate: Date, days: number, start: Date, end: Date) {
  let n = 0;
  for (let i = 0; i < days; i++) {
    const t = startDate.getTime() + i * DAY;
    if (t >= start.getTime() && t < end.getTime()) n++;
  }
  return n;
}

/** Ausência cobre o dia que começa em dayStart? */
export const coversDay = (startDate: Date, days: number, dayStart: Date) =>
  dayStart.getTime() >= startDate.getTime() && dayStart.getTime() < startDate.getTime() + days * DAY;

export type MonthInput = {
  dailyRateCents: number;
  start: Date; end: Date;
  absences: { type: AbsenceKind; startDate: Date; days: number }[];
  payments: { type: PayKind; amountCents: number }[];
  production: { quantity: number }[];
  time: { clockIn: Date; clockOut: Date | null }[];
  dayKey: (d: Date) => string;
};

export function summarizeMonth(m: MonthInput) {
  const sumAbs = (t: AbsenceKind) => m.absences.filter((a) => a.type === t).reduce((s, a) => s + daysInRange(a.startDate, a.days, m.start, m.end), 0);
  const sumPay = (t: PayKind) => m.payments.filter((p) => p.type === t).reduce((s, p) => s + p.amountCents, 0);
  const closed = m.time.filter((t) => t.clockOut && t.clockOut > t.clockIn);
  const minutes = closed.reduce((s, t) => s + (t.clockOut!.getTime() - t.clockIn.getTime()) / 60000, 0);

  const unjustified = sumAbs("UNJUSTIFIED");
  const workedDays = new Set(m.time.map((t) => m.dayKey(t.clockIn))).size;
  const earned = workedDays * m.dailyRateCents; // diária por dia com ponto
  const paid = sumPay("PAYMENT") + sumPay("ADVANCE");
  const owed = earned + sumPay("BONUS") - sumPay("DEDUCTION");
  return {
    workedDays, earned,
    minutes: Math.round(minutes),
    openEntries: m.time.length - closed.length,
    production: m.production.reduce((s, p) => s + p.quantity, 0),
    unjustified, justified: sumAbs("JUSTIFIED"), medical: sumAbs("MEDICAL"),
    bonus: sumPay("BONUS"), deduction: sumPay("DEDUCTION"), advance: sumPay("ADVANCE"), payment: sumPay("PAYMENT"),
    owed, paid, balance: owed - paid,
  };
}
