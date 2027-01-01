"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

/** Camiseta real da coleção, recortada (sem fundo), nas três cores. Arquivos em public/img/vitrine. */
const ESTAMPA = "ele-veio-para-salvar";
const COLORS = [
  { name: "Preta", hex: "#080808", src: `/img/vitrine/${ESTAMPA}-preta.webp` },
  { name: "Azul", hex: "#1A2747", src: `/img/vitrine/${ESTAMPA}-azul.webp` },
  { name: "Nude", hex: "#E3BE9A", src: `/img/vitrine/${ESTAMPA}-nude.webp` },
];

function Shirt({ src, priority }: { src: string; priority?: boolean }) {
  return <Image src={src} alt="" fill priority={priority} quality={90} sizes="(max-width: 768px) 80vw, 50vmin" className="object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.55)]" />;
}

function Callout({ p, at, eyebrow, children }: { p: MotionValue<number>; at: [number, number, number, number]; eyebrow: string; children: React.ReactNode }) {
  const opacity = useTransform(p, at, [0, 1, 1, 0]);
  const y = useTransform(p, at, [30, 0, 0, -30]);
  return (
    <div className="pointer-events-none absolute inset-x-6 bottom-24 md:inset-x-auto md:bottom-auto md:left-12 md:top-1/2 md:max-w-sm md:-translate-y-1/2">
      <motion.div style={{ opacity, y }}>
        <p className="mb-3 text-[11px] uppercase tracking-[0.35em] text-gold">{eyebrow}</p>
        <p className="font-serif text-3xl leading-tight md:text-5xl">{children}</p>
      </motion.div>
    </div>
  );
}

function Animated() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [idx, setIdx] = useState(0);

  // 01 entra · 02 aproxima na estampa · 03 troca as cores · 04 afasta
  const scale = useTransform(p, [0, 0.14, 0.24, 0.42, 0.5, 0.8, 1], [0.7, 1, 1.45, 1.45, 1, 1, 0.92]);
  const rotate = useTransform(p, [0, 0.14, 1], [-6, 0, 0]);
  const azul = useTransform(p, [0.56, 0.62], [0, 1]);
  const nude = useTransform(p, [0.68, 0.74], [0, 1]);
  const ctaOpacity = useTransform(p, [0.86, 0.95], [0, 1]);
  const glow = useTransform(p, [0, 0.5, 1], [0.18, 0.32, 0.14]);

  useMotionValueEvent(p, "change", (v) => setIdx(v < 0.62 ? 0 : v < 0.74 ? 1 : v < 0.82 ? 2 : 3));

  return (
    <section ref={ref} id="vitrine" className="relative h-[260vh] bg-ink text-bone lg:h-[420vh]" aria-label="Vitrine da peça">
      <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden">
        <motion.div style={{ opacity: glow }} className="absolute h-[70vmin] w-[70vmin] rounded-full bg-gold blur-[120px]" />

        <motion.div style={{ scale, rotate, transformOrigin: "50% 42%" }} className="relative h-[62vmin] w-[56vmin] min-h-[300px] min-w-[270px]">
          <div className="absolute inset-0"><Shirt src={COLORS[0].src} priority /></div>
          <motion.div style={{ opacity: azul }} className="absolute inset-0"><Shirt src={COLORS[1].src} /></motion.div>
          <motion.div style={{ opacity: nude }} className="absolute inset-0"><Shirt src={COLORS[2].src} /></motion.div>
        </motion.div>

        <Callout p={p} at={[0, 0.06, 0.14, 0.2]} eyebrow="01 — Essência">Feita para o dia a dia da sua fé.</Callout>
        <Callout p={p} at={[0.2, 0.27, 0.42, 0.5]} eyebrow="02 — Detalhe">Cada peça carrega o símbolo que nos une.</Callout>
        <Callout p={p} at={[0.5, 0.57, 0.72, 0.8]} eyebrow="03 — Cores">Escolha a cor que combina com você.</Callout>
        <Callout p={p} at={[0.8, 0.86, 1, 1]} eyebrow="04 — Identidade">Vista sua fé.<br /><span className="text-gold">Expresse sua essência.</span></Callout>

        <motion.div style={{ opacity: ctaOpacity }} className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <Link href="/produtos" className="btn-gold">Conhecer a coleção <ArrowRight size={14} /></Link>
        </motion.div>

        <ul className="absolute bottom-10 left-1/2 flex -translate-x-1/2 gap-3 text-[10px] uppercase tracking-widest" aria-label="Cor exibida">
          {COLORS.map((c, i) => (
            <li key={c.name} className={`flex items-center gap-2 transition-opacity ${i === idx ? "opacity-100" : "opacity-35"} ${idx === 3 ? "invisible" : ""}`}>
              <span className="h-3 w-3 rounded-full border border-bone/40" style={{ background: c.hex }} />
              <span className="hidden sm:inline">{c.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Static() {
  return (
    <section className="bg-ink px-6 py-20 text-bone">
      <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
        <div className="relative mx-auto h-80 w-72"><Shirt src={COLORS[0].src} /></div>
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.35em] text-gold">Identidade</p>
          <p className="font-serif text-4xl">Vista sua fé. <span className="text-gold">Expresse sua essência.</span></p>
          <Link href="/produtos" className="btn-gold mt-6">Conhecer a coleção <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}

export function ScrollShowcase() {
  const reduce = useReducedMotion();
  return reduce ? <Static /> : <Animated />;
}
