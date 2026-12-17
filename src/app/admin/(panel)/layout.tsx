import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, ExternalLink, LogOut, Menu, Package, Plus, Scissors, Shirt, UserPlus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { THEME_COOKIE } from "@/lib/admin-theme";
import { logout } from "@/modules/admin/auth-actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { SearchBox } from "@/components/admin/SearchBox";
import { ThemeToggle } from "@/components/admin/ThemeToggle";
import { initials } from "@/components/admin/ui";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";

const quick = [
  { href: "/admin/produtos/novo", label: "Novo produto", icon: Shirt },
  { href: "/admin/funcionarios/novo", label: "Novo funcionário", icon: UserPlus },
  { href: "/admin/funcionarios", label: "Lançar ponto e produção", icon: Scissors },
  { href: "/admin/pedidos?status=PAID", label: "Pedidos a enviar", icon: Package },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const toShip = await prisma.order.count({ where: { status: { in: ["PAID", "PROCESSING", "READY_TO_SHIP"] } } });
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = saved === "dark" || saved === "light" ? saved : undefined;
  const display = admin.name && admin.name !== "Administrador" ? admin.name : admin.email.split("@")[0];

  return (
    <div id="admin-root" data-theme={theme} className="admin min-h-dvh bg-adm-bg text-adm-text lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-[#0E0E10] p-4 text-bone lg:flex">
        <Link href="/admin" className="mb-6 mt-2 flex justify-center" aria-label="Painel KADOSH"><Logo /></Link>
        <AdminNav toShip={toShip} />

        <div className="mt-6 rounded-2xl border border-white/10 p-3">
          <p className="mb-2 flex items-center justify-between px-1 text-xs font-semibold uppercase tracking-wider text-bone/60">Ações rápidas <Plus size={14} aria-hidden /></p>
          <ul className="space-y-0.5">
            {quick.map(({ href, label, icon: Icon }) => (
              <li key={label}><Link href={href} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-bone/75 transition hover:bg-white/5 hover:text-bone"><Icon size={15} /> {label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="mt-auto rounded-2xl bg-gradient-to-br from-[#C9A15A] to-[#8C7655] p-4 text-ink">
          <p className="font-semibold">Sua loja no ar</p>
          <p className="mt-1 text-xs text-ink/80">Veja a KADOSH como seus clientes veem.</p>
          <Link href="/" target="_blank" className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-bone">
            Ver loja <ArrowRight size={15} />
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-adm-line/5 bg-adm-bg/90 px-4 py-3 backdrop-blur sm:px-8">
          <details className="relative lg:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl bg-[#0E0E10] text-bone" aria-label="Menu"><Menu size={18} /></summary>
            <div className="absolute left-0 top-12 z-40 w-64 rounded-2xl bg-[#0E0E10] p-3 shadow-adm">
              <AdminNav toShip={toShip} />
              <Link href="/" target="_blank" className="mt-2 flex items-center gap-2 px-4 py-2 text-sm text-bone/70">Ver loja <ExternalLink size={12} /></Link>
            </div>
          </details>
          <SearchBox />
          <div className="ml-auto flex items-center gap-2">
            <details className="relative">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#E3C27A] text-ink shadow-md" aria-label="Criar">
                <Plus size={18} />
              </summary>
              <div className="absolute right-0 top-12 z-40 w-56 rounded-2xl bg-adm-surface p-2 shadow-adm">
                {quick.slice(0, 2).map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-adm-surface2"><Icon size={15} /> {label}</Link>
                ))}
              </div>
            </details>
            <ThemeToggle initial={theme} />
            <div className="ml-1 hidden items-center gap-3 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#8C7655] text-sm font-semibold text-ink">{initials(display)}</span>
              <span className="leading-tight"><span className="block max-w-[160px] truncate text-sm font-semibold capitalize">{display}</span><span className="block text-xs text-adm-muted">Administradora</span></span>
            </div>
            <form action={logout}>
              <button aria-label="Sair" title="Sair" className="flex h-10 w-10 items-center justify-center rounded-full text-adm-muted transition hover:bg-adm-surface hover:text-adm-text"><LogOut size={17} /></button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
