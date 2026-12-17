import { Truck, CreditCard, ShieldCheck } from "lucide-react";
const items = [
  { icon: Truck, text: "Frete para todo o Brasil" },
  { icon: CreditCard, text: "Parcele em até 6x sem juros" },
  { icon: ShieldCheck, text: "Compra segura" },
];

function Row(_: { "aria-hidden"?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10 text-[11px]">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex shrink-0 items-center gap-2"><Icon size={14} aria-hidden />{text}</li>
      ))}
    </ul>
  );
}

/** Mobile: faixa em rolagem contínua. Desktop: itens centralizados e parados. */
export function TopBar() {
  return (
    <div className="overflow-hidden bg-gold py-2 text-ink">
      <div className="marquee flex w-max md:hidden"><Row /><Row aria-hidden /></div>
      <div className="mx-auto hidden max-w-7xl justify-center md:flex"><Row /></div>
    </div>
  );
}
