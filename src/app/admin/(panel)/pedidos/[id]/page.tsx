import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";
import { NEXT_STATUS, STATUS_LABEL } from "@/lib/order-status";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, StatusBadge, Table, btnGhost, dateTime, hint, input, labelCls, td, th } from "@/components/admin/ui";
import { cancelLabelAction, generateLabelAction, refreshLabelAction, saveOrderNote, updateOrderStatus } from "@/modules/admin/order-actions";
import { requireAdmin } from "@/lib/auth";
import { LABEL_STATUSES } from "@/modules/shipping/labels";

type Props = { params: Promise<{ id: string }> };
export const metadata = { title: "Pedido" };

export default async function OrderDetail({ params }: Props) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id: (await params).id }, include: { items: true, payments: { orderBy: { createdAt: "desc" } } } });
  if (!order) notFound();
  const a = order.address as { street: string; number: string; complement?: string; district: string; city: string; state: string; zip: string };
  const q = order.shippingQuote as { name?: string; company?: string; days?: number };
  const nexts = NEXT_STATUS[order.status];

  return (
    <>
      <PageHeader title={`Pedido #${order.number}`} subtitle={`Criado em ${dateTime(order.createdAt)}`}>
        <StatusBadge status={order.status} /><Link href="/admin/pedidos" className={btnGhost}>Voltar</Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Cliente">
          <p>{order.customerName}</p>
          <p className="text-sm">{order.customerEmail} · {order.customerPhone}</p>
          {order.customerCpf && <p className="text-sm text-adm-muted">CPF {order.customerCpf}</p>}
        </Card>
        <Card title="Entrega">
          <p className="text-sm">{a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ""}<br />{a.district} · {a.city}/{a.state} · CEP {a.zip}</p>
          <p className="mt-2 text-sm text-adm-muted">{q.company} {q.name}{q.days ? ` · até ${q.days} dias úteis` : ""} · {formatBRL(order.shippingCents)}</p>
          {order.trackingCode && <p className="mt-2 text-sm">Rastreamento: <strong>{order.trackingCode}</strong></p>}
          <div className="mt-4 border-t border-adm-line/10 pt-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-adm-muted">Etiqueta SuperFrete</p>
            {order.labelId ? (
              <>
                <p className="text-sm">Situação: <strong>{order.labelStatus === "released" ? "paga, pronta para postar" : order.labelStatus === "pending" ? "criada, aguardando pagamento" : order.labelStatus ?? "—"}</strong></p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {order.labelStatus === "pending" && <ActionForm action={generateLabelAction} submit="Pagar etiqueta"><input type="hidden" name="orderId" value={order.id} /></ActionForm>}
                  {order.labelStatus !== "pending" && <a href={`/api/admin/orders/${order.id}/label`} target="_blank" rel="noopener" className={btnGhost}>Imprimir etiqueta</a>}
                  <ActionForm action={refreshLabelAction} submit="Atualizar rastreio" variant="ghost"><input type="hidden" name="orderId" value={order.id} /></ActionForm>
                  {order.status !== "SHIPPED" && order.status !== "DELIVERED" && <ActionForm action={cancelLabelAction} submit="Cancelar etiqueta" variant="danger" confirm="Cancelar a etiqueta? Só funciona antes de postar; o valor volta para a carteira SuperFrete."><input type="hidden" name="orderId" value={order.id} /></ActionForm>}
                </div>
              </>
            ) : (LABEL_STATUSES as readonly string[]).includes(order.status) ? (
              <>
                <ActionForm action={generateLabelAction} submit="Gerar etiqueta" confirm="Gerar e pagar a etiqueta com o saldo da carteira SuperFrete?"><input type="hidden" name="orderId" value={order.id} /></ActionForm>
                <p className={`${hint} mt-2`}>Usa a transportadora que a cliente escolheu e paga com o saldo da sua carteira SuperFrete. O rastreio é salvo sozinho; o e-mail para a cliente sai quando você marcar “Enviado”.</p>
              </>
            ) : <p className={hint}>Disponível depois que o pedido for pago.</p>}
          </div>
        </Card>
      </div>

      <Card title="Itens (preços do momento da compra)">
        <Table>
          <thead><tr><th className={th}>Produto</th><th className={th}>SKU</th><th className={th}>Qtd.</th><th className={th}>Preço un.</th><th className={th}>Tipo</th><th className={th}>Subtotal</th></tr></thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id}><td className={td}>{i.productName}<span className="block text-xs text-adm-muted">{i.color} · {i.size}</span></td><td className={`${td} font-mono text-xs`}>{i.sku}</td><td className={td}>{i.quantity}</td><td className={td}>{formatBRL(i.unitPriceCents)}</td><td className={td}>{i.pricingMode === "WHOLESALE" ? "Atacado" : "Varejo"}</td><td className={td}>{formatBRL(i.unitPriceCents * i.quantity)}</td></tr>
            ))}
          </tbody>
        </Table>
        <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(order.subtotalCents)}</dd></div>
          {order.discountCents > 0 && <div className="flex justify-between"><dt>Cupom{order.couponCode ? ` ${order.couponCode}` : ""}</dt><dd>− {formatBRL(order.discountCents)}</dd></div>}
          <div className="flex justify-between"><dt>Frete</dt><dd>{formatBRL(order.shippingCents)}</dd></div>
          <div className="flex justify-between border-t border-adm-line/10 pt-1 text-base font-semibold"><dt>Total</dt><dd>{formatBRL(order.totalCents)}</dd></div>
        </dl>
      </Card>

      <Card title="Pagamento">
        {order.payments.length === 0 ? <p className="text-sm text-adm-muted">Sem registros.</p> : (
          <ul className="space-y-1 text-sm">{order.payments.map((p) => <li key={p.id}>{p.provider === "pagbank" ? "PagBank" : p.provider} · {p.status}{p.method ? ` · ${p.method}` : ""} · {formatBRL(p.amountCents)}{p.externalId ? ` · id ${p.externalId}` : ""} <span className="text-xs text-adm-muted">({dateTime(p.updatedAt)})</span></li>)}</ul>
        )}
        {order.paidAt && <p className="mt-2 text-sm text-emerald-600">Pago em {dateTime(order.paidAt)} (confirmado por webhook).</p>}
      </Card>

      <Card title="Atualizar pedido">
        {nexts.length === 0 ? <p className="text-sm text-adm-muted">Este pedido está finalizado; não há próximos status.</p> : (
          <ActionForm action={updateOrderStatus} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" submit="Atualizar" confirm="Confirmar a mudança de status?">
            <input type="hidden" name="orderId" value={order.id} />
            <label className={labelCls}>Novo status<select name="status" required className={input}>{nexts.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></label>
            <label className={labelCls}>Código de rastreamento<input name="trackingCode" defaultValue={order.trackingCode ?? ""} className={input} placeholder="Obrigatório ao marcar como Enviado" /></label>
          </ActionForm>
        )}
        <p className={hint}>Ao marcar como “Enviado”, o cliente recebe um e-mail com o código (se o e-mail estiver configurado). Reembolsos são feitos no painel do PagBank; aqui você só registra o status.</p>
      </Card>

      <Card title="Anotação interna">
        <ActionForm action={saveOrderNote} className="space-y-3" submit="Salvar anotação"><input type="hidden" name="orderId" value={order.id} /><textarea name="note" rows={3} defaultValue={order.adminNote ?? ""} className={input} aria-label="Anotação" /></ActionForm>
      </Card>
    </>
  );
}
