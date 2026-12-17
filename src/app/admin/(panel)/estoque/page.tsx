import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings, lowStockThreshold } from "@/modules/settings/service";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, Table, btnGhost, dateTime, input, td, th } from "@/components/admin/ui";
import { adjustVariant } from "@/modules/admin/product-actions";

export const metadata = { title: "Estoque" };
type Props = { searchParams: Promise<{ q?: string; filtro?: string }> };
const TYPE: Record<string, string> = { IN: "Entrada", OUT: "Saída (venda)", ADJUSTMENT: "Ajuste", RESERVE: "Reserva", RELEASE: "Liberação" };

export default async function Stock({ searchParams }: Props) {
  const { q, filtro } = await searchParams;
  const threshold = lowStockThreshold(await getSettings());
  const [all, movements] = await Promise.all([
    prisma.productVariant.findMany({
      where: { product: { archived: false, ...(q ? { name: { contains: q, mode: "insensitive" } } : {}) } },
      include: { product: { select: { id: true, name: true } } },
      orderBy: [{ product: { name: "asc" } }, { color: "asc" }, { size: "asc" }],
    }),
    prisma.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 25, include: { variant: { select: { sku: true, color: true, size: true, product: { select: { name: true } } } } } }),
  ]);
  const rows = filtro === "baixo" ? all.filter((v) => v.stock - v.reserved <= threshold) : all;

  return (
    <>
      <PageHeader title="Estoque" subtitle={`Alerta de estoque baixo: até ${threshold} unidade(s) disponíveis (mude em Configurações).`} />
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar produto" className={`${input} max-w-xs`} />
        <select name="filtro" defaultValue={filtro ?? ""} className={`${input} max-w-[200px]`}><option value="">Todas</option><option value="baixo">Estoque baixo</option></select>
        <button className={btnGhost}>Filtrar</button>
      </form>
      <Card>
        <Table>
          <thead><tr><th className={th}>Produto</th><th className={th}>Variação</th><th className={th}>SKU</th><th className={th}>Reserv.</th><th className={th}>Disp.</th><th className={th}>Novo estoque</th></tr></thead>
          <tbody>
            {rows.map((v) => {
              const avail = v.stock - v.reserved;
              return (
                <tr key={v.id} className={avail <= threshold ? "bg-amber-500/10" : ""}>
                  <td className={td}><Link href={`/admin/produtos/${v.product.id}`} className="underline">{v.product.name}</Link></td>
                  <td className={td}>{v.color} · {v.size}{!v.active && <span className="ml-1 text-xs text-adm-muted">(inativa)</span>}</td>
                  <td className={`${td} font-mono text-xs`}>{v.sku}</td>
                  <td className={td}>{v.reserved}</td>
                  <td className={`${td} font-semibold`}>{avail}</td>
                  <td className={td}>
                    <ActionForm action={adjustVariant} className="flex flex-wrap items-center gap-2" submit="Salvar" variant="ghost">
                      <input type="hidden" name="variantId" value={v.id} />{v.active && <input type="hidden" name="active" value="on" />}
                      <input name="stock" type="number" min={0} defaultValue={v.stock} aria-label="Estoque" className={`${input} w-20`} />
                      <input name="reason" placeholder="Motivo (opcional)" aria-label="Motivo" className={`${input} w-40`} />
                    </ActionForm>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-adm-muted">Nenhuma variação encontrada.</td></tr>}
          </tbody>
        </Table>
      </Card>
      <Card title="Últimas movimentações">
        <Table>
          <thead><tr><th className={th}>Data</th><th className={th}>Produto</th><th className={th}>Tipo</th><th className={th}>Qtd.</th><th className={th}>Motivo</th></tr></thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id}><td className={td}>{dateTime(m.createdAt)}</td><td className={td}>{m.variant.product.name} ({m.variant.color} {m.variant.size})</td><td className={td}>{TYPE[m.type]}</td><td className={td}>{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</td><td className={td}>{m.reason}</td></tr>
            ))}
            {movements.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-adm-muted">Sem movimentações.</td></tr>}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
