"use client";
import { useActionState } from "react";
import { login } from "@/modules/admin/auth-actions";
import { Logo } from "@/components/ui/Logo";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, { ok: false, message: "" });
  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink px-4">
      <form action={action} className="w-full max-w-sm space-y-4 border border-gold/30 bg-[#0d0c0a] p-8 text-bone">
        <div className="mb-2 flex justify-center"><Logo /></div>
        <p className="text-center text-xs uppercase tracking-[0.3em] text-bronze">Painel administrativo</p>
        <label className="block text-sm">E-mail<input name="email" type="email" required autoComplete="username" className="mt-1 w-full border border-bone/20 bg-transparent px-3 py-2.5 text-sm" /></label>
        <label className="block text-sm">Senha<input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full border border-bone/20 bg-transparent px-3 py-2.5 text-sm" /></label>
        {state.message && <p role="alert" className="text-sm text-red-400">{state.message}</p>}
        <button disabled={pending} className="btn-gold w-full justify-center disabled:opacity-60">{pending ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
