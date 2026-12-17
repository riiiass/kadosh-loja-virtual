import type { Metadata } from "next";
import { Reveal } from "@/components/ui/Reveal";
import { FishMark } from "@/components/ui/FishMark";
import { getSettings } from "@/modules/settings/service";

export const metadata: Metadata = { title: "Sobre a KADOSH" };
export const dynamic = "force-dynamic";
const DEFAULT = "Kadosh significa “Santo, separado para Deus”. Nascemos do desejo de levar o evangelho por meio da moda, unindo estilo, qualidade e uma mensagem que transforma.\n\nCada peça é uma oportunidade de expressar sua fé.";

export default async function About() {
  const text = (await getSettings()).aboutText || DEFAULT;
  return (
    <div className="bg-ink text-bone">
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <Reveal><FishMark className="mx-auto mb-8 h-10 w-28 text-gold" /></Reveal>
        <Reveal delay={0.1}><h1 className="font-serif text-5xl md:text-6xl">Mais que uma marca,<br /><span className="text-gold">um propósito.</span></h1></Reveal>
        <div className="mt-10 space-y-5 text-left text-lg leading-relaxed text-bone/85">
          {text.split(/\n\s*\n/).map((p, i) => <Reveal key={i} delay={0.05 * i}><p>{p}</p></Reveal>)}
        </div>
      </div>
    </div>
  );
}
