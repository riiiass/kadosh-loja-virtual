import Link from "next/link";
import { AlertTriangle, CalendarDays, CircleDollarSign, CreditCard, MessageSquare, Package, ShoppingBag, Target, Truck, UserX } from "lucide-react";
import { getDashboard } from "@/modules/admin/dashboard";
import { getAdmin } from "@/lib/auth";
import { formatBRL } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/order-status";
import { fmtTime, ymLabel, ymOf } from "@/lib/time";
import { ABSENCE_LABEL } from "@/modules/hr/calc";
import { Card, StatCard, initials, pctDelta } from "@/components/admin/ui";
import { Donut, Gauge, YearBars } from "@/components/admin/charts";

export const metadata = { title: "Painel" };

// etapas do funil: do claro ao escuro (sequencial dourado → preto)
const STAGE = [
  { bg: "#EAD7AC", fg: "#080808" }, { bg: "#D9B873", fg: "#080808" }, { bg: "#C9A15A", fg: "#080808" },
  { bg: "#8C7655", fg: "#FFFFFF" }, { bg: "#1A1712", fg: "#F5F1E8" },
];
const arrow = (first: boolean) => ({ clipPath: first ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)" : "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)" });
const ago = (d: Date) => {
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  return m < 60 ? `há ${Math.max(1, m)} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia(s)`;
};
const EV = { order: { icon: ShoppingBag, bg: "bg-gradient-to-br from-[#C9A15A] to-[#E3C27A] text-ink" }, paid: { icon: CreditCard, bg: "bg-ink text-gold" }, contact: { icon: MessageSquare, bg: "bg-[#8C7655] text-white" } };

