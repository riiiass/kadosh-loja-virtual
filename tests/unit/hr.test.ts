import { describe, expect, it } from "vitest";
import { coversDay, daysInRange, summarizeMonth } from "@/modules/hr/calc";

const D = (s: string) => new Date(`${s}T03:00:00Z`); // meia-noite em Fortaleza
const start = D("2026-12-01"), end = D("2027-01-01");
const key = (d: Date) => new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10);

describe("ausências", () => {
  it("conta só os dias dentro do mês", () => {
    expect(daysInRange(D("2026-11-29"), 5, start, end)).toBe(3); // 29,30 nov fora; 1,2,3 dez dentro
    expect(daysInRange(D("2026-12-30"), 4, start, end)).toBe(2);
  });
  it("sabe se cobre um dia", () => {
    expect(coversDay(D("2026-12-05"), 2, D("2026-12-06"))).toBe(true);
    expect(coversDay(D("2026-12-05"), 2, D("2026-12-07"))).toBe(false);
  });
});

describe("resumo do mês", () => {
  const base = { dailyRateCents: 8000, start, end, dayKey: key };
  it("calcula horas, produção, faltas e saldo", () => {
    const r = summarizeMonth({
      ...base,
      time: [
        { clockIn: new Date("2026-12-02T11:00:00Z"), clockOut: new Date("2026-12-02T20:00:00Z") },
        { clockIn: new Date("2026-12-03T11:00:00Z"), clockOut: new Date("2026-12-03T15:30:00Z") },
        { clockIn: new Date("2026-12-04T11:00:00Z"), clockOut: null },
      ],
      production: [{ quantity: 40 }, { quantity: 35 }],
      absences: [{ type: "UNJUSTIFIED", startDate: D("2026-12-10"), days: 1 }, { type: "MEDICAL", startDate: D("2026-12-14"), days: 3 }],
      payments: [{ type: "ADVANCE", amountCents: 40000 }, { type: "BONUS", amountCents: 10000 }, { type: "DEDUCTION", amountCents: 5000 }],
    });
    expect(r.minutes).toBe(9 * 60 + 4 * 60 + 30);
    expect(r.workedDays).toBe(3);
    expect(r.openEntries).toBe(1);
    expect(r.production).toBe(75);
    expect(r.unjustified).toBe(1);
    expect(r.medical).toBe(3);
    expect(r.earned).toBe(3 * 8000); // 3 dias com ponto
    expect(r.owed).toBe(24000 + 10000 - 5000);
    expect(r.paid).toBe(40000);
    expect(r.balance).toBe(29000 - 40000); // vale maior que o devido: saldo negativo
  });
  it("mês sem ponto: não há diária a pagar", () => {
    const r = summarizeMonth({ ...base, time: [], production: [], absences: [], payments: [] });
    expect(r.earned).toBe(0);
    expect(r.balance).toBe(0);
  });
});
