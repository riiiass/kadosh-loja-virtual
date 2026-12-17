"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import { ShirtArt } from "@/components/ui/ShirtArt";

/**
 * Galeria do produto: miniaturas na lateral (no celular, embaixo), foto grande e zoom em tela cheia.
 * Sem foto, mostra a peça desenhada na cor principal.
 */
export function ProductGallery({ images, name, fallbackColor }: { images: { url: string }[]; name: string; fallbackColor: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [zoom]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-sm bg-[#EFEAE0] p-10">
        <ShirtArt color={fallbackColor} title={`${name} (ilustração; foto em breve)`} className="w-full max-w-[380px] drop-shadow-[0_24px_24px_rgba(8,8,8,.25)]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto lg:max-h-[640px] lg:w-24 lg:flex-col lg:overflow-y-auto" aria-label="Fotos do produto">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button onClick={() => setActive(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === active}
                className={`relative block h-20 w-16 overflow-hidden rounded-sm border-2 transition lg:h-28 lg:w-24 ${i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-sm bg-[#EFEAE0]">
        <Image key={active} src={images[active].url} alt={name} fill priority sizes="(max-width: 1024px) 100vw, 560px" className="animate-[fade_.4s_ease] object-cover" />
        <button onClick={() => setZoom(true)} aria-label="Ampliar foto" className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-md transition hover:scale-110">
          <ZoomIn size={18} />
        </button>
      </div>

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={`${name}, foto ampliada`} className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 p-4" onClick={() => setZoom(false)}>
          <button onClick={() => setZoom(false)} aria-label="Fechar" autoFocus className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-bone hover:bg-white/20"><X size={20} /></button>
          <div className="relative h-[90vh] w-full max-w-3xl"><Image src={images[active].url} alt={name} fill sizes="100vw" className="object-contain" /></div>
        </div>
      )}
    </div>
  );
}
