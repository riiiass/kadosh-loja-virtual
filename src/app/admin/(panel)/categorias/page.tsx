import { prisma } from "@/lib/prisma";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, Table, input, td, th, labelCls, hint } from "@/components/admin/ui";
import { createCategory, deleteCategory, renameCategory } from "@/modules/admin/category-actions";

export const metadata = { title: "Categorias" };

export default async function Categories() {
  const cats = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Categorias" subtitle="Ex.: Masculino e Feminino. O endereço (slug) é usado nos links da loja." />
      <Card title="Nova categoria">
        <ActionForm action={createCategory} className="flex flex-wrap items-end gap-3" submit="Criar">
          <label className={labelCls}>Nome<input name="name" required className={input} placeholder="Masculino" /></label>
        </ActionForm>
        <p className={hint}>Para os menus “Masculino” e “Feminino” funcionarem, crie categorias chamadas exatamente assim (slugs: masculino e feminino).</p>
      </Card>
      <Card>
        <Table>
          <thead><tr><th className={th}>Nome</th><th className={th}>Slug</th><th className={th}>Produtos</th><th className={th}>Ações</th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td className={td}><ActionForm action={renameCategory} className="flex items-center gap-2" submit="Renomear" variant="ghost"><input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className={`${input} max-w-[200px]`} aria-label="Nome" /></ActionForm></td>
                <td className={`${td} font-mono text-xs`}>{c.slug}</td>
                <td className={td}>{c._count.products}</td>
                <td className={td}><ActionForm action={deleteCategory} submit="Excluir" variant="danger" confirm="Excluir esta categoria?"><input type="hidden" name="id" value={c.id} /></ActionForm></td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-adm-muted">Nenhuma categoria ainda.</td></tr>}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
