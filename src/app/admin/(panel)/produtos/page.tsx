import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";
import { PageHeader, Table, btnPrimary, input, td, th, btnGhost } from "@/components/admin/ui";

export const metadata = { title: "Produtos" };
type Props = { searchParams: Promise<{ q?: string; status?: string }> };

export default async function ProductsPage({ searchParams }: Props) {
  const { q, status } = await searchParams;
  const products = await prisma.product.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(status === "arquivados" ? { archived: true } : status === "rascunhos" ? { archived: false, published: false } : { archived: false }),
    },
    orderBy: { createdAt: "desc" },
    include: { category: true, variants: true, images: { orderBy: { position: "asc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader title="Produtos" subtitle="Cadastre, edite e publique as peças da loja.">
        <Link href="/admin/produtos/novo" className={btnPrimary}><Plus size={14} /> Novo produto</Link>
      </PageHeader>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar por nome" className={`${input} max-w-xs`} />
        <select name="status" defaultValue={status ?? ""} className={`${input} max-w-[180px]`}>
          <option value="">Ativos</option><option value="rascunhos">Rascunhos</option><option value="arquivados">Arquivados</option>
        </select>
        <button className={btnGhost}>Filtrar</button>
      </form>
      <div className="overflow-hidden rounded-2xl bg-adm-surface shadow-adm">
        <Table>
          <thead><tr><th className={th}>Produto</th><th className={th}>Categoria</th><th className={th}>Varejo</th><th className={th}>Atacado</th><th className={th}>Estoque</th><th className={th}>Situação</th></tr></thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
              return (
                <tr key={p.id} className="hover:bg-adm-surface2">
                  <td className={td}><Link href={`/admin/produtos/${p.id}`} className="flex items-center gap-3 underline">
                    <span className="h-10 w-10 shrink-0 bg-adm-surface2">{p.images[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}</span>{p.name}</Link></td>
                  <td className={td}>{p.category.name}</td>
                  <td className={td}>{formatBRL(p.retailPriceCents)}</td>
                  <td className={td}>{formatBRL(p.wholesalePriceCents)} <span className="text-xs text-adm-muted">({p.wholesaleMinQty}+)</span></td>
                  <td className={td}>{stock} un. <span className="text-xs text-adm-muted">({p.variants.length} var.)</span></td>
                  <td className={td}>{p.archived ? "Arquivado" : p.published ? <span className="text-emerald-600">Publicado</span> : "Rascunho"}</td>
                </tr>
              );
            })}
            {products.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-adm-muted">Nenhum produto. Clique em “Novo produto” para começar.</td></tr>}
          </tbody>
        </Table>
      </div>
    </>
  );
}
