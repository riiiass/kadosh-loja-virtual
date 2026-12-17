/**
 * Peixe da marca KADOSH (logo oficial): dois arcos que afinam nas pontas e se cruzam na cauda.
 * viewBox 0 0 100 40. Arco de cima mais grosso, arco de baixo mais fino.
 */
export const FISH_VIEWBOX = "0 0 100 40";
export const FISH_BODY = "M2 21C22 0 74 -1 97 36C72 5 26 4.5 2 21Z"; // arco superior
export const FISH_TAIL = "M2 21C22 39 76 39 97 3C74 36 26 37 2 21Z"; // arco inferior

export function FishMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={FISH_VIEWBOX} className={className} fill="currentColor" aria-hidden>
      <path d={FISH_BODY} />
      <path d={FISH_TAIL} />
    </svg>
  );
}
