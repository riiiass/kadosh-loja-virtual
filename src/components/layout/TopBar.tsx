import { Truck, CreditCard, ShieldCheck } from "lucide-react";
import { getSettings, installmentsLabel, installmentsMax } from "@/modules/settings/service";

type Item = { icon: typeof Truck; text: string };

function Row({ items }: { items: Item[]; "aria-hidden"?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10 text-[11px]">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex shrink-0 items-center gap-2"><Icon size={14} aria-hidden />{text}</li>
      ))}
    </ul>
  );
}

/** Mobile: faixa em rolagem contínua. Desktop: itens centralizados e parados. */
export async function TopBar() {
  const items: Item[] = [
    { icon: Truck, text: "Frete para todo o Brasil" },
    { icon: CreditCard, text: installmentsLabel(installmentsMax(await getSettings())) },
    { icon: ShieldCheck, text: "Compra segura" },
  ];
  return (
    <div className="overflow-hidden bg-gold py-2 text-ink">
      <div className="marquee flex w-max md:hidden"><Row items={items} /><Row items={items} aria-hidden /></div>
      <div className="mx-auto hidden max-w-7xl justify-center md:flex"><Row items={items} /></div>
    </div>
  );
}
