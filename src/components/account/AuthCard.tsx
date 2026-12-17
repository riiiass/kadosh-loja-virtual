import { FishMark } from "@/components/ui/FishMark";

/** Moldura das telas de entrar/cadastrar/recuperar senha. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-0 px-4 py-14 lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-ink p-10 text-bone lg:flex lg:flex-col lg:justify-end">
        <FishMark className="absolute -right-10 top-10 w-72 text-gold/20" />
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Minha conta</p>
        <p className="mt-3 font-serif text-4xl leading-tight">Seus pedidos e endereços<br /><span className="text-gold">num só lugar.</span></p>
      </div>
      <div className="bg-white p-6 sm:p-10">
        <h1 className="section-title">{title}</h1>
        {subtitle && <p className="mb-6 mt-2 text-sm text-bronze">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
