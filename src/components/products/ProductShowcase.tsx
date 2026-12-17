"use client";
import { useMemo, useState } from "react";
import { ProductGallery } from "./ProductGallery";
import { ProductPurchase } from "./ProductPurchase";
import { colorHex } from "@/lib/colors";
import { imagesForColor } from "@/modules/products/images";

type Img = { url: string; color: string | null };
type PurchaseProps = Omit<React.ComponentProps<typeof ProductPurchase>, "onColorChange">;

/** Galeria + compra lado a lado: a galeria mostra as fotos da cor escolhida. */
export function ProductShowcase({ name, images, purchase, header }: { name: string; images: Img[]; purchase: PurchaseProps; header: React.ReactNode }) {
  const v = purchase.variants;
  const [color, setColor] = useState(() => (v.find((x) => x.available > 0) ?? v[0])?.color ?? "");
  const shown = useMemo(() => imagesForColor(images, color), [images, color]);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-16">
      <div className="lg:sticky lg:top-28">
        <ProductGallery key={color} images={shown} name={color ? `${name} — ${color}` : name} fallbackColor={colorHex(color || "Preto")} />
      </div>
      <div>
        {header}
        <ProductPurchase {...purchase} onColorChange={setColor} />
      </div>
    </div>
  );
}
