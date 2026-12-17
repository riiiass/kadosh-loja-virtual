"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/lib/action-state";

export const field = "mt-1 w-full border border-ink/25 bg-white px-3 py-2.5 text-sm";

/** Formulário da loja ligado a uma Server Action, com mensagem de erro/sucesso acessível. */
export function StoreForm({ action, children, submit, pendingLabel = "Enviando…", className = "space-y-4", danger }: {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  children: React.ReactNode; submit: string; pendingLabel?: string; className?: string; danger?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  return (
    <form action={formAction} className={className}>
      {children}
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>}
      <button disabled={pending} className={`${danger ? "btn-outline border-red-700 text-red-700 hover:bg-red-700" : "btn-gold"} w-full justify-center disabled:opacity-60 sm:w-auto`}>
        {pending ? <><Loader2 size={14} className="animate-spin" /> {pendingLabel}</> : submit}
      </button>
    </form>
  );
}
