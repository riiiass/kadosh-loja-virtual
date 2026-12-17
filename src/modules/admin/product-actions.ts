"use server";
import { deleteMedia } from "@/lib/storage";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { parseBRL } from "@/lib/money";
import { slugify } from "@/lib/slug";
import { done, fail, type ActionState } from "@/lib/action-state";

const refresh = () => revalidatePath("/admin", "layout");
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  description: z.string().min(1, "Informe a descrição."),
  categoryId: z.string().min(1, "Escolha a categoria."),
  wholesaleMinQty: z.coerce.number().int().min(2, "A quantidade mínima de atacado deve ser 2 ou mais.").max(10000),
  weightGrams: z.coerce.number().int().min(1).max(30000),
  lengthCm: z.coerce.number().int().min(1).max(200),
  widthCm: z.coerce.number().int().min(1).max(200),
  heightCm: z.coerce.number().int().min(1).max(200),
});

export async function saveProduct(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const retail = parseBRL(str(f, "retail"));
  const wholesale = parseBRL(str(f, "wholesale"));
  if (retail === null || retail === 0) return fail("Informe um preço de varejo válido (ex.: 59,90).");
  if (wholesale === null || wholesale === 0) return fail("Informe um preço de atacado válido (ex.: 39,90).");
  if (wholesale > retail) return fail("O preço de atacado não pode ser maior que o de varejo.");

  const p = productSchema.safeParse(Object.fromEntries([...f.entries()].map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])));
  if (!p.success) return fail(p.error.issues[0].message);

  const id = str(f, "id");
  const slug = slugify(str(f, "slug") || p.data.name);
  if (!slug) return fail("Endereço (slug) inválido.");

  const data = {
    ...p.data, slug, retailPriceCents: retail, wholesalePriceCents: wholesale,
    published: f.get("published") === "on",
    fabricCare: str(f, "fabricCare") || null,
    sizeGuide: str(f, "sizeGuide") || null,
  };

  let productId = id;
  try {
    if (id) await prisma.product.update({ where: { id }, data });
    else productId = (await prisma.product.create({ data })).id;
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return fail("Já existe um produto com esse endereço (slug). Mude o nome ou o slug.");
    console.error("[saveProduct]", e);
    return fail("Não foi possível salvar o produto.");
  }
  refresh();
  if (!id) redirect(`/admin/produtos/${productId}`);
  return done("Produto salvo.");
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const list = (s: string) => [...new Set(s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean))];

export async function addVariants(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const productId = str(f, "productId");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return fail("Produto não encontrado.");
  const colors = list(str(f, "colors")).map(cap);
  const sizes = list(str(f, "sizes")).map((s) => s.toUpperCase());
  const stock = Math.max(0, parseInt(str(f, "stock") || "0", 10) || 0);
  if (colors.length === 0 || sizes.length === 0) return fail("Informe ao menos uma cor e um tamanho.");

  const prefix = slugify(product.name).replace(/-/g, "").slice(0, 4).toUpperCase() || "PROD";
  let created = 0;
  for (const color of colors) {
    for (const size of sizes) {
      if (await prisma.productVariant.findUnique({ where: { productId_color_size: { productId, color, size } } })) continue;
      const base = `${prefix}-${slugify(color).replace(/-/g, "").slice(0, 3).toUpperCase()}-${size}`;
      let sku = base, n = 2;
      while (await prisma.productVariant.findUnique({ where: { sku } })) sku = `${base}-${n++}`;
      const v = await prisma.productVariant.create({ data: { productId, color, size, sku, stock } });
      if (stock > 0) await prisma.stockMovement.create({ data: { variantId: v.id, type: "IN", quantity: stock, reason: "Estoque inicial" } });
      created++;
    }
  }
  refresh();
  return created ? done(`${created} variação(ões) criada(s).`) : fail("Essas combinações já existem.");
}

export async function adjustVariant(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const v = await prisma.productVariant.findUnique({ where: { id: str(f, "variantId") } });
  if (!v) return fail("Variação não encontrada.");
  const stock = parseInt(str(f, "stock"), 10);
  if (!Number.isInteger(stock) || stock < 0) return fail("Estoque inválido.");
  if (stock < v.reserved) return fail(`Há ${v.reserved} unidade(s) reservadas em pedidos aguardando pagamento.`);
  const diff = stock - v.stock;
  await prisma.$transaction([
    prisma.productVariant.update({ where: { id: v.id }, data: { stock, active: f.get("active") === "on" } }),
    ...(diff !== 0 ? [prisma.stockMovement.create({ data: { variantId: v.id, type: diff > 0 ? "IN" : "ADJUSTMENT", quantity: diff, reason: str(f, "reason") || "Ajuste manual" } })] : []),
  ]);
  refresh();
  return done("Salvo.");
}

export async function removeImage(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const img = await prisma.productImage.findUnique({ where: { id: str(f, "imageId") } });
  if (!img) return fail("Imagem não encontrada.");
  await prisma.productImage.delete({ where: { id: img.id } });
  await deleteMedia([img.mediaId]);
  refresh();
  return done("Foto removida.");
}

/** Diz de qual cor é a foto (a página do produto mostra a foto da cor escolhida). Vazio = todas as cores. */
export async function setImageColor(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const img = await prisma.productImage.findUnique({ where: { id: str(f, "imageId") } });
  if (!img) return fail("Imagem não encontrada.");
  const color = str(f, "color");
  if (color) {
    const exists = await prisma.productVariant.findFirst({ where: { productId: img.productId, color } });
    if (!exists) return fail("Essa cor não existe nas variações do produto.");
  }
  await prisma.productImage.update({ where: { id: img.id }, data: { color: color || null } });
  refresh();
  return done("Cor da foto salva.");
}

export async function makeCover(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const img = await prisma.productImage.findUnique({ where: { id: str(f, "imageId") } });
  if (!img) return fail("Imagem não encontrada.");
  const all = await prisma.productImage.findMany({ where: { productId: img.productId }, orderBy: { position: "asc" } });
  const ordered = [img, ...all.filter((i) => i.id !== img.id)];
  await prisma.$transaction(ordered.map((i, idx) => prisma.productImage.update({ where: { id: i.id }, data: { position: idx } })));
  refresh();
  return done("Foto de capa definida.");
}

export async function toggleArchive(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id: str(f, "productId") } });
  if (!p) return fail("Produto não encontrado.");
  await prisma.product.update({ where: { id: p.id }, data: p.archived ? { archived: false } : { archived: true, published: false } });
  refresh();
  return done(p.archived ? "Produto restaurado (continua como rascunho)." : "Produto arquivado e removido da loja.");
}

export async function deleteProduct(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(f, "productId");
  if ((await prisma.orderItem.count({ where: { productId: id } })) > 0) return fail("Este produto já tem pedidos. Arquive em vez de excluir.");
  const images = await prisma.productImage.findMany({ where: { productId: id } });
  const variants = await prisma.productVariant.findMany({ where: { productId: id }, select: { id: true } });
  await prisma.$transaction([
    prisma.stockMovement.deleteMany({ where: { variantId: { in: variants.map((v) => v.id) } } }),
    prisma.product.delete({ where: { id } }),
  ]);
  await deleteMedia(images.map((i) => i.mediaId));
  refresh();
  redirect("/admin/produtos");
}
