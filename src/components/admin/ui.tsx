import type { OrderStatus } from "@prisma/client";
import { STATUS_LABEL } from "@/lib/order-status";

export const input = "w-full rounded-xl border border-adm-line/10 bg-adm-surface2 px-3 py-2 text-sm text-adm-text placeholder:text-adm-muted/70 transition focus:border-gold focus:outline-none";
export const labelCls = "block text-sm font-medium text-adm-text [&>input]:mt-1 [&>select]:mt-1 [&>textarea]:mt-1";
export const hint = "mt-1 block text-xs font-normal text-adm-muted";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E3C27A] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink shadow-sm transition hover:brightness-105 hover:shadow-md disabled:opacity-50";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full border border-adm-line/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-adm-text transition hover:border-gold hover:bg-adm-surface2 disabled:opacity-50";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-full border border-red-500/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 pt-2">
      <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{subtitle && <p className="mt-1 text-sm text-adm-muted">{subtitle}</p>}</div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`mb-6 rounded-2xl bg-adm-surface p-5 shadow-adm ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const DOT: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-500", PAID: "bg-emerald-500", PROCESSING: "bg-sky-500", READY_TO_SHIP: "bg-indigo-500",
  SHIPPED: "bg-violet-500", DELIVERED: "bg-green-600", CANCELLED: "bg-zinc-400", REFUNDED: "bg-rose-500",
};
/** Status com ponto colorido + texto (nunca só cor). */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-adm-surface2 px-2.5 py-1 text-xs font-medium text-adm-text">
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[status]}`} aria-hidden />{STATUS_LABEL[status]}
    </span>
  );
}

export const dateTime = (d: Date) => d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza" });
export const Table = ({ children }: { children: React.ReactNode }) => <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">{children}</table></div>;
export const th = "border-b border-adm-line/10 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-adm-muted";
export const td = "border-b border-adm-line/5 px-3 py-3 align-middle";

/** Iniciais para avatares ("Maria Souza" → "MS"). */
export const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";

const TONE = {
  gold: "bg-gradient-to-br from-[#C9A15A] to-[#E3C27A] text-ink",
  ink: "bg-ink text-gold",
  bronze: "bg-[#8C7655] text-white",
  green: "bg-emerald-600 text-white",
} as const;

/** Cartão de indicador no estilo CRM: ícone redondo, valor e variação. */
export function StatCard({ icon: Icon, label, value, tone = "gold", delta, sub, children }: {
  icon: React.ComponentType<{ size?: number }>; label: string; value: string; tone?: keyof typeof TONE;
  delta?: { pct: number | null; label: string }; sub?: string; children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-adm-surface p-5 shadow-adm">
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${TONE[tone]}`}><Icon size={24} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-adm-muted">{label}</p>
        <p className="truncate text-2xl font-semibold tracking-tight">{value}</p>
        {delta && (
          <p className="text-xs text-adm-muted">
            {delta.pct === null ? "—" : <span className={delta.pct >= 0 ? "font-semibold text-emerald-600" : "font-semibold text-red-600"}>{delta.pct >= 0 ? "↑" : "↓"} {Math.abs(delta.pct).toFixed(1).replace(".", ",")}%</span>} {delta.label}
          </p>
        )}
        {sub && <p className="text-xs text-adm-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Variação percentual; null quando não há base de comparação. */
export const pctDelta = (cur: number, prev: number) => (prev === 0 ? (cur === 0 ? 0 : null) : ((cur - prev) / prev) * 100);
