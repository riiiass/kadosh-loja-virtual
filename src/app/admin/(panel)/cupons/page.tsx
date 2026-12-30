import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, Table, input, td, th, labelCls, hint } from "@/components/admin/ui";
import { createCoupon, deleteCoupon, toggleCoupon } from "@/modules/admin/coupon-actions";
import { formatBRL } from "@/lib/utils";
import { fmtDate } from "@/lib/time";

export const metadata = { title: "Cupons" };

export default async function Coupons() {
  await requireAdmin();
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: { where: { status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] } } } } } } });
  const now = new Date();
  return (
    <>
      <PageHeader title="Cupons" subtitle="O desconto vale sobre os produtos (já com o preço de atacado), nunca sobre o frete. A cliente digita o código no checkout." />
      <Card title="Novo cupom">
        <ActionForm action={createCoupon} className="grid gap-4 md:grid-cols-3" submit="Criar cupom">
          <label className={labelCls}>Código<input name="code" required maxLength={30} className={`${input} uppercase`} placeholder="BEMVINDA10" /></label>
          <label className={labelCls}>Tipo<select name="type" className={input}><option value="PERCENT">Porcentagem (%)</option><option value="FIXED">Valor fixo (R$)</option></select></label>
          <label className={labelCls}>Desconto<input name="value" required className={input} placeholder="10 (para 10%) ou 15,00" /></label>
          <label className={labelCls}>Compra mínima (R$)<input name="min" className={input} placeholder="opcional, ex.: 100,00" /></label>
          <label className={labelCls}>Limite total de usos<input name="maxUses" type="number" min={1} className={input} placeholder="sem limite" /></label>
          <label className={labelCls}>Descrição (só para você)<input name="description" maxLength={200} className={input} placeholder="ex.: campanha de Natal" /></label>
          <label className={labelCls}>Começa em<input name="startsAt" type="date" className={input} /></label>
          <label className={labelCls}>Termina em (inclusive)<input name="endsAt" type="date" className={input} /></label>
          <div className="flex flex-col justify-end gap-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="firstPurchaseOnly" /> Só na primeira compra</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="oncePerCustomer" /> Uma vez por cliente (e-mail)</label>
          </div>
        </ActionForm>
        <p className={hint}>Pedidos aguardando pagamento já contam no limite; se o pedido expirar ou for cancelado, o uso volta.</p>
      </Card>
      <Card>
        <Table>
          <thead><tr><th className={th}>Código</th><th className={th}>Desconto</th><th className={th}>Regras</th><th className={th}>Usos</th><th className={th}>Situação</th><th className={th}>Ações</th></tr></thead>
          <tbody>
            {coupons.map((c) => {
              const expired = c.endsAt && c.endsAt < now;
              const status = !c.active ? "Pausado" : expired ? "Expirado" : c.startsAt && c.startsAt > now ? "Agendado" : c.maxUses !== null && c.usedCount >= c.maxUses ? "Esgotado" : "Ativo";
              const rules = [
                c.minSubtotalCents ? `mín. ${formatBRL(c.minSubtotalCents)}` : null,
                c.startsAt ? `de ${fmtDate(c.startsAt)}` : null,
                c.endsAt ? `até ${fmtDate(c.endsAt)}` : null,
                c.firstPurchaseOnly ? "1ª compra" : null,
                c.oncePerCustomer ? "1 por cliente" : null,
              ].filter(Boolean).join(" · ") || "—";
              return (
                <tr key={c.id}>
                  <td className={`${td} font-mono font-semibold`}>{c.code}{c.description && <span className="block font-sans text-xs font-normal text-adm-muted">{c.description}</span>}</td>
                  <td className={td}>{c.type === "PERCENT" ? `${c.value}%` : formatBRL(c.value)}</td>
                  <td className={`${td} text-xs`}>{rules}</td>
                  <td className={td}>{c.usedCount}{c.maxUses !== null && ` / ${c.maxUses}`}<span className="block text-xs text-adm-muted">{c._count.orders} pago(s)</span></td>
                  <td className={td}>{status}</td>
                  <td className={`${td} flex flex-wrap gap-2`}>
                    <ActionForm action={toggleCoupon} submit={c.active ? "Pausar" : "Ativar"} variant="ghost"><input type="hidden" name="id" value={c.id} /></ActionForm>
                    <ActionForm action={deleteCoupon} submit="Excluir" variant="danger" confirm={`Excluir o cupom ${c.code}?`}><input type="hidden" name="id" value={c.id} /></ActionForm>
                  </td>
                </tr>
              );
            })}
            {coupons.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-adm-muted">Nenhum cupom ainda.</td></tr>}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
