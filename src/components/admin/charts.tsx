/** Gráficos do painel em SVG puro (renderizados no servidor). Uma série, cor validada por tema (--adm-series). */
import { formatBRL } from "@/lib/utils";

const SERIES = "rgb(var(--adm-series))";
const MUTED = "rgb(var(--adm-muted))";
const TEXT = "rgb(var(--adm-text))";
const LINE = (a: number) => `rgb(var(--adm-line) / ${a})`;
const SURFACE = "rgb(var(--adm-surface))";

/** Curva monótona (sem ultrapassar os pontos, então nunca desce abaixo de zero). */
function monotonePath(pts: { x: number; y: number }[]) {
  const n = pts.length;
  if (n < 2) return "";
  const dx: number[] = [], d: number[] = [], m: number[] = new Array(n);
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1].x - pts[i].x; d[i] = (pts[i + 1].y - pts[i].y) / dx[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  let p = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    p += ` C${pts[i].x + h},${pts[i].y + m[i] * h} ${pts[i + 1].x - h},${pts[i + 1].y - m[i + 1] * h} ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return p;
}

/** Área suave: pedidos por dia. Destaca o pico com um rótulo. */
export function AreaChart({ data, unit }: { data: { label: string; full: string; value: number }[]; unit: [string, string] }) {
  const W = 560, H = 200, top = 40, bottom = 30, side = 30;
  const plotH = H - top - bottom, base = top + plotH;
  const max = Math.max(1, ...data.map((d) => d.value));
  const pts = data.map((d, i) => ({ x: side + (i * (W - 2 * side)) / (data.length - 1), y: top + plotH * (1 - d.value / max) }));
  const line = monotonePath(pts);
  const peak = data.some((d) => d.value > 0) ? data.reduce((b, d, i) => (d.value >= data[b].value ? i : b), 0) : -1;
  const word = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`;
  const summary = data.map((d) => `${d.full}: ${word(d.value)}`).join("; ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={summary}>
      <defs>
        <linearGradient id="adm-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: SERIES, stopOpacity: 0.3 }} />
          <stop offset="100%" style={{ stopColor: SERIES, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <line x1={side} x2={W - side} y1={base} y2={base} style={{ stroke: LINE(0.12) }} />
      <path d={`${line} L${pts[pts.length - 1].x},${base} L${pts[0].x},${base} Z`} fill="url(#adm-area)" />
      <path d={line} fill="none" style={{ stroke: SERIES }} strokeWidth={2} strokeLinecap="round" />
      {peak >= 0 && (
        <g>
          <line x1={pts[peak].x} x2={pts[peak].x} y1={pts[peak].y} y2={base} strokeDasharray="3 4" style={{ stroke: LINE(0.25) }} />
          <rect x={pts[peak].x - 40} y={Math.max(2, pts[peak].y - 34)} width={80} height={22} rx={11} style={{ fill: SURFACE, stroke: SERIES }} strokeWidth={1} />
          <text x={pts[peak].x} y={Math.max(2, pts[peak].y - 34) + 15} textAnchor="middle" fontSize={11} fontWeight={600} style={{ fill: TEXT }}>{word(data[peak].value)}</text>
          <circle cx={pts[peak].x} cy={pts[peak].y} r={5} style={{ fill: SERIES, stroke: SURFACE }} strokeWidth={2} />
        </g>
      )}
      {data.map((d, i) => (
        <g key={d.full}>
          <text x={pts[i].x} y={H - 8} textAnchor="middle" fontSize={11} fontWeight={i === peak ? 700 : 400} style={{ fill: i === peak ? TEXT : MUTED }}>{d.label}</text>
          <circle cx={pts[i].x} cy={pts[i].y} r={16} fill="transparent"><title>{`${d.full}: ${word(d.value)}`}</title></circle>
        </g>
      ))}
    </svg>
  );
}

/** Barras por dia da semana (faturamento). O dia de hoje fica destacado. */
export function WeekBars({ data }: { data: { label: string; full: string; cents: number; today: boolean }[] }) {
  const W = 420, H = 170, top = 8, bottom = 26, bw = 24;
  const plotH = H - top - bottom, base = top + plotH, slot = W / data.length;
  const max = Math.max(1, ...data.map((d) => d.cents));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={data.map((d) => `${d.full}: ${formatBRL(d.cents)}`).join("; ")}>
      {data.map((d, i) => {
        const cx = slot * i + slot / 2, x0 = cx - bw / 2, h = (plotH * d.cents) / max, yTop = base - h, r = Math.min(8, h, bw / 2);
        const bar = h > 0 ? `M${x0},${base} V${yTop + r} Q${x0},${yTop} ${x0 + r},${yTop} H${x0 + bw - r} Q${x0 + bw},${yTop} ${x0 + bw},${yTop + r} V${base} Z` : "";
        return (
          <g key={d.full}>
            <path d={`M${x0},${base} V${top + 10} Q${x0},${top} ${x0 + 10},${top} H${x0 + bw - 10} Q${x0 + bw},${top} ${x0 + bw},${top + 10} V${base} Z`} style={{ fill: LINE(0.06) }} />
            {bar && <path d={bar} style={{ fill: SERIES, opacity: d.today ? 1 : 0.6 }} />}
            <rect x={cx - slot / 2} y={top} width={slot} height={plotH} fill="transparent"><title>{`${d.full}: ${formatBRL(d.cents)}`}</title></rect>
            <text x={cx} y={H - 6} textAnchor="middle" fontSize={11} fontWeight={d.today ? 700 : 400} style={{ fill: d.today ? TEXT : MUTED }}>{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Rosca de progresso (parte / total). */
export function Donut({ value, total, caption, className = "h-32 w-32" }: { value: number; total: number; caption: string; className?: string }) {
  const r = 46, c = 2 * Math.PI * r, pct = total > 0 ? value / total : 0;
  return (
    <svg viewBox="0 0 120 120" className={`${className} shrink-0`} role="img" aria-label={total > 0 ? `${Math.round(pct * 100)}% ${caption}` : "Sem pedidos no período"}>
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="11" style={{ stroke: LINE(0.08) }} />
      {pct > 0 && <circle cx="60" cy="60" r={r} fill="none" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 60 60)" style={{ stroke: SERIES }} />}
      <text x="60" y="60" textAnchor="middle" fontSize="22" fontWeight="600" style={{ fill: TEXT }}>{total > 0 ? `${Math.round(pct * 100)}%` : "—"}</text>
      <text x="60" y="77" textAnchor="middle" fontSize="10" style={{ fill: MUTED }}>{caption}</text>
    </svg>
  );
}

/** Calendário do mês: hoje em destaque e um ponto nos dias com vendas. */
export function MiniCalendar({ year, month, today, marked }: { year: number; month: number; today: number; marked: number[] }) {
  const startDow = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const title = new Date(Date.UTC(year, month, 15)).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
  const sold = new Set(marked);
  return (
    <div>
      <p className="mb-3 text-xs capitalize text-adm-muted">{title}</p>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {["S", "T", "Q", "Q", "S", "S", "D"].map((w, i) => <span key={i} className="pb-1 font-medium text-adm-muted" aria-hidden>{w}</span>)}
        {Array.from({ length: startDow }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1, isToday = day === today, has = sold.has(day);
          return (
            <span key={day} className="flex flex-col items-center" aria-label={`Dia ${day}${has ? ", com vendas" : ""}${isToday ? ", hoje" : ""}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${isToday ? "bg-gradient-to-br from-[#C9A15A] to-[#E3C27A] font-semibold text-ink" : day > today ? "text-adm-muted/60" : ""}`}>{day}</span>
              <span className={`mt-0.5 h-1 w-1 rounded-full ${has ? "bg-adm-series" : "bg-transparent"}`} aria-hidden />
            </span>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-adm-muted"><span className="h-1.5 w-1.5 rounded-full bg-adm-series" aria-hidden /> dias com vendas pagas</p>
    </div>
  );
}

/** Meio-círculo de progresso da meta. */
export function Gauge({ pct, caption }: { pct: number | null; caption: string }) {
  const r = 80, cx = 100, cy = 96, len = Math.PI * r, p = Math.max(0, Math.min(1, pct ?? 0));
  const arc = `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`;
  return (
    <svg viewBox="0 0 200 112" className="h-auto w-full max-w-[240px]" role="img" aria-label={pct === null ? "Meta não definida" : `${Math.round((pct ?? 0) * 100)}% ${caption}`}>
      <path d={arc} fill="none" strokeWidth="16" strokeLinecap="round" style={{ stroke: LINE(0.08) }} />
      {p > 0 && <path d={arc} fill="none" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} style={{ stroke: SERIES }} />}
      <text x={cx} y={cy - 14} textAnchor="middle" fontSize="28" fontWeight="700" style={{ fill: TEXT }}>{pct === null ? "—" : `${Math.round((pct ?? 0) * 100)}%`}</text>
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" style={{ fill: MUTED }}>{caption}</text>
    </svg>
  );
}

/** Faturamento por mês do ano, com linha da meta mensal (opcional). */
export function YearBars({ data, targetCents, current }: { data: number[]; targetCents: number | null; current: number }) {
  const W = 520, H = 170, top = 14, bottom = 22, left = 4, bw = 22;
  const plotH = H - top - bottom, base = top + plotH, slot = (W - left) / 12;
  const max = Math.max(1, targetCents ?? 0, ...data);
  const M = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const ty = targetCents ? base - (plotH * targetCents) / max : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={M.map((m, i) => `${m}: ${formatBRL(data[i])}`).join("; ")}>
      <line x1={left} x2={W} y1={base} y2={base} style={{ stroke: LINE(0.12) }} />
      {data.map((c, i) => {
        const cx = left + slot * i + slot / 2, x0 = cx - bw / 2, h = (plotH * c) / max, yTop = base - h, r = Math.min(5, h, bw / 2);
        const future = i > current;
        return (
          <g key={M[i]}>
            {h > 0 && <path d={`M${x0},${base} V${yTop + r} Q${x0},${yTop} ${x0 + r},${yTop} H${x0 + bw - r} Q${x0 + bw},${yTop} ${x0 + bw},${yTop + r} V${base} Z`} style={{ fill: SERIES, opacity: i === current ? 1 : 0.55 }} />}
            {future && <rect x={x0} y={base - 6} width={bw} height={6} rx={3} style={{ fill: LINE(0.08) }} />}
            <rect x={cx - slot / 2} y={top} width={slot} height={plotH} fill="transparent"><title>{`${M[i]}: ${formatBRL(c)}`}</title></rect>
            <text x={cx} y={H - 5} textAnchor="middle" fontSize="10" fontWeight={i === current ? 700 : 400} style={{ fill: i === current ? TEXT : MUTED }}>{M[i]}</text>
          </g>
        );
      })}
      {ty !== null && (
        <g>
          <line x1={left} x2={W} y1={ty} y2={ty} strokeDasharray="4 4" style={{ stroke: TEXT, opacity: 0.45 }} />
          <text x={W - 2} y={ty - 4} textAnchor="end" fontSize="10" fontWeight="600" style={{ fill: TEXT }}>Meta</text>
        </g>
      )}
    </svg>
  );
}
