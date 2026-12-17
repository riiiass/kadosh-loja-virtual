const words = ["Vista sua fé", "Expresse sua essência", "Kadosh — santo, separado para Deus", "Moda cristã"];

function Row() {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10">
      {words.map((w) => (<li key={w} className="flex items-center gap-10 whitespace-nowrap font-serif text-2xl md:text-3xl">{w}<span className="text-gold">✦</span></li>))}
    </ul>
  );
}
/** Faixa editorial em rolagem contínua, comum em sites de moda. */
export function Ticker() {
  return (
    <div className="overflow-hidden border-y border-ink/15 bg-bone py-5 text-ink" aria-hidden>
      <div className="marquee flex w-max" style={{ animationDuration: "40s" }}><Row /><Row /></div>
    </div>
  );
}
