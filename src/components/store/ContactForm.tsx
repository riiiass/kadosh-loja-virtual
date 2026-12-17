"use client";
import { useActionState } from "react";
import { sendContact } from "@/modules/contact/actions";

const f = "mt-1 w-full border border-ink/25 bg-white px-3 py-2.5 text-sm";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, { ok: false, message: "" });
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">Nome<input name="name" required autoComplete="name" className={f} /></label>
        <label className="block text-sm">E-mail<input name="email" type="email" required autoComplete="email" className={f} /></label>
      </div>
      <label className="block text-sm">Assunto<input name="subject" required className={f} /></label>
      <label className="block text-sm">Mensagem<textarea name="message" rows={6} required minLength={10} className={f} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button disabled={pending} className="btn-gold disabled:opacity-60">{pending ? "Enviando…" : "Enviar mensagem"}</button>
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>}
    </form>
  );
}
