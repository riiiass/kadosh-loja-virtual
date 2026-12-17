import type { Metadata } from "next";
import { requireCustomer } from "@/lib/customer-auth";
import { changePassword, deleteAccount, updateProfile } from "@/modules/account/actions";
import { AccountShell } from "@/components/account/AccountShell";
import { StoreForm, field } from "@/components/account/StoreForm";
import { maskCpf, maskPhone } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Meus dados", robots: { index: false } };

export default async function Dados() {
  const user = await requireCustomer("/conta/dados");
  return (
    <AccountShell name={user.name}>
      <div className="space-y-8">
        <section className="bg-white p-6">
          <h2 className="mb-4 font-serif text-2xl">Meus dados</h2>
          <StoreForm action={updateProfile} submit="Salvar dados" pendingLabel="Salvando…">
            <label className="block text-sm">Nome completo<input name="name" required defaultValue={user.name} autoComplete="name" className={field} /></label>
            <label className="block text-sm">E-mail<input value={user.email} disabled className={`${field} bg-ink/5 text-ink/60`} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">Telefone (opcional)<input name="phone" type="tel" defaultValue={user.phone ? maskPhone(user.phone) : ""} autoComplete="tel" className={field} /></label>
              <label className="block text-sm">CPF (opcional)<input name="cpf" inputMode="numeric" defaultValue={user.cpf ? maskCpf(user.cpf) : ""} className={field} /></label>
            </div>
            <p className="text-xs text-bronze">Telefone e CPF só servem para preencher o checkout mais rápido (o CPF é exigido na nota e no envio).</p>
          </StoreForm>
        </section>

        <section className="bg-white p-6">
          <h2 className="mb-4 font-serif text-2xl">Trocar senha</h2>
          <StoreForm action={changePassword} submit="Trocar senha" pendingLabel="Salvando…">
            <label className="block text-sm">Senha atual<input name="current" type="password" required autoComplete="current-password" className={field} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">Nova senha<input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
              <label className="block text-sm">Repita a nova senha<input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} /></label>
            </div>
          </StoreForm>
        </section>

        <section className="border border-red-700/30 p-6">
          <h2 className="mb-2 font-serif text-2xl">Excluir minha conta</h2>
          <p className="mb-4 text-sm">Apaga sua conta e seus endereços salvos. Os pedidos já feitos continuam registrados para fins fiscais, sem vínculo com a conta.</p>
          <StoreForm action={deleteAccount} submit="Excluir conta" pendingLabel="Excluindo…" danger>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">Sua senha<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
              <label className="block text-sm">Digite EXCLUIR<input name="confirmDelete" required pattern="EXCLUIR" autoComplete="off" className={field} /></label>
            </div>
          </StoreForm>
        </section>
      </div>
    </AccountShell>
  );
}
