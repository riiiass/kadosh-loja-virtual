"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FISH_BODY, FISH_TAIL, FISH_VIEWBOX } from "@/components/ui/FishMark";

const TEXT = "Kadosh significa “Santo, separado para Deus”. Nossa missão é levar o evangelho através de cada peça, com estilo, propósito e qualidade.";

function Word({ w, p, a, b, still }: { w: string; p: MotionValue<number>; a: number; b: number; still: boolean }) {
  const opacity = useTransform(p, [a, b], [0.15, 1]);
  return <motion.span style={still ? undefined : { opacity }} className="mr-[0.28em] inline-block">{w}</motion.span>;
}

export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.9", "end 0.55"] });
  const rotate = useTransform(p, [0, 1], [-12, 12]);
  const words = TEXT.split(" ");

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink px-6 py-32 text-bone md:py-44">
      <motion.svg style={{ rotate }} viewBox={FISH_VIEWBOX} className="pointer-events-none absolute left-1/2 top-1/2 w-[120vw] max-w-none -translate-x-1/2 -translate-y-1/2 text-gold opacity-[.06]" fill="currentColor" aria-hidden>
        <path d={FISH_BODY} /><path d={FISH_TAIL} />
      </motion.svg>
      <div className="relative mx-auto max-w-4xl">
        <p className="mb-6 text-[11px] uppercase tracking-[0.35em] text-gold">Mais que roupas, uma identidade de fé</p>
        <p className="font-serif text-3xl leading-snug md:text-6xl md:leading-tight">
          {words.map((w, i) => <Word key={i} w={w} p={p} a={i / words.length} b={Math.min(1, (i + 3) / words.length)} still={reduce} />)}
        </p>
        <Link href="/sobre" className="btn-gold mt-10">Conheça nossa história <ArrowRight size={14} /></Link>
      </div>
    </section>
  );
}
