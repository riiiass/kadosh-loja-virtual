import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/customer-auth";
import { register } from "@/modules/account/actions";
import { safeBack } from "@/modules/account/validation";
import { AuthCard } from "@/components/account/AuthCard";
import { StoreForm, field } from "@/components/account/StoreForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };
type Props = { searchParams: Promise<{ voltar?: string }> };

export default async function Cadastro({ searchParams }: Props) {
  const voltar = safeBack((await searchParams).voltar);
  if (await getCustomer()) redirect(voltar);
  return (
    <AuthCard title="Criar conta" subtitle="Leva menos de um minuto. Você também pode comprar sem conta.">
      <StoreForm action={register} submit="Criar conta" pendingLabel="Criando…">
        <input type="hidden" name="voltar" value={voltar} />
        <label className="block text-sm">Nome completo<input name="name" required autoComplete="name" className={field} /></label>
        <label className="block text-sm">E-mail<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Senha<input name="password" type="password" required minLength={8} autoComplete="new-password" aria-describedby="pw-hint" className={field} /></label>
          <label className="block text-sm">Repita a senha<input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
        </div>
        <p id="pw-hint" className="text-xs text-bronze">Mínimo de 8 caracteres, com letras e números.</p>
        <label className="flex items-start gap-2 text-xs leading-relaxed">
          <input type="checkbox" name="accept" required className="mt-0.5 accent-[#C9A15A]" />
          <span>Li e aceito os <Link href="/politicas/termos" className="underline">Termos de uso</Link> e a <Link href="/politicas/privacidade" className="underline">Política de privacidade</Link>.</span>
        </label>
      </StoreForm>
      <p className="mt-8 border-t border-ink/10 pt-6 text-sm">Já tem conta? <Link href={`/conta/entrar?voltar=${encodeURIComponent(voltar)}`} className="font-semibold underline underline-offset-4">Entrar</Link></p>
    </AuthCard>
  );
}
