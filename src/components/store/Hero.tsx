"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FISH_BODY, FISH_TAIL, FISH_VIEWBOX } from "@/components/ui/FishMark";
import type { StoreBanner } from "@/modules/banners/queries";

const ease = [0.22, 1, 0.36, 1] as const;

function Line({ children, delay, className = "" }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-1">
      <motion.span className={`block ${className}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay, ease }}>{children}</motion.span>
    </span>
  );
}

/** Destaque da home: usa o banner ativo do painel (/admin/banners). Sem banner, o peixe desenhado faz a arte e o texto padrão aparece. */
export function Hero({ banner }: { banner?: StoreBanner | null }) {
  const imageUrl = banner?.imageUrl;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const artY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const artScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} className="relative flex min-h-[88vh] items-center overflow-hidden bg-ink text-bone">
      <motion.div style={{ y: artY, scale: artScale }} className="pointer-events-none absolute inset-0">
        {imageUrl ? (
          <Image src={imageUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-70" />
        ) : (
          <svg viewBox={FISH_VIEWBOX} className="absolute -right-[10%] top-1/2 w-[900px] max-w-none -translate-y-1/2 text-gold opacity-[.2]" fill="none" stroke="currentColor" strokeWidth=".3" strokeLinejoin="round" aria-hidden>
            {[FISH_BODY, FISH_TAIL].map((d, i) => (
              <motion.path key={d} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.6, delay: i * 0.35, ease: "easeInOut" }} />
            ))}
          </svg>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
      </motion.div>

      <motion.div style={{ opacity: fade }} className="relative mx-auto w-full max-w-7xl px-4 py-24 lg:px-8">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="mb-6 text-[11px] uppercase tracking-[0.4em] text-gold">Moda cristã · masculina e feminina</motion.p>
        {banner ? (
          <h1 className="max-w-4xl font-serif text-5xl leading-[1.05] md:text-7xl"><Line delay={0.1}>{banner.title}</Line></h1>
        ) : (
          <h1 className="font-serif text-6xl leading-[1] md:text-8xl">
            <Line delay={0.1}>Vista sua fé.</Line>
            <Line delay={0.25} className="text-gold">Expresse</Line>
            <Line delay={0.4} className="text-gold">sua essência.</Line>
          </h1>
        )}
        <motion.p className="mt-8 max-w-sm text-base text-bone/85" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7 }}>
          {banner ? banner.subtitle : "Peças com propósito, qualidade e estilo para o seu dia a dia."}
        </motion.p>
        <motion.div className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7 }}>
          {banner ? (
            <Link href={banner.href} className="btn-gold">{banner.buttonLabel || "Ver coleção"} <ArrowRight size={14} /></Link>
          ) : (
            <>
              <Link href="/produtos?categoria=masculino" className="btn-gold">Masculino <ArrowRight size={14} /></Link>
              <Link href="/produtos?categoria=feminino" className="inline-flex items-center gap-2 border border-bone/60 px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:border-gold hover:text-gold">Feminino <ArrowRight size={14} /></Link>
            </>
          )}
        </motion.div>
      </motion.div>

      <motion.a href="#vitrine" aria-label="Rolar para as coleções" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gold"
        animate={reduce ? undefined : { y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
        <ChevronDown />
      </motion.a>
    </section>
  );
}
