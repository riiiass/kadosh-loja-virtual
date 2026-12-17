import type { Metadata } from "next";
import Link from "next/link";
import { resetPassword } from "@/modules/account/actions";
import { isResetTokenValid } from "@/modules/account/service";
import { AuthCard } from "@/components/account/AuthCard";
import { StoreForm, field } from "@/components/account/StoreForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Nova senha", robots: { index: false }, referrer: "no-referrer" };
type Props = { searchParams: Promise<{ token?: string }> };

export default async function NovaSenha({ searchParams }: Props) {
  const token = (await searchParams).token ?? "";
  const valid = token.length > 20 && token.length < 100 && (await isResetTokenValid(token));
  return (
    <AuthCard title="Nova senha">
      {valid ? (
        <StoreForm action={resetPassword} submit="Salvar nova senha" pendingLabel="Salvando…">
          <input type="hidden" name="token" value={token} />
          <label className="block text-sm">Nova senha<input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
          <label className="block text-sm">Repita a nova senha<input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
          <p className="text-xs text-bronze">Mínimo de 8 caracteres, com letras e números.</p>
        </StoreForm>
      ) : (
        <p className="text-sm">Este link expirou ou já foi usado. <Link href="/conta/esqueci-senha" className="font-semibold underline underline-offset-4">Pedir um novo link</Link>.</p>
      )}
    </AuthCard>
  );
}
