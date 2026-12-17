import { logout } from "@/modules/account/actions";
import { AccountNav } from "./AccountNav";

/** Moldura da área logada: saudação + menu lateral (no celular, abas no topo). */
export function AccountShell({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
      <p className="text-[11px] uppercase tracking-[0.3em] text-bronze">Minha conta</p>
      <h1 className="section-title mt-1">Olá, {name.split(/\s+/)[0]}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside>
          <AccountNav />
          <form action={logout} className="mt-4 hidden lg:block"><button className="text-sm text-bronze underline underline-offset-4 hover:text-ink">Sair</button></form>
        </aside>
        <div>{children}</div>
      </div>
      <form action={logout} className="mt-10 lg:hidden"><button className="text-sm text-bronze underline underline-offset-4">Sair da conta</button></form>
    </div>
  );
}
