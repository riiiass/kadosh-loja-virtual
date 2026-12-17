import { Leaf, Shirt, Truck, ShieldCheck, Headphones } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
const items = [
  { icon: Leaf, t: "Tecido de qualidade", d: "Conforto e durabilidade" },
  { icon: Shirt, t: "Modelagem exclusiva", d: "Masculina e feminina" },
  { icon: Truck, t: "Entrega rápida", d: "Para todo o Brasil" },
  { icon: ShieldCheck, t: "Compra segura", d: "Seus dados protegidos" },
  { icon: Headphones, t: "Atendimento", d: "Tire suas dúvidas" },
];
export function Benefits() {
  return (
    <section className="bg-ink text-bone">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-5 lg:px-8">
        {items.map(({ icon: Icon, t, d }, i) => (
          <li key={t}>
            <Reveal delay={i * 0.08} className="group text-center">
              <Icon className="mx-auto mb-3 text-gold transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" size={30} strokeWidth={1.2} />
              <p className="text-sm font-semibold">{t}</p><p className="text-xs text-bone/70">{d}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
