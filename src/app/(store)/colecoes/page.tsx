import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "Coleções" };
const cols = [
  { t: "Masculina", href: "/produtos?categoria=masculino" }, { t: "Feminina", href: "/produtos?categoria=feminino" },
  { t: "Lançamentos", href: "/produtos?ordem=recentes" }, { t: "Mais vendidos", href: "/produtos?ordem=vendidos" },
];

export default function Collections() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="section-title mb-10 text-center">Coleções</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cols.map((c, i) => (
          <Reveal key={c.t} delay={i * 0.08}>
            <Link href={c.href} className="group flex h-60 flex-col justify-end bg-ink p-8 text-bone transition hover:bg-[#14110c]">
              <span className="flex items-center justify-between font-serif text-4xl">{c.t}<ArrowUpRight className="transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold" size={30} /></span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
