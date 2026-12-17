"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShirtArt } from "@/components/ui/ShirtArt";

type Tab = { id: string; title: string; body: React.ReactNode };

/** Abas de informação + imagem de detalhe ao lado (segunda foto ou, sem foto, o peito da peça desenhado). */
export function ProductTabs({ tabs, detailImage, fallbackColor }: { tabs: Tab[]; detailImage?: string; fallbackColor: string }) {
  const [cur, setCur] = useState(tabs[0]?.id);
  // link "Guia de medidas" (#medidas) abre a aba certa
  useEffect(() => {
    const open = () => { if (location.hash === "#medidas" && tabs.some((t) => t.id === "medidas")) setCur("medidas"); };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [tabs]);

  return (
    <section id="medidas" className="mt-16 grid scroll-mt-28 gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
      <div>
        <div role="tablist" aria-label="Informações do produto" className="flex gap-6 overflow-x-auto border-b border-ink/15">
          {tabs.map((t) => (
            <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={cur === t.id} aria-controls={`painel-${t.id}`} onClick={() => setCur(t.id)}
              className={`-mb-px shrink-0 border-b-2 pb-3 text-sm transition ${cur === t.id ? "border-ink font-semibold text-ink" : "border-transparent text-ink/55 hover:text-ink"}`}>
              {t.title}
            </button>
          ))}
        </div>
        {tabs.map((t) => (
          <div key={t.id} role="tabpanel" id={`painel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={cur !== t.id} className="whitespace-pre-line pt-5 text-sm leading-relaxed text-ink/80">
            {t.body}
          </div>
        ))}
      </div>
      <div className="relative aspect-[4/3] max-h-[420px] w-full overflow-hidden rounded-sm bg-[#EFEAE0]">
        {detailImage ? (
          // close da estampa: a foto principal ampliada na altura do peito
          <Image src={detailImage} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="origin-[50%_42%] scale-[1.9] object-cover" />
        ) : (
          <div className="absolute inset-0 overflow-hidden" aria-hidden>
            <ShirtArt color={fallbackColor} className="absolute left-1/2 top-[-30%] w-[115%] max-w-none -translate-x-1/2" />
          </div>
        )}
        <span className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 text-[10px] uppercase tracking-widest text-bronze">Detalhe da estampa</span>
      </div>
    </section>
  );
}

export const shippingTabBody = (
  <>
    O frete é calculado no checkout pelo CEP, com as transportadoras disponíveis. Enviamos para todo o Brasil e o código de rastreio chega por e-mail.{"\n\n"}
    Veja as <Link href="/politicas/entrega" className="underline">políticas de entrega</Link> e de <Link href="/politicas/trocas" className="underline">trocas e devoluções</Link>.
  </>
);
