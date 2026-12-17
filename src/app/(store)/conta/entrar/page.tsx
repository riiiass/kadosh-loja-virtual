import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/customer-auth";
import { login } from "@/modules/account/actions";
import { safeBack } from "@/modules/account/validation";
import { AuthCard } from "@/components/account/AuthCard";
import { StoreForm, field } from "@/components/account/StoreForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Entrar", robots: { index: false } };
type Props = { searchParams: Promise<{ voltar?: string }> };

export default async function Entrar({ searchParams }: Props) {
  const voltar = safeBack((await searchParams).voltar);
  if (await getCustomer()) redirect(voltar);
  return (
    <AuthCard title="Entrar" subtitle="Acesse seus pedidos e endereços salvos.">
      <StoreForm action={login} submit="Entrar" pendingLabel="Entrando…">
        <input type="hidden" name="voltar" value={voltar} />
        <label className="block text-sm">E-mail<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <label className="block text-sm">Senha<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
        <p className="text-right text-xs"><Link href="/conta/esqueci-senha" className="text-bronze underline underline-offset-4 hover:text-ink">Esqueci minha senha</Link></p>
      </StoreForm>
      <div className="mt-8 space-y-2 border-t border-ink/10 pt-6 text-sm">
        <p>Ainda não tem conta? <Link href={`/conta/cadastro?voltar=${encodeURIComponent(voltar)}`} className="font-semibold underline underline-offset-4">Criar conta</Link></p>
        <p className="text-bronze">Comprou sem conta? <Link href="/pedidos" className="underline underline-offset-4">Acompanhe pelo número do pedido</Link>.</p>
      </div>
    </AuthCard>
  );
}
