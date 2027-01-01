"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, User, ShoppingBag, Menu, X, ArrowRight, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CartBadge } from "@/components/cart/CartBadge";
import { useCart } from "@/components/cart/CartProvider";
import { SearchOverlay } from "./SearchOverlay";

type MegaKey = "masculino" | "feminino" | "colecoes";
const cat = (c: string) => [
  ["Ver tudo", `/produtos?categoria=${c}`], ["Lançamentos", `/produtos?categoria=${c}&ordem=recentes`],
  ["Mais vendidos", `/produtos?categoria=${c}&ordem=vendidos`], ["Disponíveis agora", `/produtos?categoria=${c}&disponivel=1`],
] as const;
const MEGA: Record<MegaKey, { title: string; links: readonly (readonly [string, string])[]; cta: [string, string] }> = {
  masculino: { title: "Masculino", links: cat("masculino"), cta: ["Ver coleção masculina", "/produtos?categoria=masculino"] },
  feminino: { title: "Feminino", links: cat("feminino"), cta: ["Ver coleção feminina", "/produtos?categoria=feminino"] },
  colecoes: { title: "Coleções", links: [["Coleção masculina", "/produtos?categoria=masculino"], ["Coleção feminina", "/produtos?categoria=feminino"], ["Unissex", "/produtos?categoria=unissex"], ["Todos os produtos", "/produtos"]], cta: ["Explorar tudo", "/colecoes"] },
};
const nav: { href: string; label: string; mega?: MegaKey }[] = [
  { href: "/", label: "Início" },
  { href: "/produtos?categoria=masculino", label: "Masculino", mega: "masculino" },
  { href: "/produtos?categoria=feminino", label: "Feminino", mega: "feminino" },
  { href: "/produtos?categoria=unissex", label: "Unissex" },
  { href: "/colecoes", label: "Coleções", mega: "colecoes" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

/** isAdmin: administradora logada no painel neste navegador → mostra o atalho "Painel". */
export function Header({ isAdmin = false }: { isAdmin?: boolean }) {
  const { openDrawer } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [mega, setMega] = useState<MegaKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 260); // some ao descer, volta ao subir
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setMega(null); } };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = menu ? "hidden" : "";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [menu]);

  const keepVisible = menu || search || mega !== null;

  return (
    <>
      <header onMouseLeave={() => setMega(null)}
        className={`sticky top-0 z-50 bg-ink text-bone transition-all duration-300 ${hidden && !keepVisible ? "-translate-y-full" : "translate-y-0"} ${scrolled ? "shadow-[0_6px_24px_rgba(0,0,0,.35)]" : ""}`}>
        <div className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 lg:px-8 ${scrolled ? "py-2" : "py-4"}`}>
          <Link href="/" aria-label="KADOSH — página inicial" className={`origin-left transition-transform duration-300 ${scrolled ? "scale-90" : ""}`}><Logo /></Link>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex gap-8 text-sm">
              {nav.map((n) => (
                <li key={n.href} onMouseEnter={() => setMega(n.mega ?? null)} onFocus={() => setMega(n.mega ?? null)}>
                  <Link href={n.href} aria-expanded={n.mega ? mega === n.mega : undefined} className={`link-underline py-1 transition-colors hover:text-gold ${mega === n.mega && n.mega ? "text-gold" : ""}`}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-5">
            {isAdmin && (
              <Link href="/admin" title="Voltar ao painel" className="flex items-center gap-1.5 border border-gold/60 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold transition hover:bg-gold hover:text-ink">
                <LayoutDashboard size={14} /> Painel
              </Link>
            )}
            <button onClick={() => setSearch(true)} aria-label="Pesquisar" className="transition hover:text-gold"><Search size={20} /></button>
            <Link href="/conta" aria-label="Minha conta" title="Minha conta" className="hidden transition hover:text-gold sm:block"><User size={20} /></Link>
            <button onClick={openDrawer} aria-label="Abrir carrinho" className="relative transition hover:text-gold"><ShoppingBag size={20} /><CartBadge /></button>
            <button onClick={() => setMenu(true)} aria-label="Abrir menu" className="lg:hidden"><Menu size={24} /></button>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div key="mega" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full hidden border-t border-bone/10 bg-ink lg:block">
              <div className="mx-auto grid max-w-7xl grid-cols-[1fr_1fr] gap-10 px-8 py-10">
                <div>
                  <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-gold">{MEGA[mega].title}</p>
                  <ul className="space-y-2">
                    {MEGA[mega].links.map(([l, h]) => (
                      <li key={h}><Link href={h} onClick={() => setMega(null)} className="group inline-flex items-center gap-3 font-serif text-3xl transition hover:text-gold">{l}<ArrowRight size={18} className="-translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" /></Link></li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col justify-center border-l border-bone/10 pl-10">
                  <p className="font-serif text-4xl leading-tight">Vista sua fé.<br /><span className="text-gold">Expresse sua essência.</span></p>
                  <Link href={MEGA[mega].cta[1]} onClick={() => setMega(null)} className="btn-gold mt-6 w-fit">{MEGA[mega].cta[0]} <ArrowRight size={14} /></Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />

      <AnimatePresence>
        {menu && (
          <>
            <motion.div key="bg" className="fixed inset-0 z-[60] bg-black/60 lg:hidden" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside key="drawer" role="dialog" aria-modal="true" aria-label="Menu"
              className="fixed right-0 top-0 z-[65] flex h-dvh w-[82%] max-w-sm flex-col overflow-y-auto overscroll-contain bg-ink p-6 text-bone lg:hidden"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
              <button onClick={() => setMenu(false)} aria-label="Fechar menu" className="mb-4 self-end p-1 [@media(min-height:700px)]:mb-8"><X size={26} /></button>
              <ul className="space-y-1">
                {nav.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.06 }}>
                    <Link href={n.href} onClick={() => setMenu(false)} className="block border-b border-bone/10 py-3 font-serif text-2xl transition hover:pl-2 hover:text-gold [@media(min-height:700px)]:py-4">{n.label}</Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto space-y-3 pt-6 text-sm text-bone/80">
                <Link href="/conta" onClick={() => setMenu(false)} className="flex items-center gap-2"><User size={18} /> Minha conta</Link>
                <Link href="/pedidos" onClick={() => setMenu(false)} className="block pl-[26px]">Acompanhar pedido</Link>
                <Link href="/admin" onClick={() => setMenu(false)} className="flex items-center gap-2 pt-3 text-xs text-bone/60"><LayoutDashboard size={16} /> Área administrativa</Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
