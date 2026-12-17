import { FishMark } from "./FishMark";

/** Logo oficial: peixe dourado sobre a palavra KADOSH em caixa alta espaçada. Pensada para fundo escuro. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none text-gold ${className}`} role="img" aria-label="KADOSH Moda Cristã">
      <FishMark className="mb-1.5 h-6 w-[3.75rem]" />
      <span className="pl-[0.42em] font-sans text-xl font-normal tracking-[0.42em]">KADOSH</span>
    </span>
  );
}
