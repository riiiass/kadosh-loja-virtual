"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { done, fail, type ActionState } from "@/lib/action-state";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const refresh = () => revalidatePath("/admin", "layout");

export async function createCategory(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(f, "name");
  const slug = slugify(name);
  if (name.length < 2 || !slug) return fail("Informe o nome da categoria.");
  if (await prisma.category.findUnique({ where: { slug } })) return fail("Já existe uma categoria com esse nome.");
  await prisma.category.create({ data: { name, slug } });
  refresh();
  return done("Categoria criada.");
}

export async function renameCategory(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(f, "name");
  if (name.length < 2) return fail("Nome muito curto.");
  await prisma.category.update({ where: { id: str(f, "id") }, data: { name } });
  refresh();
  return done("Nome atualizado (o endereço /categoria não muda).");
}

export async function deleteCategory(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(f, "id");
  if ((await prisma.product.count({ where: { categoryId: id } })) > 0) return fail("Há produtos nesta categoria.");
  await prisma.category.delete({ where: { id } });
  refresh();
  return done("Categoria excluída.");
}
