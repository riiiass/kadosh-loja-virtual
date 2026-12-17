import { useId } from "react";
import { FISH_BODY, FISH_TAIL } from "./FishMark";

/** Luminância aproximada (0 = preto, 1 = branco), para escolher sombras e o tom do peixe. */
function luminance(hex: string) {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * Desenho de camiseta na cor da variação, com o peixe dourado no peito.
 * Usado enquanto o produto não tem foto (e como arte na arara da home). Não substitui foto real.
 */
export function ShirtArt({ color = "#080808", className = "", title }: { color?: string; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  const light = luminance(color) > 0.6;
  const line = light ? "rgba(8,8,8,.22)" : "rgba(255,255,255,.14)";
  return (
    <svg viewBox="0 0 200 220" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`s${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={light ? 0 : 0.1} />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={light ? 0.12 : 0.3} />
        </linearGradient>
      </defs>
      {/* corpo + mangas */}
      <path d="M72 18C82 30 118 30 128 18L168 34Q176 37 179 44L196 84L162 98L154 80L154 204Q154 208 150 208L50 208Q46 208 46 204L46 80L38 98L4 84L21 44Q24 37 32 34Z"
        fill={color} stroke={light ? "rgba(8,8,8,.35)" : "rgba(0,0,0,.6)"} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M72 18C82 30 118 30 128 18L168 34Q176 37 179 44L196 84L162 98L154 80L154 204Q154 208 150 208L50 208Q46 208 46 204L46 80L38 98L4 84L21 44Q24 37 32 34Z" fill={`url(#s${id})`} />
      {/* gola, costuras e dobras */}
      <path d="M72 18C80 38 120 38 128 18" fill="none" stroke={line} strokeWidth="3" />
      <path d="M46 80L54 46M154 80L146 46M38 98L46 80M162 98L154 80" fill="none" stroke={line} strokeWidth="1" />
      <path d="M46 196H154" fill="none" stroke={line} strokeWidth="1" strokeDasharray="2 3" />
      <path d="M70 150Q86 160 80 186M132 120Q122 140 130 170" fill="none" stroke={line} strokeWidth="1.2" strokeLinecap="round" />
      {/* peixe da marca no peito */}
      <svg x="84" y="62" width="32" height="13" viewBox="0 0 100 40" aria-hidden>
        <g fill={light ? "#8C7655" : "#C9A15A"}><path d={FISH_BODY} /><path d={FISH_TAIL} /></g>
      </svg>
    </svg>
  );
}
