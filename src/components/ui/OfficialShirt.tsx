import Image from "next/image";
import { colorHex } from "@/lib/colors";

/** Escolhe a foto oficial (preta, azul ou nude) mais próxima da cor da variação. */
export function officialShirtSrc(color: string) {
  const c = color.trim().toLowerCase();
  if (/azul|marinho|navy/.test(c)) return "/img/camiseta-oficial-azul.webp";
  const n = parseInt(colorHex(color).slice(1), 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum > 0.5 ? "/img/camiseta-oficial-nude.webp" : "/img/camiseta-oficial-preta.webp";
}

/**
 * Foto de uma camiseta oficial da KADOSH, usada quando o produto ainda não tem foto própria.
 * Sempre com a etiqueta "Foto ilustrativa": a estampa da foto não é a do produto.
 * Ocupa o contêiner pai (que precisa ser `relative` com tamanho definido).
 */
export function OfficialShirt({ color, sizes, label = true, className = "" }: { color: string; sizes: string; label?: boolean; className?: string }) {
  return (
    <>
      <Image src={officialShirtSrc(color)} alt="Foto ilustrativa de camiseta KADOSH" fill quality={90} sizes={sizes} className={`object-cover ${className}`} />
      {label && <span className="absolute bottom-2 left-2 bg-white/90 px-2 py-0.5 text-[9px] uppercase tracking-widest text-bronze">Foto ilustrativa</span>}
    </>
  );
}
