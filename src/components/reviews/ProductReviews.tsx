import Image from "next/image";
import { Stars } from "./Stars";
import { fmtDate } from "@/lib/time";

type Review = { id: string; authorName: string; rating: number; text: string; mediaId: string | null; createdAt: Date };

/** Avaliações aprovadas na página do produto. Sem avaliação, convida quem já comprou. */
export function ProductReviews({ reviews, average, count }: { reviews: Review[]; average: number; count: number }) {
  return (
    <section id="avaliacoes" className="mt-20 scroll-mt-28" aria-labelledby="avaliacoes-titulo">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="avaliacoes-titulo" className="section-title">Avaliações</h2>
        {count > 0 && <p className="flex items-center gap-3 text-sm"><Stars value={average} size={18} /> <strong className="text-lg">{average.toLocaleString("pt-BR")}</strong> de 5 · {count} {count === 1 ? "avaliação" : "avaliações"}</p>}
      </div>
      {count === 0 ? (
        <p className="bg-white p-6 text-sm text-ink/70">Esta peça ainda não tem avaliações. Comprou? Depois da entrega, avalie em <a href="/conta" className="underline">Minha conta</a>.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <Stars value={r.rating} />
                <span className="text-xs text-bronze">{fmtDate(r.createdAt)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{r.text}</p>
              {r.mediaId && (
                <a href={`/api/media/${r.mediaId}`} target="_blank" rel="noopener" className="relative mt-4 block h-28 w-28 overflow-hidden bg-bone">
                  <Image src={`/api/media/${r.mediaId}`} alt={`Foto enviada por ${r.authorName}`} fill sizes="112px" className="object-cover" />
                </a>
              )}
              <p className="mt-4 text-xs font-semibold">{r.authorName} <span className="font-normal text-bronze">· compra verificada</span></p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
