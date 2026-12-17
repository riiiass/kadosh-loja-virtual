"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, Sparkles } from "lucide-react";
import { formatBRL } from "@/lib/utils";
import { colorHex } from "@/lib/colors";
import { useCart } from "./CartProvider";
import type { CartView } from "@/modules/cart/types";

export function CartContents() {
  const { items, ready, setQty, remove } = useCart();
  const [view, setView] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (items.length === 0) { setView(null); setLoading(false); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError(false);
      try {
        const res = await fetch("/api/cart/price", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }), signal: ctrl.signal,
        });
        if (!res.ok) throw new Error("falha");
        const data: CartView = await res.json();
        setView(data);
        // alinha o carrinho local com o que o servidor confirmou (estoque / itens indisponíveis)
        if (data.removed.length || data.adjusted.length) {
          data.removed.forEach((id) => remove(id));
          data.lines.filter((l) => data.adjusted.includes(l.variantId)).forEach((l) => setQty(l.variantId, l.quantity, l.available));
          setNotice("Ajustamos seu carrinho: alguns itens ficaram indisponíveis ou com menos unidades em estoque.");
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError(true);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [items, ready, retry, remove, setQty]);

  if (!ready || (loading && !view && items.length > 0)) {
    return <div className="space-y-4" aria-busy="true">{[0, 1].map((i) => <div key={i} className="h-28 animate-pulse bg-white" />)}</div>;
  }

  if (items.length === 0 || (view && view.lines.length === 0)) {
    return (
      <div className="border border-bronze/40 p-14 text-center">
        <ShoppingBag className="mx-auto mb-4 text-gold" size={36} strokeWidth={1.2} />
        <p className="font-serif text-3xl">Seu carrinho está vazio</p>
        <p className="mt-2 text-sm text-bronze">Escolha suas peças e vista sua fé.</p>
        <Link href="/produtos" className="btn-gold mt-8">Ver produtos</Link>
      </div>
    );
  }

  if (error && !view) {
    return (
      <div className="border border-bronze/40 p-10 text-center">
        <p className="font-serif text-2xl">Não foi possível carregar o carrinho</p>
        <button onClick={() => setRetry((n) => n + 1)} className="btn-gold mt-6">Tentar novamente</button>
      </div>
    );
  }
  if (!view) return null;

  const groups = view.products.map((p) => ({ p, lines: view.lines.filter((l) => l.productId === p.productId) }));

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className={`space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
        {notice && <p role="status" className="border border-gold bg-white p-3 text-sm">{notice}</p>}

        <AnimatePresence initial={false}>
          {groups.map(({ p, lines }) => (
            <motion.section key={p.productId} layout exit={{ opacity: 0, height: 0 }} className="overflow-hidden bg-white">
              <header className="border-b border-ink/10 p-4">
                <h2 className="font-serif text-xl">{p.name}</h2>
                <div role="status" className="mt-2 text-xs">
                  {p.mode === "WHOLESALE" ? (
                    <p className="flex items-start gap-2 text-ink"><Sparkles size={14} className="mt-0.5 shrink-0 text-gold" />
                      <span><strong>Você atingiu a quantidade mínima do atacado!</strong> Preço especial aplicado a todas as unidades deste modelo.</span></p>
                  ) : (
                    <p className="text-bronze">{p.missing === 1
                      ? "Adicione mais uma unidade deste modelo para desbloquear o preço de atacado."
                      : `Adicione mais ${p.missing} unidades deste modelo para desbloquear o preço de atacado (${formatBRL(p.wholesalePriceCents)} cada).`}</p>
                  )}
                </div>
                <div className="mt-2 h-1 bg-ink/10"><div className="h-full bg-gold transition-all duration-500" style={{ width: `${Math.min(100, (p.quantity / p.wholesaleMinQty) * 100)}%` }} /></div>
              </header>

              <ul>
                <AnimatePresence initial={false}>
                  {lines.map((l) => (
                    <motion.li key={l.variantId} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }}
                      className="flex gap-4 border-b border-ink/5 p-4 last:border-0">
                      <Link href={`/produto/${l.slug}`} className="relative h-24 w-24 shrink-0 bg-bone">
                        {l.imageUrl && <Image src={l.imageUrl} alt={l.name} fill sizes="96px" className="object-cover" />}
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="flex items-center gap-2 text-sm"><span className="h-3.5 w-3.5 rounded-full border border-ink/20" style={{ background: colorHex(l.color) }} />{l.color} · Tamanho {l.size}</p>
                            <p className="mt-1 text-xs text-bronze">
                              {formatBRL(l.unitPriceCents)} un.
                              {l.mode === "WHOLESALE" && <span className="ml-2 line-through">{formatBRL(l.retailPriceCents)}</span>}
                            </p>
                          </div>
                          <button onClick={() => remove(l.variantId)} aria-label={`Remover ${l.name} ${l.color} ${l.size}`} className="self-start p-1 text-bronze transition hover:text-ink"><Trash2 size={16} /></button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-ink/25" role="group" aria-label="Quantidade">
                            <button onClick={() => setQty(l.variantId, l.quantity - 1)} aria-label="Diminuir" className="p-2 transition hover:bg-ink hover:text-gold"><Minus size={13} /></button>
                            <span className="w-9 text-center text-sm">{l.quantity}</span>
                            <button onClick={() => setQty(l.variantId, l.quantity + 1, l.available)} disabled={l.quantity >= l.available} aria-label="Aumentar" className="p-2 transition hover:bg-ink hover:text-gold disabled:opacity-30"><Plus size={13} /></button>
                          </div>
                          <p className="font-semibold">{formatBRL(l.lineTotalCents)}</p>
                        </div>
                        {l.quantity >= l.available && <p className="mt-1 text-[11px] text-bronze">Máximo disponível em estoque.</p>}
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>

      <aside className="h-fit bg-white p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 font-serif text-xl">Resumo do pedido</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(view.subtotalCents)}</dd></div>
          {view.savingsCents > 0 && <div className="flex justify-between text-bronze"><dt>Economia no atacado</dt><dd>− {formatBRL(view.savingsCents)}</dd></div>}
          <div className="flex justify-between text-bronze"><dt>Frete</dt><dd>calculado no checkout</dd></div>
        </dl>
        <div className="mt-4 flex justify-between border-t border-ink/10 pt-4 text-lg font-semibold"><span>Total</span><span>{formatBRL(view.subtotalCents)}</span></div>
        <p className="mt-1 text-[11px] text-bronze">Sem o frete, que depende do seu CEP.</p>

        <Link href="/checkout" className="btn-gold mt-5 w-full justify-center">Finalizar compra</Link>
        <Link href="/produtos" className="mt-4 block text-center text-xs underline">Continuar comprando</Link>
      </aside>
    </div>
  );
}
