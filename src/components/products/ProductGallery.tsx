"use client";
import Image from "next/image";
import { useState } from "react";

/** Galeria do produto. Tamanho limitado (máx. ~460 px) para a foto não dominar a tela. */
export function ProductGallery({ images, name }: { images: { url: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const frame = "mx-auto w-full max-w-[460px] lg:mx-0";
  if (images.length === 0) {
    return <div className={`${frame} flex aspect-square items-center justify-center bg-white text-xs uppercase tracking-widest text-bronze`}>Foto em breve</div>;
  }
  return (
    <div className={`${frame} flex flex-col gap-3`}>
      <div className="relative aspect-[4/5] max-h-[70vh] overflow-hidden bg-white">
        <Image key={active} src={images[active].url} alt={name} fill priority sizes="(max-width: 500px) 100vw, 460px" className="animate-[fade_.4s_ease] object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto" aria-label="Fotos do produto">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button onClick={() => setActive(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === active}
                className={`relative h-16 w-16 overflow-hidden border transition ${i === active ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
