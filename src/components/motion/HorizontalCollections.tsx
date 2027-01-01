"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIsDesktop } from "./useIsDesktop";
import { ArrowUpRight } from "lucide-react";
import { FISH_BODY, FISH_TAIL, FISH_VIEWBOX } from "@/components/ui/FishMark";
import type { StoreBanner } from "@/modules/banners/queries";

type CardData = { n: string; title: string; sub: string; href: string; imageUrl?: string };

const DEFAULT_CARDS: CardData[] = [
  { n: "01", title: "Masculino", sub: "Coleção", href: "/produtos?categoria=masculino" },
  { n: "02", title: "Feminino", sub: "Coleção", href: "/produtos?categoria=feminino" },
  { n: "03", title: "Lançamentos", sub: "Novidades", href: "/produtos?ordem=recentes" },
  { n: "04", title: "Mais vendidos", sub: "Favoritos", href: "/produtos?ordem=vendidos" },
];

/** Blocos do painel (/admin/banners, "Bloco de coleção"); sem nenhum ativo, usa os 4 padrão. */
function toCards(banners?: StoreBanner[]): CardData[] {
  if (!banners?.length) return DEFAULT_CARDS;
  return banners.map((b, i) => ({ n: String(i + 1).padStart(2, "0"), title: b.title, sub: b.buttonLabel || "Coleção", href: b.href, imageUrl: b.imageUrl }));
}

function Card({ c }: { c: CardData }) {
  return (
    <Link href={c.href} className="group relative flex h-[58vh] w-[78vw] shrink-0 flex-col justify-between overflow-hidden border border-gold/25 bg-[#0d0c0a] p-8 text-bone transition-colors duration-500 hover:border-gold md:w-[40vw] lg:w-[32vw]">
      {c.imageUrl && (
        <>
          <Image src={c.imageUrl} alt="" fill sizes="(max-width: 768px) 78vw, (max-width: 1024px) 40vw, 32vw" className="object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden />
        </>
      )}
      <svg viewBox={FISH_VIEWBOX} className="absolute -bottom-6 -right-10 w-[110%] text-gold opacity-[.07] transition duration-700 group-hover:scale-110 group-hover:opacity-[.14]" fill="currentColor" aria-hidden>
        <path d={FISH_BODY} /><path d={FISH_TAIL} />
      </svg>
      <span className="relative font-serif text-7xl text-transparent [-webkit-text-stroke:1px_#C9A15A]">{c.n}</span>
      <div className="relative">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold">{c.sub}</p>
        <p className="mt-2 flex items-center justify-between font-serif text-4xl md:text-5xl">{c.title}<ArrowUpRight className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold" size={32} /></p>
      </div>
    </Link>
  );
}

function Animated({ cards }: { cards: CardData[] }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(p, [0, 1], [0, -dist]);
  const bar = useTransform(p, [0, 1], [0, 1]);

  useEffect(() => {
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section ref={ref} id="colecoes" className="relative h-[320vh] bg-ink" aria-label="Coleções">
      <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-8 flex w-full max-w-7xl items-end justify-between px-4 text-bone lg:px-8">
          <h2 className="font-serif text-4xl md:text-6xl">Explore <span className="text-gold">as coleções</span></h2>
          <p className="hidden text-xs uppercase tracking-widest text-bronze md:block">Role para continuar</p>
        </div>
        <motion.div ref={track} style={{ x }} className="flex gap-6 px-4 lg:px-8">
          {cards.map((c) => <Card key={c.n} c={c} />)}
        </motion.div>
        <div className="mx-auto mt-8 h-px w-[min(80%,48rem)] bg-bone/15"><motion.div style={{ scaleX: bar }} className="h-full origin-left bg-gold" /></div>
      </div>
    </section>
  );
}

export function HorizontalCollections({ banners }: { banners?: StoreBanner[] }) {
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const cards = toCards(banners);
  if (!reduce && desktop) return <Animated cards={cards} />;
  return (
    <section id="colecoes" className="bg-ink py-16">
      <h2 className="mb-8 px-4 font-serif text-4xl text-bone">Explore <span className="text-gold">as coleções</span></h2>
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:none]">{cards.map((c) => <div key={c.n} className="snap-start"><Card c={c} /></div>)}</div>
      <p className="mt-2 px-4 text-[11px] uppercase tracking-widest text-bronze lg:hidden">Deslize para o lado →</p>
    </section>
  );
}
