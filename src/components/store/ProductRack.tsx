"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatBRL } from "@/lib/utils";
import { OfficialShirt } from "@/components/ui/OfficialShirt";
import type { Badge } from "@/modules/products/badges";
import { cutoutFor } from "./cutouts";

export type RackItem = {
  slug: string; name: string; retailPriceCents: number; wholesalePriceCents: number; wholesaleMinQty: number;
  imageUrl: string | null; color: string; badges: Badge[];
};

const TAG: Record<Badge["kind"], string> = { new: "bg-ink text-gold", last: "bg-gold text-ink", soldout: "bg-bone text-ink/60 border border-ink/15" };

/** Gancho de metal que liga o cabide da foto ao varão. */
function Hook() {
  return (
    <svg viewBox="0 0 24 30" className="relative z-10 mx-auto -mb-1 h-7 w-6 text-[#8d8577]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M12 30V20c0-3 1.5-4 3.4-5.2C17.4 13.6 18.5 12 18.5 9.5 18.5 5.9 15.6 3 12 3S5.5 5.9 5.5 9.5" />
    </svg>
  );
}

/** Cabide desenhado (gancho + ombros), para peças sem recorte. */
function Hanger() {
  return (
    <svg viewBox="0 0 120 46" className="relative z-10 mx-auto -mb-3 w-28 text-bronze" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M60 24V16c0-4 2-5 4.5-6.5C67 8 68 6 68 4.5 68 2 66 .5 63.5.5S59 2 59 4.5" />
      <path d="M60 24 12 40c-3 1-3 4.5 0 4.5h96c3 0 3-3.5 0-4.5Z" />
    </svg>
  );
}

/**
 * Arara de roupas: as peças mais recentes penduradas num varão, com selos reais (Novo, Últimas unidades, Esgotado).
 * Camisetas do catálogo aparecem recortadas (sem fundo) no cabide da própria foto; as demais, na foto com cabide desenhado.
 */
export function ProductRack({ items }: { items: RackItem[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const cur = items[Math.min(active, items.length - 1)];
  const scrollBy = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  return (
    <section className="overflow-hidden bg-[#EFEAE0] py-16" aria-labelledby="arara-titulo">
      <div className="mx-auto mb-10 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 lg:px-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.4em] text-bronze">Novidades <span className="mx-2 text-ink/30">|</span> direto da confecção</p>
          <h2 id="arara-titulo" className="mt-2 font-serif text-4xl md:text-5xl">Na arara</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scrollBy(-1)} aria-label="Peças anteriores" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition hover:border-ink hover:bg-ink hover:text-gold"><ArrowLeft size={18} /></button>
          <button onClick={() => scrollBy(1)} aria-label="Próximas peças" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition hover:border-ink hover:bg-ink hover:text-gold"><ArrowRight size={18} /></button>
        </div>
      </div>

      <div ref={scroller} className="snap-x snap-mandatory overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="relative inline-flex min-w-full gap-6 px-[max(1rem,calc((100vw-80rem)/2+2rem))] pt-2">
          {/* varão */}
          <li aria-hidden className="pointer-events-none absolute inset-x-0 top-[9px] h-2 rounded-full bg-gradient-to-b from-[#d9d2c4] via-[#a59a86] to-[#6f665a] shadow-[0_3px_6px_rgba(0,0,0,.18)]" />
          {items.map((p, i) => {
            const cut = cutoutFor(p.slug, p.color, i);
            return (
            <li key={p.slug} className="rack-item relative w-[190px] shrink-0 snap-center md:w-[230px]" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              {cut ? <Hook /> : <Hanger />}
              <Link href={`/produto/${p.slug}`} aria-label={`${p.name}, ${formatBRL(p.retailPriceCents)}`} className="rack-garment relative block origin-top">
                {cut ? (
                  // só a peça, sem fundo, pendurada no cabide da própria foto
                  <span className="relative block aspect-[5/6]">
                    <Image src={cut} alt="" fill sizes="(max-width: 768px) 190px, 230px" quality={90} className="object-contain object-top drop-shadow-[0_22px_18px_rgba(8,8,8,.28)]" />
                  </span>
                ) : p.imageUrl ? (
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-t-[40%_12%] bg-white shadow-[0_18px_30px_-12px_rgba(8,8,8,.35)]">
                    <Image src={p.imageUrl} alt="" fill sizes="230px" quality={90} className="object-cover" />
                  </span>
                ) : (
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-t-[40%_12%] bg-white shadow-[0_18px_30px_-12px_rgba(8,8,8,.35)]">
                    <OfficialShirt color={p.color} sizes="230px" />
                  </span>
                )}
                {p.badges[0] && (
                  <span className={`absolute right-3 top-6 rotate-6 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider shadow ${TAG[p.badges[0].kind]}`}>{p.badges[0].label}</span>
                )}
              </Link>
              <p className={`mt-4 text-center text-sm transition ${i === active ? "text-ink" : "text-ink/50"}`}>{p.name}</p>
            </li>
            );
          })}
        </ul>
      </div>

      <div className="mx-auto mt-4 flex max-w-md flex-col items-center px-4 text-center" aria-live="polite">
        <p className="font-serif text-2xl">{cur.name}</p>
        <p className="mt-1 text-sm">{formatBRL(cur.retailPriceCents)} <span className="text-bronze">· atacado {formatBRL(cur.wholesalePriceCents)} a partir de {cur.wholesaleMinQty} un.</span></p>
        <Link href={`/produto/${cur.slug}`} className="btn-outline mt-4">Ver a peça</Link>
      </div>
    </section>
  );
}
