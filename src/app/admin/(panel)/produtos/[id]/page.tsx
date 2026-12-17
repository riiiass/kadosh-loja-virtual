import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { colorHex, sortSizes } from "@/lib/colors";
import { ActionForm } from "@/components/admin/ActionForm";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import { Card, PageHeader, Table, btnGhost, hint, input, labelCls, td, th } from "@/components/admin/ui";
import { addVariants, adjustVariant, deleteProduct, toggleArchive } from "@/modules/admin/product-actions";

type Props = { params: Promise<{ id: string }> };
export const metadata = { title: "Editar produto" };

export default async function EditProduct({ params }: Props) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { position: "asc" } }, variants: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  const sizeOrder = sortSizes([...new Set(product.variants.map((v) => v.size))]);
  const variants = [...product.variants].sort((a, b) => a.color.localeCompare(b.color) || sizeOrder.indexOf(a.size) - sizeOrder.indexOf(b.size));

  return (
    <>
      <PageHeader title={product.name} subtitle={product.archived ? "Produto arquivado" : product.published ? "Publicado na loja" : "Rascunho (não aparece na loja)"}>
        {product.published && !product.archived && <Link href={`/produto/${product.slug}`} target="_blank" className={btnGhost}><ExternalLink size={14} /> Ver na loja</Link>}
        <Link href="/admin/produtos" className={btnGhost}>Voltar</Link>
      </PageHeader>

      <Card title="Dados do produto"><ProductForm product={product} categories={categories} /></Card>
      <Card title="Fotos"><ImageManager productId={product.id} images={product.images.map((i) => ({ id: i.id, url: i.url, color: i.color }))} colors={[...new Set(product.variants.map((v) => v.color))]} /></Card>

      <Card title="Variações (cor × tamanho) e estoque">
        <Table>
          <thead><tr><th className={th}>Cor</th><th className={th}>Tam.</th><th className={th}>SKU</th><th className={th}>Reservado</th><th className={th}>Estoque, ativa e salvar</th></tr></thead>
          <tbody>
            {variants.map((v) => (
              <tr key={v.id}>
                <td className={td}><span className="mr-2 inline-block h-3 w-3 rounded-full border border-adm-line/20 align-middle" style={{ background: colorHex(v.color) }} />{v.color}</td>
                <td className={td}>{v.size}</td>
                <td className={`${td} font-mono text-xs`}>{v.sku}</td>
                <td className={td}>{v.reserved}</td>
                <td className={td}>
                  <ActionForm action={adjustVariant} className="flex flex-wrap items-center gap-2" submit="Salvar" variant="ghost">
                    <input type="hidden" name="variantId" value={v.id} />
                    <input name="stock" type="number" min={0} defaultValue={v.stock} aria-label="Estoque" className={`${input} w-20`} />
                    <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="active" defaultChecked={v.active} /> ativa</label>
                  </ActionForm>
                </td>
              </tr>
            ))}
            {variants.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-adm-muted">Sem variações. Adicione abaixo: sem elas o produto não pode ser comprado.</td></tr>}
          </tbody>
        </Table>

        <ActionForm action={addVariants} className="mt-6 space-y-3 border-t border-adm-line/10 pt-5" submit="Criar variações">
          <h3 className="font-medium">Adicionar variações</h3>
          <input type="hidden" name="productId" value={product.id} />
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={labelCls}>Cores (separe por vírgula)<input name="colors" className={input} placeholder="Preto, Branco, Bege" /></label>
            <label className={labelCls}>Tamanhos (separe por vírgula)<input name="sizes" className={input} placeholder="P, M, G, GG" /></label>
            <label className={labelCls}>Estoque inicial de cada<input name="stock" type="number" min={0} defaultValue={0} className={input} /></label>
          </div>
          <p className={hint}>Cria todas as combinações (ex.: 3 cores × 4 tamanhos = 12 variações), cada uma com SKU próprio. As que já existem são ignoradas.</p>
        </ActionForm>
      </Card>

      <Card title="Arquivar ou excluir">
        <div className="flex flex-wrap items-start gap-6">
          <ActionForm action={toggleArchive} submit={product.archived ? "Restaurar produto" : "Arquivar produto"} variant="ghost" confirm={product.archived ? undefined : "Arquivar remove o produto da loja. Continuar?"}>
            <input type="hidden" name="productId" value={product.id} />
            <p className={`${hint} mb-2 max-w-xs`}>Tira da loja, mas guarda o histórico de pedidos.</p>
          </ActionForm>
          <ActionForm action={deleteProduct} submit="Excluir definitivamente" variant="danger" confirm="Excluir este produto e suas variações e fotos? Isso não pode ser desfeito.">
            <input type="hidden" name="productId" value={product.id} />
            <p className={`${hint} mb-2 max-w-xs`}>Só é possível se o produto nunca foi vendido.</p>
          </ActionForm>
        </div>
      </Card>
    </>
  );
}
