import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, dateTime } from "@/components/admin/ui";
import { moderateReview } from "@/modules/reviews/actions";

export const metadata = { title: "Avaliações" };
const LABEL = { PENDING: "Aguardando aprovação", APPROVED: "Publicada", REJECTED: "Recusada" } as const;
type Props = { searchParams: Promise<{ filtro?: string }> };

export default async function Reviews({ searchParams }: Props) {
  await requireAdmin();
  const { filtro } = await searchParams;
  const status = filtro === "publicadas" ? "APPROVED" : filtro === "recusadas" ? "REJECTED" : "PENDING";
  const [reviews, counts] = await Promise.all([
    prisma.review.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } }, user: { select: { email: true } } } }),
    prisma.review.groupBy({ by: ["status"], _count: true }),
  ]);
  const n = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const tabs = [["", "Aguardando", "PENDING"], ["publicadas", "Publicadas", "APPROVED"], ["recusadas", "Recusadas", "REJECTED"]] as const;

  return (
    <>
      <PageHeader title="Avaliações" subtitle="Só clientes com pedido entregue podem avaliar. Nada aparece na loja antes da sua aprovação." />
      <nav className="mb-6 flex gap-2 text-sm" aria-label="Filtro">
        {tabs.map(([q, label, st]) => (
          <Link key={st} href={q ? `/admin/avaliacoes?filtro=${q}` : "/admin/avaliacoes"} aria-current={status === st ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 ${status === st ? "border-gold bg-gold font-semibold text-ink" : "border-adm-line/15"}`}>{label} ({n(st)})</Link>
        ))}
      </nav>
      <div className="space-y-4">
        {reviews.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm"><span className="text-gold" aria-label={`${r.rating} de 5`}>{"★".repeat(r.rating)}<span className="text-adm-muted">{"★".repeat(5 - r.rating)}</span></span> · <Link href={`/produto/${r.product.slug}`} target="_blank" className="underline">{r.product.name}</Link></p>
                <p className="mt-2 whitespace-pre-line text-sm">{r.text}</p>
                <p className="mt-2 text-xs text-adm-muted">{r.authorName} ({r.user.email}) · {dateTime(r.createdAt)} · {LABEL[r.status]}</p>
              </div>
              {r.mediaId && (
                <a href={`/api/media/${r.mediaId}`} target="_blank" rel="noopener" className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/media/${r.mediaId}`} alt="Foto da cliente" className="h-24 w-24 rounded-lg object-cover" />
                </a>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {r.status !== "APPROVED" && <ActionForm action={moderateReview} submit="Publicar"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="approve" /></ActionForm>}
              {r.status !== "REJECTED" && <ActionForm action={moderateReview} submit="Recusar" variant="ghost"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="reject" /></ActionForm>}
              <ActionForm action={moderateReview} submit="Excluir" variant="danger" confirm="Excluir esta avaliação e a foto?"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="delete" /></ActionForm>
            </div>
          </Card>
        ))}
        {reviews.length === 0 && <Card><p className="text-center text-sm text-adm-muted">Nenhuma avaliação aqui.</p></Card>}
      </div>
    </>
  );
}
