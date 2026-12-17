/**
 * Troca as fotos das camisetas já importadas pelas versões atuais de catalogo/fotos (ex.: fotos em melhor qualidade).
 *
 *   npm run catalogo:atualizar-fotos
 *
 * - Só mexe em produtos do catalogo.json (pelo slug) e só nas fotos que têm a mesma cor.
 * - Não muda preço, estoque, variações nem a ordem das fotos.
 * - Foto já igual (mesmo tamanho em bytes) é pulada: pode rodar de novo sem problema.
 * - A foto antiga só é apagada depois que a nova foi gravada e ligada ao produto.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/lib/prisma";
import { deleteMedia, saveMedia } from "../src/lib/storage";

type Catalogo = { produtos: { slug: string; nome: string; fotos: { arquivo: string; cor: string }[] }[] };

const ROOT = path.resolve(__dirname, "..");
const FOTOS = path.join(ROOT, "catalogo/fotos");

async function main() {
  const cat = JSON.parse(await readFile(path.join(ROOT, "catalogo/catalogo.json"), "utf8")) as Catalogo;
  let trocadas = 0, iguais = 0, semProduto = 0;

  for (const item of cat.produtos) {
    const product = await prisma.product.findUnique({
      where: { slug: item.slug },
      select: { id: true, images: { select: { id: true, color: true, mediaId: true } } },
    });
    if (!product) { console.log(`- não encontrado (importe antes): ${item.nome}`); semProduto++; continue; }

    for (const f of item.fotos) {
      const img = product.images.find((i) => i.color === f.cor);
      if (!img) { console.log(`  ! ${item.nome}: sem foto ${f.cor} no banco, pulado`); continue; }
      const bytes = new Uint8Array(await readFile(path.join(FOTOS, f.arquivo)));
      const old = img.mediaId ? await prisma.media.findUnique({ where: { id: img.mediaId }, select: { size: true } }) : null;
      if (old && old.size === bytes.length) { iguais++; continue; }

      const media = await saveMedia(bytes, "image/webp");
      await prisma.productImage.update({ where: { id: img.id }, data: { mediaId: media.id, url: `/api/media/${media.id}` } });
      await deleteMedia([img.mediaId]);
      trocadas++;
    }
    console.log(`✓ ${item.nome}`);
  }

  console.log(`\nPronto: ${trocadas} foto(s) trocada(s), ${iguais} já estavam atualizadas, ${semProduto} produto(s) não encontrados.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
