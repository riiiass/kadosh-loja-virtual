"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FISH_BODY, FISH_TAIL } from "@/components/ui/FishMark";

const COLORS = [
  { name: "Preto", hex: "#080808", emblem: "#C9A15A" },
  { name: "Bege", hex: "#D9C3A0", emblem: "#080808" },
  { name: "Marinho", hex: "#14213D", emblem: "#C9A15A" },
  { name: "Verde militar", hex: "#3B4A2F", emblem: "#C9A15A" },
];
const SHIRT = "M70 8L38 20 6 62l28 22 18-16v140h96V68l18 16 28-22-32-42-32-12Q100 40 70 8Z";

type Face = { fill: MotionValue<string> | string; emblem: MotionValue<string> | string; back?: boolean };

function ShirtFace({ fill, emblem, back }: Face) {
  return (
    <svg viewBox="0 0 200 220" className="h-full w-full drop-shadow-[0_24px_40px_rgba(0,0,0,.45)]" aria-hidden>
      <motion.path d={SHIRT} style={{ fill }} stroke="rgba(255,255,255,.14)" strokeWidth="1" />
      <path d="M70 8Q100 40 130 8" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.2" />
      <path d="M52 198H148" stroke="rgba(255,255,255,.1)" strokeWidth="1" />
      {back ? (
        <>
          <motion.text x="100" y="62" textAnchor="middle" fontSize="11" letterSpacing="3" fontFamily="Georgia, serif" style={{ fill: emblem }}>KADOSH</motion.text>
          <motion.text x="100" y="72" textAnchor="middle" fontSize="3.4" letterSpacing="2.4" style={{ fill: emblem }}>MODA CRISTÃ</motion.text>
        </>
      ) : (
        <g transform="translate(108 54) scale(.3)">
          <motion.path d={FISH_BODY} style={{ fill: emblem }} />
          <motion.path d={FISH_TAIL} style={{ fill: emblem }} />
        </g>
      )}
    </svg>
  );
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

  const rotateY = useTransform(p, [0, 0.15, 0.5, 0.8, 1], [-28, 0, 180, 360, 360]);
  const scale = useTransform(p, [0, 0.14, 0.8, 1], [0.6, 1, 1, 2.8]);
  const fill = useTransform(p, [0, 0.3, 0.55, 0.8], COLORS.map((c) => c.hex));
  const emblem = useTransform(p, [0, 0.3, 0.55, 0.8], COLORS.map((c) => c.emblem));
  const ctaOpacity = useTransform(p, [0.86, 0.95], [0, 1]);
  const glow = useTransform(p, [0, 0.5, 1], [0.15, 0.3, 0.1]);

  useMotionValueEvent(p, "change", (v) => setIdx(v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : 3));

  return (
    <section ref={ref} id="vitrine" className="relative h-[420vh] bg-ink text-bone" aria-label="Vitrine da peça">
      <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden">
        <motion.div style={{ opacity: glow }} className="absolute h-[60vmin] w-[60vmin] rounded-full bg-gold blur-[120px]" />

        <motion.div style={{ scale, transformOrigin: "60% 30%" }} className="relative h-[52vmin] w-[47vmin] min-h-[260px] min-w-[240px]">
          <motion.div style={{ rotateY, transformStyle: "preserve-3d", perspective: 1400 }} className="relative h-full w-full">
            <div className="absolute inset-0 [backface-visibility:hidden]"><ShirtFace fill={fill} emblem={emblem} /></div>
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"><ShirtFace fill={fill} emblem={emblem} back /></div>
          </motion.div>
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
        <div className="mx-auto h-72 w-64"><ShirtFace fill="#080808" emblem="#C9A15A" /></div>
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
