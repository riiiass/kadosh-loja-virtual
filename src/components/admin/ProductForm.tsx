import { ActionForm } from "./ActionForm";
import { hint, input, labelCls } from "./ui";
import { saveProduct } from "@/modules/admin/product-actions";
import { centsToInput } from "@/lib/money";

type P = {
  id: string; name: string; slug: string; description: string; categoryId: string; retailPriceCents: number; wholesalePriceCents: number;
  wholesaleMinQty: number; published: boolean; fabricCare: string | null; sizeGuide: string | null;
  weightGrams: number; lengthCm: number; widthCm: number; heightCm: number;
};

export function ProductForm({ product, categories }: { product?: P; categories: { id: string; name: string }[] }) {
  return (
    <ActionForm action={saveProduct} className="space-y-4" submit={product ? "Salvar alterações" : "Criar produto"}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <label className={labelCls}>Nome<input name="name" required defaultValue={product?.name} className={input} placeholder="Ex.: Camiseta Kadosh Minimal" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>Categoria
          <select name="categoryId" required defaultValue={product?.categoryId ?? ""} className={input}>
            <option value="" disabled>Escolha…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className={labelCls}>Endereço (slug)<input name="slug" defaultValue={product?.slug} className={input} placeholder="gerado a partir do nome" /><span className={hint}>Parte do link do produto. Em branco, é gerado do nome.</span></label>
      </div>
      <label className={labelCls}>Descrição<textarea name="description" required rows={4} defaultValue={product?.description} className={input} /></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className={labelCls}>Preço de varejo (R$)<input name="retail" required inputMode="decimal" defaultValue={product ? centsToInput(product.retailPriceCents) : ""} className={input} placeholder="59,90" /></label>
        <label className={labelCls}>Preço de atacado (R$)<input name="wholesale" required inputMode="decimal" defaultValue={product ? centsToInput(product.wholesalePriceCents) : ""} className={input} placeholder="39,90" /></label>
        <label className={labelCls}>Mínimo p/ atacado (un.)<input name="wholesaleMinQty" type="number" min={2} required defaultValue={product?.wholesaleMinQty ?? 10} className={input} /></label>
      </div>
      <label className={labelCls}>Tecido e cuidados<textarea name="fabricCare" rows={3} defaultValue={product?.fabricCare ?? ""} className={input} /><span className={hint}>Aparece na aba “Tecido e cuidados” da página do produto.</span></label>
      <label className={labelCls}>Tabela de medidas<textarea name="sizeGuide" rows={3} defaultValue={product?.sizeGuide ?? ""} className={input} /><span className={hint}>Aparece na aba “Tabela de medidas”.</span></label>
      <fieldset className="border border-adm-line/10 p-4">
        <legend className="px-1 text-sm font-medium">Embalagem (usada no cálculo do frete)</legend>
        <div className="grid gap-4 sm:grid-cols-4">
          <label className={labelCls}>Peso (g)<input name="weightGrams" type="number" min={1} required defaultValue={product?.weightGrams ?? 250} className={input} /></label>
          <label className={labelCls}>Comprimento (cm)<input name="lengthCm" type="number" min={1} required defaultValue={product?.lengthCm ?? 30} className={input} /></label>
          <label className={labelCls}>Largura (cm)<input name="widthCm" type="number" min={1} required defaultValue={product?.widthCm ?? 25} className={input} /></label>
          <label className={labelCls}>Altura (cm)<input name="heightCm" type="number" min={1} required defaultValue={product?.heightCm ?? 4} className={input} /></label>
        </div>
        <p className={hint}>Pese e meça a peça já embalada. Os valores padrão são provisórios.</p>
      </fieldset>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={product?.published} /> Publicado na loja (visível aos clientes)</label>
    </ActionForm>
  );
}
