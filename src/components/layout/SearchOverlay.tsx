"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { formatBRL } from "@/lib/utils";

type Result = { name: string; slug: string; priceCents: number; imageUrl: string | null };
const quick = [["Masculino", "/produtos?categoria=masculino"], ["Feminino", "/produtos?categoria=feminino"], ["Unissex", "/produtos?categoria=unissex"], ["Lançamentos", "/produtos?ordem=recentes"], ["Mais vendidos", "/produtos?ordem=vendidos"]];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 100);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal })
        .then((r) => r.json()).then((d) => setResults(d.results ?? [])).catch(() => {})
        .finally(() => setLoading(false));
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="bg" className="fixed inset-0 z-[60] bg-black/60" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div key="panel" role="dialog" aria-modal="true" aria-label="Pesquisar"
            className="fixed inset-x-0 top-0 z-[65] max-h-[85dvh] overflow-y-auto bg-bone text-ink shadow-2xl"
            initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <div className="mx-auto max-w-4xl px-4 py-6">
              <form action="/produtos" method="get" className="flex items-center gap-3 border-b-2 border-ink pb-3" role="search">
                <Search size={22} />
                <input ref={input} name="busca" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar camisetas, blusas…" autoComplete="off"
                  className="w-full bg-transparent font-serif text-2xl outline-none placeholder:text-bronze" aria-label="Buscar produtos" />
                <button type="button" onClick={onClose} aria-label="Fechar busca"><X size={24} /></button>
              </form>

              {q.trim().length < 2 ? (
                <div className="py-6">
                  <p className="mb-3 text-xs uppercase tracking-widest text-bronze">Sugestões</p>
                  <ul className="flex flex-wrap gap-2">
                    {quick.map(([l, h]) => <li key={h}><Link href={h} onClick={onClose} className="inline-block border border-ink/25 px-4 py-2 text-sm transition hover:bg-ink hover:text-gold">{l}</Link></li>)}
                  </ul>
                </div>
              ) : (
                <div className="py-6" role="status" aria-live="polite">
                  {loading && results.length === 0 && <p className="text-sm text-bronze">Buscando…</p>}
                  {!loading && results.length === 0 && <p className="text-sm text-bronze">Nenhum produto encontrado para “{q}”.</p>}
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {results.map((r) => (
                      <li key={r.slug}>
                        <Link href={`/produto/${r.slug}`} onClick={onClose} className="group flex items-center gap-4 bg-white p-3 transition hover:shadow-md">
                          <span className="relative h-16 w-16 shrink-0 overflow-hidden bg-bone">{r.imageUrl && <Image src={r.imageUrl} alt="" fill sizes="64px" className="object-cover" />}</span>
                          <span><span className="block text-sm group-hover:underline">{r.name}</span><span className="text-sm font-semibold">{formatBRL(r.priceCents)}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.length > 0 && <Link href={`/produtos?busca=${encodeURIComponent(q.trim())}`} onClick={onClose} className="btn-outline mt-5">Ver todos os resultados</Link>}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
