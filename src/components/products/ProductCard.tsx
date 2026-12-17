"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { formatBRL } from "@/lib/utils";
import { colorHex, sortSizes } from "@/lib/colors";
import { useCart } from "@/components/cart/CartProvider";
import { ShirtArt } from "@/components/ui/ShirtArt";

type V = { id: string; color: string; size: string; available: number };
type Props = {
  slug: string; name: string; retailPriceCents: number; wholesalePriceCents?: number; wholesaleMinQty?: number;
  imageUrl?: string; secondImageUrl?: string; variants?: V[];
};

export function ProductCard({ slug, name, retailPriceCents, wholesalePriceCents, wholesaleMinQty, imageUrl, secondImageUrl, variants = [] }: Props) {
  const { add, openDrawer } = useCart();
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);
  const [color, setColor] = useState(() => colors.find((c) => variants.some((v) => v.color === c && v.available > 0)) ?? colors[0]);
  const [quick, setQuick] = useState(false); // painel de compra rápida (toque no celular)
  const soldOut = variants.every((v) => v.available === 0);
  const sizes = sortSizes([...new Set(variants.map((v) => v.size))]);

  const quickAdd = (size: string) => {
    const v = variants.find((x) => x.color === color && x.size === size);
    if (v && add(v.id, 1, v.available) > 0) { setQuick(false); openDrawer(); }
  };

  return (
    <article className="group bg-white transition duration-300 hover:shadow-[0_14px_30px_rgba(8,8,8,.12)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        <Link href={`/produto/${slug}`} className="block h-full" aria-label={name}>
          {imageUrl ? (
            <>
              <Image src={imageUrl} alt={name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-700 group-hover:scale-105" />
              {secondImageUrl && <Image src={secondImageUrl} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
            </>
          ) : (
            <span className="flex h-full items-center justify-center p-6"><ShirtArt color={colorHex(color ?? "Preto")} className="w-full max-w-[220px] drop-shadow-[0_14px_14px_rgba(8,8,8,.2)] transition duration-700 group-hover:scale-105" /></span>
          )}
        </Link>
        {soldOut && <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-[10px] uppercase tracking-wider text-bone">Esgotado</span>}

        {!soldOut && (
          <>
            <button onClick={() => setQuick((q) => !q)} aria-label={quick ? "Fechar compra rápida" : "Compra rápida"} aria-expanded={quick}
              className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-gold shadow transition hover:scale-110 lg:hidden">
              {quick ? <X size={16} /> : <Plus size={16} />}
            </button>
            <div className={`absolute inset-x-0 bottom-0 bg-white/95 p-3 backdrop-blur transition-transform duration-300 lg:translate-y-full lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0 ${quick ? "translate-y-0" : "translate-y-full"}`}>
              <p className="mb-2 text-[10px] uppercase tracking-widest text-bronze">Adicionar rápido · {color}</p>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((s) => {
                  const v = variants.find((x) => x.color === color && x.size === s);
                  const off = !v || v.available === 0;
                  return (
                    <button key={s} onClick={() => quickAdd(s)} disabled={off}
                      className="min-w-9 border border-ink/25 px-2 py-1.5 text-xs transition hover:border-ink hover:bg-ink hover:text-gold disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through disabled:hover:bg-transparent disabled:hover:text-ink/30">
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="p-4">
        <ul className="mb-2 flex gap-2" aria-label="Cores">
          {colors.map((c) => (
            <li key={c}>
              <button onClick={() => setColor(c)} aria-label={c} aria-pressed={c === color} title={c}
                className={`h-4 w-4 rounded-full border border-ink/25 ring-offset-2 transition ${c === color ? "ring-1 ring-gold" : "hover:ring-1 hover:ring-gold/60"}`} style={{ background: colorHex(c) }} />
            </li>
          ))}
        </ul>
        <Link href={`/produto/${slug}`} className="link-underline text-sm">{name}</Link>
        <p className="mt-3 text-base font-semibold">{formatBRL(retailPriceCents)}</p>
        {wholesalePriceCents && wholesaleMinQty ? <p className="mt-1 text-xs text-bronze">Atacado: {formatBRL(wholesalePriceCents)} a partir de {wholesaleMinQty} un.</p> : null}
      </div>
    </article>
  );
}
