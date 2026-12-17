import type { Metadata } from "next";
import Link from "next/link";
import { requestReset } from "@/modules/account/actions";
import { AuthCard } from "@/components/account/AuthCard";
import { StoreForm, field } from "@/components/account/StoreForm";

export const metadata: Metadata = { title: "Esqueci minha senha", robots: { index: false } };

export default function Esqueci() {
  return (
    <AuthCard title="Esqueci minha senha" subtitle="Informe o e-mail da conta. Enviaremos um link para criar uma nova senha (vale por 1 hora).">
      <StoreForm action={requestReset} submit="Enviar link">
        <label className="block text-sm">E-mail<input name="email" type="email" required autoComplete="email" className={field} /></label>
      </StoreForm>
      <p className="mt-8 border-t border-ink/10 pt-6 text-sm"><Link href="/conta/entrar" className="underline underline-offset-4">Voltar para entrar</Link></p>
    </AuthCard>
  );
}
