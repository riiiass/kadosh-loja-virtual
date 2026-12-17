import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarX2, ChevronLeft, ChevronRight, Clock, FileText, Scissors, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getEmployeeMonth } from "@/modules/hr/queries";
import { addAbsence, addPayment, addProduction, addTimeEntry, clockIn, clockOut, deleteRecord, toggleEmployee } from "@/modules/hr/actions";
import { ABSENCE_LABEL, PAY_LABEL } from "@/modules/hr/calc";
import { formatBRL } from "@/lib/utils";
import { fmtDate, fmtDayMonth, fmtMinutes, fmtTime, isYM, shiftYM, todayStr, ymLabel, ymOf } from "@/lib/time";
import { ActionForm } from "@/components/admin/ActionForm";
import { EmployeeForm } from "@/components/admin/EmployeeForm";
import { Card, PageHeader, StatCard, Table, btnGhost, hint, initials, input, labelCls, td, th } from "@/components/admin/ui";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ mes?: string }> };
export const metadata = { title: "Ficha do funcionário" };

function Del({ kind, id }: { kind: string; id: string }) {
  return (
    <ActionForm action={deleteRecord} submit="Excluir" variant="danger" confirm="Excluir este registro?">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
    </ActionForm>
  );
}

export default async function EmployeePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { mes } = await searchParams;
  const ym = isYM(mes) ? mes : ymOf();
  const [data, products] = await Promise.all([getEmployeeMonth(id, ym), prisma.product.findMany({ where: { archived: false }, select: { name: true }, orderBy: { name: "asc" } })]);
  if (!data) notFound();
  const { employee: e, summary: s } = data;
  const today = todayStr();
  const monthNav = (
    <span className="flex items-center gap-1 rounded-full bg-adm-surface px-2 py-1 shadow-adm">
      <Link href={`?mes=${shiftYM(ym, -1)}`} aria-label="Mês anterior" className="rounded-full p-1.5 hover:bg-adm-surface2"><ChevronLeft size={16} /></Link>
      <span className="min-w-32 text-center text-sm font-medium capitalize">{ymLabel(ym)}</span>
      <Link href={`?mes=${shiftYM(ym, 1)}`} aria-label="Próximo mês" className="rounded-full p-1.5 hover:bg-adm-surface2"><ChevronRight size={16} /></Link>
    </span>
  );
  const row = "flex justify-between gap-3 py-1.5";

  return (
    <>
      <PageHeader title={e.name} subtitle={`${e.role} · diária de ${formatBRL(e.dailyRateCents)} · desde ${fmtDate(e.hireDate)}${e.active ? "" : " · INATIVO"}`}>
        {monthNav}
        <Link href="/admin/funcionarios" className={btnGhost}>Voltar</Link>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Clock} tone="gold" label="Dias trabalhados" value={`${s.workedDays} dia(s)`} sub={`${fmtMinutes(s.minutes)} no mês${s.openEntries ? ` · ${s.openEntries} sem saída` : ""}`} />
        <StatCard icon={Scissors} tone="ink" label="Produção" value={`${s.production} peças`} />
        <StatCard icon={CalendarX2} tone="bronze" label="Faltas" value={`${s.unjustified + s.justified} dia(s)`} sub={`${s.unjustified} sem justificativa · ${s.medical} de atestado`} />
        <StatCard icon={Wallet} tone="green" label="Saldo a pagar" value={formatBRL(s.balance)} sub={`${formatBRL(s.paid)} já entregue`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <Card title="Fechamento do mês">
          <dl className="text-sm">
            <div className={row}><dt>Dias trabalhados × diária</dt><dd>{s.workedDays} × {formatBRL(e.dailyRateCents)} = {formatBRL(s.earned)}</dd></div>
            <div className={row}><dt>+ Bônus / extras</dt><dd>{formatBRL(s.bonus)}</dd></div>
            <div className={row}><dt>− Descontos lançados</dt><dd>{formatBRL(s.deduction)}</dd></div>
            <div className={`${row} border-t border-adm-line/10 font-semibold`}><dt>= Total devido</dt><dd>{formatBRL(s.owed)}</dd></div>
            <div className={row}><dt>− Vales / adiantamentos</dt><dd>{formatBRL(s.advance)}</dd></div>
            <div className={row}><dt>− Pagamentos</dt><dd>{formatBRL(s.payment)}</dd></div>
            <div className={`${row} border-t border-adm-line/10 text-base font-semibold`}><dt>Saldo a pagar</dt><dd className={s.balance < 0 ? "text-red-600" : ""}>{formatBRL(s.balance)}</dd></div>
          </dl>
          {s.balance < 0 && <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs">Foi entregue mais do que o devido no mês (vale maior que as diárias). A diferença fica como crédito: desconte no próximo mês se for o combinado.</p>}
          <p className={hint}>Cada dia com registro de ponto conta uma diária. Faltas e dias de atestado não geram diária; se for pagar algum, lance como “Bônus / extra”.</p>
        </Card>

        <Card title="Ponto" action={
          data.openEntry
            ? <ActionForm action={clockOut} submit="Registrar saída agora"><input type="hidden" name="employeeId" value={e.id} /></ActionForm>
            : <ActionForm action={clockIn} submit="Registrar entrada agora"><input type="hidden" name="employeeId" value={e.id} /></ActionForm>
        }>
          <ActionForm action={addTimeEntry} className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_110px_110px_auto]" submit="Lançar">
            <input type="hidden" name="employeeId" value={e.id} />
            <label className={labelCls}>Data<input name="date" type="date" required defaultValue={today} className={input} /></label>
            <label className={labelCls}>Entrada<input name="in" type="time" required className={input} /></label>
            <label className={labelCls}>Saída<input name="out" type="time" className={input} /></label>
          </ActionForm>
          <Table>
            <thead><tr><th className={th}>Dia</th><th className={th}>Entrada</th><th className={th}>Saída</th><th className={th}>Horas</th><th className={th}></th></tr></thead>
            <tbody>
              {data.time.map((t) => (
                <tr key={t.id}>
                  <td className={td}>{fmtDayMonth(t.clockIn)}</td><td className={td}>{fmtTime(t.clockIn)}</td>
                  <td className={td}>{t.clockOut ? fmtTime(t.clockOut) : <span className="text-amber-600">aberto</span>}</td>
                  <td className={td}>{t.clockOut ? fmtMinutes((t.clockOut.getTime() - t.clockIn.getTime()) / 60000) : "—"}</td>
                  <td className={td}><Del kind="time" id={t.id} /></td>
                </tr>
              ))}
              {data.time.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-adm-muted">Sem registros neste mês.</td></tr>}
            </tbody>
          </Table>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Produção">
          <ActionForm action={addProduction} className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_90px_1.4fr_auto]" submit="Lançar">
            <input type="hidden" name="employeeId" value={e.id} />
            <label className={labelCls}>Data<input name="date" type="date" required defaultValue={today} className={input} /></label>
            <label className={labelCls}>Peças<input name="quantity" type="number" min={1} required className={input} /></label>
            <label className={labelCls}>Peça / modelo<input name="item" required list="modelos" className={input} placeholder="Camiseta Minimal" /></label>
            <datalist id="modelos">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
          </ActionForm>
          <ul className="divide-y divide-adm-line/5 text-sm">
            {data.production.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <span className="w-12 text-xs text-adm-muted">{fmtDayMonth(p.date)}</span>
                <span className="min-w-0 flex-1 truncate">{p.item}</span><strong>{p.quantity}</strong>
                <Del kind="production" id={p.id} />
              </li>
            ))}
            {data.production.length === 0 && <li className="py-4 text-center text-adm-muted">Sem produção lançada neste mês.</li>}
          </ul>
        </Card>

        <Card title="Faltas e atestados">
          <ActionForm action={addAbsence} className="mb-4 space-y-3" submit="Registrar">
            <input type="hidden" name="employeeId" value={e.id} />
            <div className="grid gap-3 sm:grid-cols-[1fr_80px_1.3fr]">
              <label className={labelCls}>Data inicial<input name="date" type="date" required defaultValue={today} className={input} /></label>
              <label className={labelCls}>Dias<input name="days" type="number" min={1} defaultValue={1} required className={input} /></label>
              <label className={labelCls}>Tipo
                <select name="type" required className={input}>
                  {(Object.keys(ABSENCE_LABEL) as (keyof typeof ABSENCE_LABEL)[]).map((k) => <option key={k} value={k}>{ABSENCE_LABEL[k]}</option>)}
                </select>
              </label>
            </div>
            <label className={labelCls}>Motivo (opcional)<input name="reason" className={input} maxLength={300} /></label>
            <label className={labelCls}>Atestado (PDF ou foto, até 3 MB)<input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className={`${input} file:mr-3 file:rounded-full file:border-0 file:bg-gold/20 file:px-3 file:py-1`} />
              <span className={hint}>Fica privado: só a administração consegue abrir. Não registre o CID (código da doença).</span>
            </label>
          </ActionForm>
          <ul className="divide-y divide-adm-line/5 text-sm">
            {data.absences.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="w-12 text-xs text-adm-muted">{fmtDayMonth(a.startDate)}</span>
                <span className="min-w-0 flex-1"><span className="block">{ABSENCE_LABEL[a.type]}{a.days > 1 ? ` · ${a.days} dias` : ""}</span>{a.reason && <span className="block truncate text-xs text-adm-muted">{a.reason}</span>}</span>
                {a.attachmentId && <a href={`/api/media/${a.attachmentId}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-adm-series hover:underline"><FileText size={13} /> Ver atestado</a>}
                <Del kind="absence" id={a.id} />
              </li>
            ))}
            {data.absences.length === 0 && <li className="py-4 text-center text-adm-muted">Nenhuma falta neste mês.</li>}
          </ul>
        </Card>
      </div>

      <Card title="Pagamentos, vales e descontos">
        <ActionForm action={addPayment} className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_1.2fr_1fr_1fr_1.5fr_auto]" submit="Lançar">
          <input type="hidden" name="employeeId" value={e.id} />
          <label className={labelCls}>Data<input name="date" type="date" required defaultValue={today} className={input} /></label>
          <label className={labelCls}>Tipo
            <select name="type" required className={input}>{(Object.keys(PAY_LABEL) as (keyof typeof PAY_LABEL)[]).map((k) => <option key={k} value={k}>{PAY_LABEL[k]}</option>)}</select>
          </label>
          <label className={labelCls}>Valor (R$)<input name="amount" required inputMode="decimal" className={input} placeholder="200,00" /></label>
          <label className={labelCls}>Mês de referência<input name="month" type="month" required defaultValue={ym} className={input} /></label>
          <label className={labelCls}>Observação<input name="note" maxLength={200} className={input} /></label>
        </ActionForm>
        <Table>
          <thead><tr><th className={th}>Data</th><th className={th}>Tipo</th><th className={th}>Valor</th><th className={th}>Observação</th><th className={th}></th></tr></thead>
          <tbody>
            {data.payments.map((p) => (
              <tr key={p.id}>
                <td className={td}>{fmtDate(p.date)}</td><td className={td}>{PAY_LABEL[p.type]}</td>
                <td className={`${td} ${p.type === "DEDUCTION" ? "text-red-600" : ""}`}>{p.type === "DEDUCTION" ? "− " : ""}{formatBRL(p.amountCents)}</td>
                <td className={td}>{p.note}</td><td className={td}><Del kind="payment" id={p.id} /></td>
              </tr>
            ))}
            {data.payments.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-adm-muted">Nenhum lançamento para {ymLabel(ym)}.</td></tr>}
          </tbody>
        </Table>
      </Card>

      <Card title="Dados do funcionário">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#8C7655] font-semibold text-ink">{initials(e.name)}</span>
          <span className="text-sm text-adm-muted">Diária {formatBRL(e.dailyRateCents)}{e.phone ? ` · ${e.phone}` : ""}</span>
        </div>
        <EmployeeForm employee={e} />
        <div className="mt-6 border-t border-adm-line/10 pt-4">
          <ActionForm action={toggleEmployee} submit={e.active ? "Desativar funcionário" : "Reativar funcionário"} variant={e.active ? "danger" : "ghost"} confirm={e.active ? "Desativar? O histórico é mantido." : undefined}>
            <input type="hidden" name="id" value={e.id} />
          </ActionForm>
        </div>
      </Card>
    </>
  );
}
