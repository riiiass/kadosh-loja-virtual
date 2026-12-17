import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
export function BrandStatement() {
  return (
    <section className="bg-ink text-bone">
      <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:pl-[45%]">
        <Reveal><h2 className="font-serif text-4xl leading-tight">Mais que roupas,<br />uma <strong className="text-gold">identidade de fé.</strong></h2></Reveal>
        <Reveal delay={0.15}><p className="mt-5 max-w-md text-sm text-bone/85">
          Kadosh significa “Santo, separado para Deus”. Nossa missão é levar o evangelho através de cada peça, com estilo, propósito e qualidade.
        </p></Reveal>
        <Reveal delay={0.3}><Link href="/sobre" className="btn-gold mt-6">Conheça nossa história <ArrowRight size={14} /></Link></Reveal>
      </div>
    </section>
  );
}
