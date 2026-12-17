"use client";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import type { CartView } from "@/modules/cart/types";

/** Busca o carrinho com preços calculados no servidor. */
export function useCartView(active: boolean) {
  const { items } = useCart();
  const [view, setView] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!active) return;
    if (items.length === 0) { setView(null); return; }
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/cart/price", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }), signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setView).catch(() => {})
      .finally(() => { if (!ctrl.signal.aborted) setLoading(false); });
    return () => ctrl.abort();
  }, [active, items]);
  return { view, loading };
}