export default async function Dashboard() {
  const [d, admin] = await Promise.all([getDashboard(), getAdmin()]);
  const first = admin?.name && admin.name !== "Administrador" ? admin.name.split(" ")[0] : "";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bem-vinda de volta{first ? `, ${first}` : ""}! 👋</h1>
          <p className="mt-1 text-sm text-adm-muted">Veja o que está acontecendo nas vendas e na confecção hoje.</p>
        </div>
        <span className="flex items-center gap-2 rounded-xl border border-adm-line/10 bg-adm-surface px-4 py-2 text-sm capitalize shadow-adm"><CalendarDays size={16} className="text-adm-muted" /> {ymLabel(ymOf())}</span>
      </div>

      {d.lowStock > 0 && (
        <Link href="/admin/estoque?filtro=baixo" className="mb-6 flex items-center gap-3 rounded-2xl bg-amber-500/10 px-4 py-3 text-sm transition hover:bg-amber-500/15">
          <AlertTriangle size={18} className="shrink-0 text-amber-600" /> <span><strong>{d.lowStock}</strong> variação(ões) com estoque baixo (até {d.threshold} un.). Ver estoque →</span>
        </Link>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShoppingBag} tone="gold" label="Pedidos (7 dias)" value={String(d.orders7)} delta={{ pct: pctDelta(d.orders7, d.ordersPrev7), label: "vs 7 dias anteriores" }} />
        <StatCard icon={Truck} tone="ink" label="A enviar" value={String(d.toShip)} sub="pagos aguardando envio" />
        <StatCard icon={CircleDollarSign} tone="bronze" label="Faturamento do mês" value={formatBRL(d.revenueMTD)} delta={{ pct: pctDelta(d.revenueMTD, d.revenuePrev), label: "vs mesmo período do mês passado" }} />
        <StatCard icon={Target} tone="green" label="Meta do mês" value={d.targetPct === null ? "—" : `${Math.round(d.targetPct * 100)}%`}
          sub={d.target ? `de ${formatBRL(d.target)}` : "Defina em Configurações"}>
          {d.target ? <Donut value={Math.min(d.revenueMTD, d.target)} total={d.target} caption="" className="h-16 w-16" /> : null}
        </StatCard>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.6fr_1fr]">
        <Card title="Funil de pedidos" action={<Link href="/admin/pedidos" className="text-xs font-semibold text-adm-series hover:underline">Ver todos</Link>}>
          <p className="-mt-2 mb-4 text-xs text-adm-muted">Pedidos criados nos últimos 30 dias, por etapa.</p>
          <div className="overflow-x-auto">
            <div className="grid min-w-[640px] grid-cols-5 gap-1">
              {d.pipeline.map((p, i) => (
                <div key={p.status} className="min-w-0">
                  <Link href={`/admin/pedidos?status=${p.status}`} className="block px-4 py-2 transition hover:brightness-105" style={{ ...arrow(i === 0), background: STAGE[i].bg, color: STAGE[i].fg }}>
                    <span className="block truncate text-xs font-semibold">{STATUS_LABEL[p.status]}</span>
                    <span className="block text-[11px] opacity-80">{p.count} pedido(s)</span>
                  </Link>
                  <p className="mt-2 px-1 text-sm font-semibold">{formatBRL(p.cents)}</p>
                  <ul className="mt-2 space-y-2 px-1">
                    {p.sample.map((o) => (
                      <li key={o.id}>
                        <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-adm-surface2 text-[10px] font-semibold">{initials(o.customerName)}</span>
                          <span className="min-w-0"><span className="block truncate text-xs font-medium">{o.customerName}</span><span className="block text-[11px] text-adm-muted">{formatBRL(o.totalCents)}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {p.count > 3 && <p className="mt-2 px-1 text-[11px] text-adm-muted">+{p.count - 3} mais</p>}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Meta de vendas" action={<Link href="/admin/configuracoes" className="text-xs font-semibold text-adm-series hover:underline">Ajustar meta</Link>}>
          <div className="flex items-center justify-between gap-4">
            <dl className="space-y-2 text-sm">
              <div><dt className="text-xs text-adm-muted">Meta mensal</dt><dd className="text-lg font-semibold">{d.target ? formatBRL(d.target) : "não definida"}</dd></div>
              <div><dt className="text-xs text-adm-muted">Alcançado</dt><dd className="font-semibold text-adm-series">{formatBRL(d.revenueMTD)}</dd></div>
              {d.target && <div><dt className="text-xs text-adm-muted">Falta</dt><dd className="font-semibold">{formatBRL(Math.max(0, d.target - d.revenueMTD))}</dd></div>}
            </dl>
            <Gauge pct={d.targetPct} caption="da meta do mês" />
          </div>
          <p className="mb-1 mt-4 text-xs text-adm-muted">Faturamento por mês neste ano</p>
          <YearBars data={d.year} targetCents={d.target} current={d.currentMonth} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Desempenho da equipe" action={<Link href="/admin/funcionarios" className="text-xs font-semibold text-adm-series hover:underline">Ver equipe</Link>}>
          {d.team.length === 0 ? <p className="text-sm text-adm-muted">Nenhuma produção lançada neste mês. Lance em Funcionários.</p> : (
            <ul className="space-y-3">
              {d.team.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/funcionarios/${m.id}`} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#8C7655] text-xs font-semibold text-ink">{initials(m.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between text-sm"><span className="truncate font-medium">{m.name}</span><strong>{m.qty} pç</strong></span>
                      <span className="mt-1 block h-1.5 rounded-full bg-adm-line/10"><span className="block h-full rounded-full bg-adm-series" style={{ width: `${Math.round((m.qty / d.team[0].qty) * 100)}%` }} /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Lembretes de hoje">
          <ul className="space-y-3 text-sm">
            {d.toShipList.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3">
                  <span className="w-12 text-xs font-semibold text-adm-series">{o.paidAt ? fmtTime(o.paidAt) : ""}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">Enviar #{o.number}</span><span className="text-xs text-adm-muted">{o.customerName}</span></span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-adm-series"><Package size={16} /></span>
                </Link>
              </li>
            ))}
            {d.absentToday.map((a) => (
              <li key={a.id}>
                <Link href={`/admin/funcionarios/${a.employeeId}`} className="flex items-center gap-3">
                  <span className="w-12 text-xs font-semibold text-red-600">Hoje</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{a.employee.name}</span><span className="text-xs text-adm-muted">{ABSENCE_LABEL[a.type]}</span></span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10 text-red-600"><UserX size={16} /></span>
                </Link>
              </li>
            ))}
            {d.toShipList.length === 0 && d.absentToday.length === 0 && <li className="text-adm-muted">Nada pendente para hoje.</li>}
          </ul>
        </Card>

        <Card title="Linha do tempo">
          {d.events.length === 0 ? <p className="text-sm text-adm-muted">Sem atividade recente.</p> : (
            <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[18px] before:top-2 before:w-px before:bg-adm-line/10">
              {d.events.map((e, i) => {
                const { icon: Icon, bg } = EV[e.kind];
                return (
                  <li key={i} className="relative">
                    <Link href={e.href} className="flex items-center gap-3">
                      <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-4 ring-adm-surface ${bg}`}><Icon size={15} /></span>
                      <span className="min-w-0"><span className="block text-sm font-medium">{e.title}</span><span className="block truncate text-xs text-adm-muted">{e.sub} · {ago(e.at)}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}
