import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { readMedia } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await prisma.media.findUnique({ where: { id: (await params).id } });
  if (!media) return new Response("Não encontrado", { status: 404 });
  // arquivos privados (atestados) só para a administração; responde 404 para não revelar que existem
  if (media.private && !(await getAdmin())) return new Response("Não encontrado", { status: 404 });
  const body = await readMedia(media);
  if (!body) return new Response("Não encontrado", { status: 404 });
  const cache = media.private ? "private, no-store" : "public, max-age=31536000, immutable";
  return new Response(body as BodyInit, {
    headers: {
      "Content-Type": media.mime,
      "Cache-Control": cache,
      // fotos públicas ficam no cache da CDN do Netlify (o id nunca muda de conteúdo); privadas nunca
      ...(media.private ? {} : { "Netlify-CDN-Cache-Control": "public, max-age=31536000, immutable" }),
      "X-Content-Type-Options": "nosniff",
      ...(media.private ? { "Content-Disposition": "inline", "X-Robots-Tag": "noindex" } : {}),
    },
  });
}
