"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowRight } from "lucide-react";

const PALETTE = ["#080808", "#D9C3A0", "#14213D", "#3B4A2F", "#FFFFFF"];
const SHIRT = "M70 8L38 20 6 62l28 22 18-16v140h96V68l18 16 28-22-32-42-32-12Q100 40 70 8Z";
const MIN = 10; // quantidade mínima padrão; cada produto pode ter a sua (configurável no painel)

function Mini({ lit, color }: { lit: boolean; color: string }) {
  return (
    <motion.svg viewBox="0 0 200 220" className="h-full w-full" animate={{ scale: lit ? 1 : 0.82, opacity: lit ? 1 : 0.3 }} transition={{ type: "spring", stiffness: 380, damping: 20 }} aria-hidden>
      <path d={SHIRT} fill={lit ? color : "transparent"} stroke={lit ? "#C9A15A" : "#8C7655"} strokeWidth={lit ? 4 : 3} />
    </motion.svg>
  );
}

function Body({ count }: { count: number }) {
  const unlocked = count >= MIN;
  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 md:grid-cols-2">
      <div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.35em] text-gold">Varejo e atacado</p>
        <h2 className="font-serif text-4xl leading-tight md:text-6xl">Quanto mais peças do mesmo modelo, <span className="text-gold">melhor o preço.</span></h2>
        <p className="mt-6 text-sm text-bone/80">Misture cores e tamanhos à vontade. Modelos diferentes não se somam: cada modelo conta separado.</p>
        <p className="mt-6 font-serif text-8xl tabular-nums" aria-live="polite">{count}<span className="ml-2 text-lg text-bronze">{count === 1 ? "unidade" : "unidades"}</span></p>
        <motion.p key={String(unlocked)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`mt-2 text-sm font-semibold uppercase tracking-widest ${unlocked ? "text-gold" : "text-bronze"}`}>
          {unlocked ? "Preço de atacado liberado em todas" : `Faltam ${MIN - count} para o atacado`}
        </motion.p>
        <Link href="/produtos" className="btn-gold mt-8">Ver produtos <ArrowRight size={14} /></Link>
        <p className="mt-3 text-[11px] text-bronze">Padrão: a partir de {MIN} unidades do mesmo modelo. A quantidade pode variar por produto.</p>
      </div>
      <ul className="grid grid-cols-5 gap-3" aria-hidden>
        {Array.from({ length: MIN }, (_, i) => (
          <li key={i} className="aspect-[10/11]"><Mini lit={i < count} color={PALETTE[i % PALETTE.length]} /></li>
        ))}
      </ul>
    </div>
  );
}

function Animated() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [count, setCount] = useState(1);
  useMotionValueEvent(p, "change", (v) => setCount(Math.min(MIN, Math.max(1, Math.ceil(((v - 0.05) / 0.72) * MIN)))));
  return (
    <section ref={ref} className="relative h-[190vh] bg-ink text-bone lg:h-[300vh]" aria-label="Como funciona o atacado">
      <div className="sticky top-0 flex h-dvh items-center"><Body count={count} /></div>
    </section>
  );
}

export function WholesaleScroll() {
  const reduce = useReducedMotion();
  return reduce ? <section className="bg-ink py-20 text-bone"><Body count={MIN} /></section> : <Animated />;
}
