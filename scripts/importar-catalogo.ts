/**
 * Importa as camisetas de catalogo/catalogo.json (fotos em catalogo/fotos).
 *
 *   npm run catalogo:importar              # usa o banco do .env (DATABASE_URL)
 *   CATALOGO_ARQUIVO=outro.json npm run catalogo:importar
 *
 * - Não duplica: produto com o mesmo slug já existente é pulado (nada é apagado nem alterado).
 * - Não inventa dados: se categoria ou tamanhos estiverem "PENDENTE"/vazios no JSON, para e avisa.
 * - Fotos vão pelo mesmo caminho dos uploads do painel (src/lib/storage.ts) e guardam a cor de cada foto.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/lib/prisma";
import { saveMedia } from "../src/lib/storage";
import { slugify } from "../src/lib/slug";

type Foto = { arquivo: string; cor: string };
type Produto = { pagina?: number; slug: string; nome: string; descricao: string; fotos: Foto[]; categoria?: string; cores?: string[] };
type Catalogo = {
  padrao: { precoVarejoCentavos: number; precoAtacadoCentavos: number; minimoAtacado: number; categoria: string; categoriaNome?: string; tamanhos: string[]; estoqueInicial: number; publicar: boolean; cores?: string[] };
  produtos: Produto[];
};

const ROOT = path.resolve(__dirname, "..");
const ARQ = path.resolve(ROOT, process.env.CATALOGO_ARQUIVO ?? "catalogo/catalogo.json");
const FOTOS = path.join(ROOT, "catalogo/fotos");

function falhar(msg: string): never {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

async function main() {
  const cat = JSON.parse(await readFile(ARQ, "utf8")) as Catalogo;
  const p = cat.padrao;
  if (!Number.isInteger(p.precoVarejoCentavos) || !Number.isInteger(p.precoAtacadoCentavos) || p.precoAtacadoCentavos >= p.precoVarejoCentavos)
    falhar("Preços inválidos no catalogo.json (centavos, atacado menor que varejo).");
  if (!p.tamanhos?.length) falhar('Defina "tamanhos" em catalogo/catalogo.json (ex.: ["P","M","G","GG"]).');
  if (!Number.isInteger(p.estoqueInicial) || p.estoqueInicial < 0) falhar('"estoqueInicial" precisa ser um número inteiro (0 ou mais).');

  // cria a categoria padrão se ela ainda não existir (ex.: "Unissex")
  if (p.categoriaNome && !(await prisma.category.findUnique({ where: { slug: p.categoria } }))) {
    await prisma.category.create({ data: { name: p.categoriaNome, slug: p.categoria } });
    console.log(`+ categoria criada: ${p.categoriaNome}`);
  }
  const categorias = new Map((await prisma.category.findMany()).map((c) => [c.slug, c.id]));
  const sizes = p.tamanhos.map((s) => s.trim().toUpperCase());
  let criados = 0, pulados = 0, fotos = 0;

  for (const item of cat.produtos) {
    const catSlug = item.categoria ?? p.categoria;
    const categoryId = categorias.get(catSlug);
    if (!categoryId) falhar(`Categoria "${catSlug}" não existe no banco (produto ${item.nome}). Use: ${[...categorias.keys()].join(", ")}.`);

    if (await prisma.product.findUnique({ where: { slug: item.slug }, select: { id: true } })) {
      console.log(`- já existe, pulado: ${item.nome}`);
      pulados++;
      continue;
    }

    const cores = item.cores ?? p.cores ?? [...new Set(item.fotos.map((f) => f.cor))];
    const prefix = slugify(item.slug.replace(/^camiseta-/, "")).split("-").filter(Boolean).map((w) => w[0]).join("").slice(0, 6).toUpperCase() || "CAM";

    const product = await prisma.product.create({
      data: {
        name: item.nome, slug: item.slug, description: item.descricao, categoryId,
        retailPriceCents: p.precoVarejoCentavos, wholesalePriceCents: p.precoAtacadoCentavos, wholesaleMinQty: p.minimoAtacado,
        published: false, // só publica no fim, com fotos e variações prontas
      },
    });

    for (const color of cores) {
      for (const size of sizes) {
        const base = `${prefix}-${slugify(color).replace(/-/g, "").slice(0, 3).toUpperCase()}-${size}`;
        let sku = base, n = 2;
        while (await prisma.productVariant.findUnique({ where: { sku } })) sku = `${base}-${n++}`;
        const v = await prisma.productVariant.create({ data: { productId: product.id, color, size, sku, stock: p.estoqueInicial } });
        if (p.estoqueInicial > 0) await prisma.stockMovement.create({ data: { variantId: v.id, type: "IN", quantity: p.estoqueInicial, reason: "Estoque inicial (importação do catálogo)" } });
      }
    }

    for (const [i, f] of item.fotos.entries()) {
      const bytes = new Uint8Array(await readFile(path.join(FOTOS, f.arquivo)));
      const media = await saveMedia(bytes, "image/webp");
      await prisma.productImage.create({ data: { productId: product.id, mediaId: media.id, url: `/api/media/${media.id}`, position: i, color: f.cor } });
      fotos++;
    }

    if (p.publicar) await prisma.product.update({ where: { id: product.id }, data: { published: true } });
    console.log(`✓ ${item.nome} — ${cores.length} cores × ${sizes.length} tamanhos, ${item.fotos.length} fotos${p.publicar ? ", publicado" : ", rascunho"}`);
    criados++;
  }

  console.log(`\nPronto: ${criados} produto(s) criado(s), ${pulados} já existiam, ${fotos} foto(s) enviadas.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
