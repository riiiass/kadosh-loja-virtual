"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import { formatBRL } from "@/lib/utils";
import { colorHex } from "@/lib/colors";
import { useCart } from "./CartProvider";
import { useCartView } from "./useCartView";

/** Carrinho lateral: abre ao adicionar um produto, sem tirar o cliente da página. */
export function MiniCart() {
  const { drawerOpen, closeDrawer, items, count, setQty, remove } = useCart();
  const { view, loading } = useCartView(drawerOpen);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [drawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div key="bg" className="fixed inset-0 z-[70] bg-black/50" onClick={closeDrawer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside key="panel" role="dialog" aria-modal="true" aria-label="Carrinho"
            className="fixed right-0 top-0 z-[80] flex h-dvh w-full max-w-md flex-col bg-bone text-ink shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 className="font-serif text-2xl">Seu carrinho <span className="text-sm text-bronze">({count})</span></h2>
              <button onClick={closeDrawer} aria-label="Fechar carrinho"><X size={22} /></button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <ShoppingBag className="text-gold" size={34} strokeWidth={1.2} />
                <p className="font-serif text-2xl">Carrinho vazio</p>
                <Link href="/produtos" onClick={closeDrawer} className="btn-gold mt-2">Ver produtos</Link>
              </div>
            ) : (
              <>
                <div className={`flex-1 overflow-y-auto px-5 py-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
                  {!view && <div className="space-y-3">{items.map((i) => <div key={i.variantId} className="h-20 animate-pulse bg-white" />)}</div>}
                  {view?.products.map((p) => (
                    <section key={p.productId} className="mb-5">
                      <p role="status" className="mb-2 flex items-start gap-1.5 text-[11px] text-bronze">
                        {p.mode === "WHOLESALE"
                          ? <><Sparkles size={12} className="mt-0.5 shrink-0 text-gold" /><span className="text-ink"><strong>Atacado aplicado</strong> em {p.name}</span></>
                          : <span>{p.missing === 1 ? `Mais 1 unidade de ${p.name} desbloqueia o atacado.` : `Faltam ${p.missing} un. de ${p.name} para o atacado.`}</span>}
                      </p>
                      <ul className="space-y-3">
                        {view.lines.filter((l) => l.productId === p.productId).map((l) => (
                          <li key={l.variantId} className="flex gap-3 bg-white p-3">
                            <Link href={`/produto/${l.slug}`} onClick={closeDrawer} className="relative h-20 w-20 shrink-0 bg-bone">{l.imageUrl && <Image src={l.imageUrl} alt={l.name} fill sizes="80px" className="object-cover" />}</Link>
                            <div className="flex flex-1 flex-col justify-between text-sm">
                              <div className="flex justify-between gap-2">
                                <div>
                                  <p className="leading-tight">{l.name}</p>
                                  <p className="mt-1 flex items-center gap-1.5 text-xs text-bronze"><span className="h-3 w-3 rounded-full border border-ink/20" style={{ background: colorHex(l.color) }} />{l.color} · {l.size}</p>
                                </div>
                                <button onClick={() => remove(l.variantId)} aria-label={`Remover ${l.name}`} className="self-start text-bronze hover:text-ink"><X size={14} /></button>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center border border-ink/25">
                                  <button onClick={() => setQty(l.variantId, l.quantity - 1)} aria-label="Diminuir" className="p-1.5 hover:bg-ink hover:text-gold"><Minus size={12} /></button>
                                  <span className="w-7 text-center text-xs">{l.quantity}</span>
                                  <button onClick={() => setQty(l.variantId, l.quantity + 1, l.available)} disabled={l.quantity >= l.available} aria-label="Aumentar" className="p-1.5 hover:bg-ink hover:text-gold disabled:opacity-30"><Plus size={12} /></button>
                                </div>
                                <span className="font-semibold">{formatBRL(l.lineTotalCents)}</span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
                <footer className="border-t border-ink/10 bg-white p-5">
                  {view && (
                    <>
                      {view.savingsCents > 0 && <p className="mb-1 flex justify-between text-xs text-bronze"><span>Economia no atacado</span><span>− {formatBRL(view.savingsCents)}</span></p>}
                      <p className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span>{formatBRL(view.subtotalCents)}</span></p>
                      <p className="mb-4 text-[11px] text-bronze">Frete calculado no checkout.</p>
                    </>
                  )}
                  <Link href="/checkout" onClick={closeDrawer} className="btn-gold w-full justify-center">Finalizar compra</Link>
                  <Link href="/carrinho" onClick={closeDrawer} className="mt-3 block text-center text-xs underline">Ver carrinho completo</Link>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
