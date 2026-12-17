"use client";
import { useEffect, useRef } from "react";
import { Search } from "lucide-react";

/** Busca de pedidos do cabeçalho. Atalho: Ctrl+K (ou ⌘K no Mac). */
export function SearchBox() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form action="/admin/pedidos" role="search" className="relative max-w-md flex-1">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-adm-muted" aria-hidden />
      <input ref={ref} name="q" placeholder="Buscar pedido, cliente ou e-mail…" aria-label="Buscar pedidos" aria-keyshortcuts="Control+K Meta+K"
        className="w-full rounded-xl border border-adm-line/10 bg-adm-surface py-2.5 pl-10 pr-16 text-sm placeholder:text-adm-muted/80 focus:border-gold focus:outline-none" />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-adm-surface2 px-1.5 py-0.5 text-[10px] text-adm-muted sm:block">Ctrl K</kbd>
    </form>
  );
}
