import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await prisma.media.findUnique({ where: { id: (await params).id } });
  if (!media) return new Response("Não encontrado", { status: 404 });
  // arquivos privados (atestados) só para a administração; responde 404 para não revelar que existem
  if (media.private && !(await getAdmin())) return new Response("Não encontrado", { status: 404 });
  return new Response(media.data as unknown as BodyInit, {
    headers: {
      "Content-Type": media.mime,
      "Cache-Control": media.private ? "private, no-store" : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(media.private ? { "Content-Disposition": "inline", "X-Robots-Tag": "noindex" } : {}),
    },
  });
}
