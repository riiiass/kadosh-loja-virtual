import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { detectMime, MAX_UPLOAD as MAX } from "@/lib/media";

export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const productId = String(form?.get("productId") ?? "");
  if (!(file instanceof File) || !productId) return NextResponse.json({ error: "Envio inválido." }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Imagem acima de 3 MB." }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(bytes);
  if (!mime) return NextResponse.json({ error: "Use imagens JPG, PNG ou WebP." }, { status: 415 });
  if (!(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } }))) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });

  const media = await prisma.media.create({ data: { mime, size: bytes.length, data: Buffer.from(bytes) } });
  const last = await prisma.productImage.findFirst({ where: { productId }, orderBy: { position: "desc" } });
  const image = await prisma.productImage.create({ data: { productId, mediaId: media.id, url: `/api/media/${media.id}`, position: (last?.position ?? -1) + 1 } });
  return NextResponse.json({ id: image.id, url: image.url });
}
