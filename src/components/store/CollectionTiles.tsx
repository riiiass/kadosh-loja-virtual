import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const tiles = [
  { label: "Masculina", href: "/produtos?categoria=masculino", x: -40 },
  { label: "Feminina", href: "/produtos?categoria=feminino", x: 40 },
];

export function CollectionTiles() {
  return (
    <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 md:grid-cols-2 lg:px-8">
      {tiles.map((t, i) => (
        <Reveal key={t.label} x={t.x} y={0} delay={i * 0.1}>
          <Link href={t.href} className="group relative flex min-h-[280px] flex-col justify-center overflow-hidden bg-ink p-8 text-bone">
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#14110c] transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
            <span className="absolute bottom-0 left-0 h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" aria-hidden />
            <p className="relative font-serif text-3xl">Coleção</p>
            <p className="relative font-serif text-4xl text-gold transition-transform duration-500 group-hover:translate-x-2">{t.label}</p>
            <span className="btn-gold relative mt-6 w-fit">Ver coleção <ArrowRight size={14} /></span>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}
