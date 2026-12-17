import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Novo produto" };

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageHeader title="Novo produto" subtitle="Primeiro os dados; depois você adiciona fotos e variações (cores e tamanhos)." />
      {categories.length === 0 ? (
        <Card><p className="text-sm">Antes de cadastrar produtos, crie ao menos uma categoria em <Link href="/admin/categorias" className="underline">Categorias</Link>.</p></Card>
      ) : <Card><ProductForm categories={categories} /></Card>}
    </>
  );
}
