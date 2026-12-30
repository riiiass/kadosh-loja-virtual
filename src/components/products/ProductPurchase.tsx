"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, Truck, ShieldCheck, Check, RefreshCcw, Ruler } from "lucide-react";
import { formatBRL } from "@/lib/utils";
import { colorHex, sortSizes } from "@/lib/colors";
import { priceCart } from "@/modules/pricing/engine";
import { useCart } from "@/components/cart/CartProvider";

type Variant = { id: string; color: string; size: string; available: number };
type Props = {
  productId: string;
  retailPriceCents: number; wholesalePriceCents: number; wholesaleMinQty: number;
  variants: Variant[];
  /** mostra o link "Guia de medidas" (abre a aba de medidas) */
  hasSizeGuide?: boolean;
  /** avisa a galeria quando a cliente troca de cor */
  onColorChange?: (color: string) => void;
  /** parcelamento máximo do PagBank (configurações); null = não mostra número */
  installments?: number | null;
  /** dias úteis de produção (estampa sob encomenda) */
  productionDays?: number;
};

export function ProductPurchase({ productId, retailPriceCents, wholesalePriceCents, wholesaleMinQty, variants, hasSizeGuide = false, onColorChange, installments = null, productionDays = 0 }: Props) {
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);
  const sizes = useMemo(() => sortSizes([...new Set(variants.map((v) => v.size))]), [variants]);
  const find = (c: string, s: string) => variants.find((v) => v.color === c && v.size === s);
  const colorHasStock = (c: string) => variants.some((v) => v.color === c && v.available > 0);

  const [color, setColor] = useState(colors.find(colorHasStock) ?? colors[0]);
  useEffect(() => { if (color) onColorChange?.(color); }, [color, onColorChange]);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { items, add, openDrawer } = useCart();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 2200);
    return () => clearTimeout(t);
  }, [justAdded]);

  const ids = new Set(variants.map((v) => v.id));
  const inCartProduct = items.filter((i) => ids.has(i.variantId)).reduce((sum, i) => sum + i.quantity, 0);

  const variant = size ? find(color, size) : undefined;
  const inCartVariant = items.find((i) => i.variantId === variant?.id)?.quantity ?? 0;
  const max = Math.max(0, (variant?.available ?? 0) - inCartVariant); // o que ainda pode ser adicionado
  const safeQty = Math.min(qty, Math.max(max, 1));

  // mesmo motor usado no carrinho e no backend
  // o que já está no carrinho deste modelo conta para o atacado
  const priced = priceCart(
    [
      ...(inCartProduct > 0 ? [{ productId, variantId: "no-carrinho", quantity: inCartProduct }] : []),
      { productId, variantId: variant?.id ?? "-", quantity: safeQty },
    ],
    [{ productId, retailPriceCents, wholesalePriceCents, wholesaleMinQty }],
  );
  const sel = priced.lines[priced.lines.length - 1];
  const unit = sel.unitPriceCents;
  const isWholesale = sel.mode === "WHOLESALE";
  const missing = priced.missingForWholesale[productId];

  const handleAdd = () => {
    if (variant && add(variant.id, safeQty, variant.available) > 0) { setJustAdded(true); setQty(1); openDrawer(); }
  };

  return (
    <div>
      <p className="text-3xl font-semibold">{formatBRL(isWholesale ? unit : retailPriceCents)}</p>
      <p className="mt-1 text-xs text-bronze">{installments && installments > 1 ? `ou parcele em até ${installments}x no cartão` : "ou parcele no cartão de crédito"}</p>

      <div className="mt-5 border border-gold/50 bg-white p-4 text-sm" role="status">
        <p className="font-semibold">Atacado: {formatBRL(wholesalePriceCents)} por unidade</p>
        <p className="mt-1 text-xs text-ink/75">
          {isWholesale
            ? "Você atingiu a quantidade mínima do atacado! Preço especial aplicado a todas as unidades deste modelo."
            : `Leve ${wholesaleMinQty} ou mais unidades deste modelo — pode misturar cores e tamanhos — e todas saem pelo preço de atacado. ${missing === 1 ? "Adicione mais uma unidade para desbloquear." : `Faltam ${missing} un.`}`}
        </p>
        {inCartProduct > 0 && <p className="mt-1 text-xs">Você já tem {inCartProduct} {inCartProduct === 1 ? "unidade" : "unidades"} deste modelo no carrinho.</p>}
        <div className="mt-3 h-1 bg-ink/10"><div className="h-full bg-gold transition-all duration-500" style={{ width: `${Math.min(100, ((safeQty + inCartProduct) / wholesaleMinQty) * 100)}%` }} /></div>
      </div>

      <fieldset className="mt-6">
        <legend className="mb-3 text-sm">Cor: <strong>{color}</strong></legend>
        <div className="flex gap-3">
          {colors.map((c) => (
            <button key={c} onClick={() => { setColor(c); setSize(null); setQty(1); }} disabled={!colorHasStock(c)} title={c} aria-label={c} aria-pressed={c === color}
              className={`h-9 w-9 rounded-full border border-ink/25 ring-offset-2 transition disabled:opacity-30 ${c === color ? "ring-2 ring-gold" : "hover:ring-1 hover:ring-gold"}`}
              style={{ background: colorHex(c) }} />
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-3 flex w-full items-center justify-between text-sm">
          <span>Tamanho</span>
          {hasSizeGuide && <a href="#medidas" className="flex items-center gap-1 text-xs text-bronze underline underline-offset-4 hover:text-ink"><Ruler size={14} /> Guia de medidas</a>}
        </legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const v = find(color, s);
            const off = !v || v.available === 0;
            return (
              <button key={s} onClick={() => { setSize(s); setQty(1); }} disabled={off} aria-pressed={s === size}
                className={`min-w-12 border px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through ${s === size ? "border-ink bg-ink text-gold" : "border-ink/25 hover:border-ink"}`}>
                {s}
              </button>
            );
          })}
        </div>
        <p className="mt-2 min-h-5 text-xs text-bronze" role="status">
          {!size ? "Selecione um tamanho." : max === 0 ? "Você já adicionou todo o estoque desta variação." : max <= 5 ? `Restam apenas ${max} unidades.` : "Em estoque."}
        </p>
      </fieldset>

      <div className="mt-4 flex items-center gap-4">
        <div className="flex items-center border border-ink/25" role="group" aria-label="Quantidade">
          <button onClick={() => setQty(Math.max(1, safeQty - 1))} aria-label="Diminuir" className="p-3 transition hover:bg-ink hover:text-gold"><Minus size={14} /></button>
          <span className="w-10 text-center text-sm" aria-live="polite">{safeQty}</span>
          <button onClick={() => setQty(Math.min(max || 1, safeQty + 1))} disabled={!size || safeQty >= max} aria-label="Aumentar" className="p-3 transition hover:bg-ink hover:text-gold disabled:opacity-30"><Plus size={14} /></button>
        </div>
        {size && <p className="text-sm text-bronze">Subtotal: <strong className="text-ink">{formatBRL(priced.subtotalCents)}</strong></p>}
      </div>

      <button
        ref={btnRef}
        onClick={handleAdd}
        disabled={!variant || max === 0}
        className="btn-gold mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50">
        {justAdded ? <><Check size={16} /> Adicionado ao carrinho</> : size ? "Adicionar ao carrinho" : "Selecione um tamanho"}
      </button>
      <p className="mt-2 min-h-5 text-xs" role="status">
        {justAdded && <Link href="/carrinho" className="underline">Ver carrinho →</Link>}
      </p>
      {productionDays > 0 && (
        <p className="mt-1 text-xs text-ink/70">Estampa feita sob encomenda: produção em até <strong>{productionDays} {productionDays === 1 ? "dia útil" : "dias úteis"}</strong> após o pagamento, mais o prazo do frete.</p>
      )}

      <ul className="mt-6 flex flex-wrap gap-5 border-t border-ink/10 pt-5 text-xs">
        <li className="flex items-center gap-2"><Truck size={16} className="text-gold" /> Entrega para todo o Brasil</li>
        <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-gold" /> Compra segura</li>
        <li><Link href="/politicas/trocas" className="flex items-center gap-2 hover:underline"><RefreshCcw size={16} className="text-gold" /> Trocas e devoluções</Link></li>
      </ul>
      <div className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-ink/10 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(0,0,0,.08)] transition-transform duration-300 lg:hidden ${showBar ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!showBar}>
        <span className="text-lg font-semibold">{formatBRL(isWholesale ? unit : retailPriceCents)}</span>
        <button onClick={handleAdd} disabled={!variant || max === 0} tabIndex={showBar ? 0 : -1} className="btn-gold disabled:opacity-50">{size ? "Adicionar ao carrinho" : "Selecione um tamanho"}</button>
      </div>
    </div>
  );
}
