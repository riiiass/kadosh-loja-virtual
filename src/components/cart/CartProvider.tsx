"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addItem, countItems, removeItem, sanitize, setQuantity, type CartItem } from "@/modules/cart/items";

const KEY = "kadosh-cart-v1";

type Ctx = {
  items: CartItem[]; count: number; ready: boolean;
  /** retorna quantas unidades foram realmente adicionadas (respeita o estoque informado) */
  add: (variantId: string, qty: number, max?: number) => number;
  setQty: (variantId: string, qty: number, max?: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  drawerOpen: boolean; openDrawer: () => void; closeDrawer: () => void;
};
const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const ref = useRef<CartItem[]>([]);

  const commit = useCallback((next: CartItem[]) => { ref.current = next; setItems(next); }, []);

  useEffect(() => {
    try { commit(sanitize(JSON.parse(localStorage.getItem(KEY) ?? "[]"))); } catch { /* storage indisponível ou corrompido */ }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      try { commit(sanitize(JSON.parse(e.newValue ?? "[]"))); } catch { commit([]); }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [commit]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, ready]);

  const value = useMemo<Ctx>(() => ({
    items, ready, count: countItems(items),
    add: (variantId, qty, max) => { const r = addItem(ref.current, variantId, qty, max); commit(r.items); return r.added; },
    setQty: (variantId, qty, max) => commit(setQuantity(ref.current, variantId, qty, max)),
    remove: (variantId) => commit(removeItem(ref.current, variantId)),
    clear: () => commit([]),
    drawerOpen, openDrawer: () => setDrawerOpen(true), closeDrawer: () => setDrawerOpen(false),
  }), [items, ready, commit, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de <CartProvider>");
  return ctx;
}
