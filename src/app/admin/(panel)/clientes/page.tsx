import { prisma } from "@/lib/prisma";
import { SOLD_STATUSES } from "@/lib/order-status";
import { formatBRL } from "@/lib/utils";
import { Card, PageHeader, Table, dateTime, td, th } from "@/components/admin/ui";

export const metadata = { title: "Clientes" };

export default async function Customers() {
  const [groups, latest] = await Promise.all([
    prisma.order.groupBy({ by: ["customerEmail"], where: { status: { in: SOLD_STATUSES } }, _count: { _all: true }, _sum: { totalCents: true }, _max: { createdAt: true }, orderBy: { _sum: { totalCents: "desc" } }, take: 200 }),
    prisma.order.findMany({ distinct: ["customerEmail"], orderBy: { createdAt: "desc" }, select: { customerEmail: true, customerName: true, customerPhone: true }, take: 1000 }),
  ]);
  const info = new Map(latest.map((c) => [c.customerEmail, c]));
  return (
    <>
      <PageHeader title="Clientes" subtitle="Quem já comprou (pedidos pagos), do que mais gastou para o que menos gastou." />
      <Card>
        <Table>
          <thead><tr><th className={th}>Cliente</th><th className={th}>Contato</th><th className={th}>Pedidos</th><th className={th}>Total gasto</th><th className={th}>Última compra</th></tr></thead>
          <tbody>
            {groups.map((g) => { const c = info.get(g.customerEmail); return (
              <tr key={g.customerEmail}><td className={td}>{c?.customerName}</td><td className={td}>{g.customerEmail}<span className="block text-xs text-adm-muted">{c?.customerPhone}</span></td><td className={td}>{g._count._all}</td><td className={td}>{formatBRL(g._sum.totalCents ?? 0)}</td><td className={td}>{g._max.createdAt && dateTime(g._max.createdAt)}</td></tr>
            ); })}
            {groups.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-adm-muted">Ainda não há compras pagas.</td></tr>}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
