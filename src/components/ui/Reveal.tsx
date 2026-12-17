"use client";
import { motion, useReducedMotion } from "framer-motion";

type Props = { children: React.ReactNode; delay?: number; x?: number; y?: number; className?: string };

/** Entrada suave ao rolar a página. Respeita "reduzir movimento" do sistema. */
export function Reveal({ children, delay = 0, x = 0, y = 28, className }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
