/** Datas no fuso da loja (America/Fortaleza, UTC−3 fixo, sem horário de verão). */
export const TZ = "America/Fortaleza";
const OFFSET = 3 * 3600e3;
const pad = (n: number) => String(n).padStart(2, "0");

export function localParts(d: Date) {
  const l = new Date(d.getTime() - OFFSET);
  return { y: l.getUTCFullYear(), m: l.getUTCMonth(), d: l.getUTCDate(), dow: (l.getUTCDay() + 6) % 7, h: l.getUTCHours(), key: l.toISOString().slice(0, 10) };
}
/** Instante da meia-noite local de um dia (aceita dia fora do intervalo, ex.: 0 ou 32). */
export const startOfLocalDay = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d) + OFFSET);
export const todayStr = () => localParts(new Date()).key;
export const ymOf = (d = new Date()) => { const p = localParts(d); return `${p.y}-${pad(p.m + 1)}`; };
export const isYM = (s?: string | null): s is string => !!s && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

export function monthRange(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return { start: startOfLocalDay(y, m - 1, 1), end: startOfLocalDay(y, m, 1), days: new Date(Date.UTC(y, m, 0)).getUTCDate() };
}
export function shiftYM(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}
export const ymLabel = (ym: string) => monthRange(ym).start.toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: TZ });

/** "2026-12-06" → instante da meia-noite local. */
export function localDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? startOfLocalDay(+m[1], +m[2] - 1, +m[3]) : null;
}
/** "2026-12-06" + "08:30" → instante local. */
export function localDateTime(day: string, hm: string): Date | null {
  const d = localDate(day), t = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hm);
  return d && t ? new Date(d.getTime() + +t[1] * 3600e3 + +t[2] * 60e3) : null;
}
export const fmtDate = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: TZ });
export const fmtDayMonth = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: TZ });
export const fmtTime = (d: Date) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
export const fmtMinutes = (min: number) => `${Math.floor(min / 60)}h${pad(Math.round(min % 60))}`;
