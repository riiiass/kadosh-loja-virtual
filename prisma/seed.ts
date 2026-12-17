/**
 * Seed. Cria as categorias base e (se ADMIN_EMAIL/ADMIN_PASSWORD estiverem no .env) o usuário administrador.
 * O produto de demonstração só é criado com SEED_DEMO=1.
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const masc = await prisma.category.upsert({ where: { slug: "masculino" }, update: {}, create: { name: "Masculino", slug: "masculino" } });
  await prisma.category.upsert({ where: { slug: "feminino" }, update: {}, create: { name: "Feminino", slug: "feminino" } });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD precisa ter ao menos 10 caracteres.");
    const passwordHash = await hashPassword(password);
    await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: "ADMIN" },
      create: { email, name: "Administrador", passwordHash, role: "ADMIN" },
    });
    console.log(`Administrador pronto: ${email}`);
  } else {
    console.log("ADMIN_EMAIL/ADMIN_PASSWORD não definidos: nenhum administrador criado.");
  }

  if (process.env.SEED_DEMO === "1") {
    const product = await prisma.product.upsert({
      where: { slug: "camiseta-kadosh-minimal-demo" }, update: {},
      create: {
        name: "Camiseta Kadosh Minimal (DEMO)", slug: "camiseta-kadosh-minimal-demo",
        description: "Produto de demonstração para testar o catálogo. Substitua pelos produtos reais.",
        categoryId: masc.id, retailPriceCents: 5990, wholesalePriceCents: 3990, wholesaleMinQty: 10, published: true,
      },
    });
    for (const color of ["Preto", "Branco", "Bege"]) for (const size of ["P", "M", "G", "GG"]) {
      const sku = `KMIN-${color.slice(0, 3).toUpperCase()}-${size}`;
      await prisma.productVariant.upsert({ where: { sku }, update: {}, create: { productId: product.id, sku, color, size, stock: 20 } });
    }
  }
}
main().finally(() => prisma.$disconnect());
