import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL } from "@/lib/order-status";
import { formatBRL } from "@/lib/utils";
import { PageHeader, StatusBadge, Table, btnGhost, dateTime, input, td, th } from "@/components/admin/ui";

export const metadata = { title: "Pedidos" };
type Props = { searchParams: Promise<{ status?: string; q?: string }> };

export default async function Orders({ searchParams }: Props) {
  const { status, q } = await searchParams;
  const valid = status && status in STATUS_LABEL ? (status as OrderStatus) : undefined;
  const num = q && /^#?\d+$/.test(q.trim()) ? parseInt(q.replace("#", ""), 10) : undefined;
  const orders = await prisma.order.findMany({
    where: {
      ...(valid ? { status: valid } : {}),
      ...(q ? { OR: [...(num ? [{ number: num }] : []), { customerName: { contains: q, mode: "insensitive" as const } }, { customerEmail: { contains: q, mode: "insensitive" as const } }] } : {}),
    },
    orderBy: { createdAt: "desc" }, take: 100, include: { items: { select: { quantity: true } } },
  });
  return (
    <>
      <PageHeader title="Pedidos" subtitle="Os 100 mais recentes. Pedidos “aguardando pagamento” só viram pagos após a confirmação do PagBank." />
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Nº do pedido, nome ou e-mail" className={`${input} max-w-xs`} />
        <select name="status" defaultValue={valid ?? ""} className={`${input} max-w-[220px]`}>
          <option value="">Todos os status</option>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <button className={btnGhost}>Filtrar</button>
      </form>
      <div className="overflow-hidden rounded-2xl bg-adm-surface shadow-adm">
        <Table>
          <thead><tr><th className={th}>Pedido</th><th className={th}>Data</th><th className={th}>Cliente</th><th className={th}>Itens</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-adm-surface2">
                <td className={td}><Link href={`/admin/pedidos/${o.id}`} className="font-semibold underline">#{o.number}</Link></td>
                <td className={td}>{dateTime(o.createdAt)}</td>
                <td className={td}>{o.customerName}<span className="block text-xs text-adm-muted">{o.customerEmail}</span></td>
                <td className={td}>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className={td}>{formatBRL(o.totalCents)}</td>
                <td className={td}><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-adm-muted">Nenhum pedido encontrado.</td></tr>}
          </tbody>
        </Table>
      </div>
    </>
  );
}
