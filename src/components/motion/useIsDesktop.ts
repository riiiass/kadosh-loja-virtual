"use client";
import { useEffect, useState } from "react";

/** Animações presas à rolagem só no computador (≥1024px). No celular viram versões simples: menos rolagem e deslize natural. */
export function useIsDesktop() {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desktop;
}
