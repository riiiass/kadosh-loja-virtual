import Link from "next/link";
import { CalendarX2, Clock, FileText, Plus, Scissors, Users, Wallet } from "lucide-react";
import { getHrOverview } from "@/modules/hr/queries";
import { clockIn, clockOut } from "@/modules/hr/actions";
import { ABSENCE_LABEL } from "@/modules/hr/calc";
import { formatBRL } from "@/lib/utils";
import { fmtDate, fmtTime, ymLabel } from "@/lib/time";
import { ActionForm } from "@/components/admin/ActionForm";
import { AreaChart } from "@/components/admin/charts";
import { Card, PageHeader, StatCard, Table, btnPrimary, initials, td, th } from "@/components/admin/ui";

export const metadata = { title: "Funcionários" };

export default async function Employees() {
  const d = await getHrOverview();
  const top = d.ranking[0]?.qty || 1;

  return (
    <>
      <PageHeader title="Funcionários" subtitle={`Equipe da confecção · ${ymLabel(d.ym)}`}>
        <Link href="/admin/funcionarios/novo" className={btnPrimary}><Plus size={14} /> Novo funcionário</Link>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} tone="gold" label="Ativos" value={String(d.kpi.active)} sub={`${d.kpi.presentToday} presente(s) hoje`} />
        <StatCard icon={Scissors} tone="ink" label="Produção no mês" value={`${d.kpi.production} peças`} />
        <StatCard icon={CalendarX2} tone="bronze" label="Faltas no mês" value={`${d.kpi.absences} dia(s)`} sub={`${d.kpi.medical} dia(s) de atestado`} />
        <StatCard icon={Wallet} tone="green" label="Diárias do mês" value={formatBRL(d.kpi.payroll)} sub={`${formatBRL(d.kpi.paid)} já pago`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Produção da equipe" action={<span className="text-xs text-adm-muted">peças por dia · últimos 14 dias</span>}>
          <AreaChart data={d.production14} unit={["peça", "peças"]} />
        </Card>
        <Card title="Desempenho da equipe" action={<span className="text-xs text-adm-muted">peças no mês</span>}>
          {d.ranking.length === 0 ? <p className="text-sm text-adm-muted">Cadastre funcionários para ver o ranking.</p> : (
            <ul className="space-y-3">
              {d.ranking.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/funcionarios/${r.id}`} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#8C7655] text-xs font-semibold text-ink">{initials(r.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2 text-sm"><span className="truncate font-medium">{r.name}</span><strong>{r.qty}</strong></span>
                      <span className="mt-1 block h-1.5 rounded-full bg-adm-line/10"><span className="block h-full rounded-full bg-adm-series" style={{ width: `${Math.round((r.qty / top) * 100)}%` }} /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Ponto de hoje" action={<span className="flex items-center gap-1 text-xs text-adm-muted"><Clock size={13} /> {fmtTime(new Date())}</span>}>
          {d.presence.length === 0 ? <p className="text-sm text-adm-muted">Nenhum funcionário ativo.</p> : (
            <ul className="divide-y divide-adm-line/5">
              {d.presence.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <Link href={`/admin/funcionarios/${p.id}`} className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="text-xs text-adm-muted">
                      {p.absent ? "Ausente hoje (falta/atestado)" : p.working ? `Trabalhando desde ${fmtTime(p.firstIn!)}` : p.firstIn ? `Entrou às ${fmtTime(p.firstIn)} · saiu` : "Sem registro hoje"}
                    </span>
                  </Link>
                  {p.working
                    ? <ActionForm action={clockOut} submit="Registrar saída" variant="ghost"><input type="hidden" name="employeeId" value={p.id} /></ActionForm>
                    : <ActionForm action={clockIn} submit="Registrar entrada"><input type="hidden" name="employeeId" value={p.id} /></ActionForm>}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Faltas e atestados recentes">
          {d.recentAbs.length === 0 ? <p className="text-sm text-adm-muted">Nenhum registro.</p> : (
            <ul className="space-y-3 text-sm">
              {d.recentAbs.map((a) => (
                <li key={a.id} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.type === "MEDICAL" ? "bg-sky-500" : a.type === "JUSTIFIED" ? "bg-amber-500" : "bg-red-500"}`} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{a.employee.name}</span>
                    <span className="text-xs text-adm-muted">{ABSENCE_LABEL[a.type]} · {fmtDate(a.startDate)}{a.days > 1 ? ` (${a.days} dias)` : ""}</span>
                  </span>
                  {a.attachmentId && <a href={`/api/media/${a.attachmentId}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-adm-series hover:underline"><FileText size={13} /> Anexo</a>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Equipe">
        <Table>
          <thead><tr><th className={th}>Nome</th><th className={th}>Função</th><th className={th}>Diária</th><th className={th}>Dias (mês)</th><th className={th}>Produção (mês)</th><th className={th}>Faltas (mês)</th><th className={th}>Situação</th></tr></thead>
          <tbody>
            {d.rows.map((e) => (
              <tr key={e.id} className="hover:bg-adm-surface2">
                <td className={td}><Link href={`/admin/funcionarios/${e.id}`} className="font-medium underline-offset-2 hover:underline">{e.name}</Link></td>
                <td className={td}>{e.role}</td>
                <td className={td}>{formatBRL(e.dailyRateCents)}</td>
                <td className={td}>{e.days}</td>
                <td className={td}>{e.prod} peças</td>
                <td className={td}>{e.abs}{e.med > 0 && <span className="text-xs text-adm-muted"> + {e.med} atestado</span>}</td>
                <td className={td}>{e.active ? <span className="text-emerald-600">Ativo</span> : <span className="text-adm-muted">Inativo</span>}</td>
              </tr>
            ))}
            {d.rows.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-adm-muted">Nenhum funcionário. Clique em “Novo funcionário”.</td></tr>}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
