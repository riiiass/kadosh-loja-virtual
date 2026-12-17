"use client";
import { useActionState } from "react";
import { btnDanger, btnGhost, btnPrimary } from "./ui";
import type { ActionState } from "@/lib/action-state";

type Props = {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submit?: string;
  variant?: "primary" | "ghost" | "danger";
  confirm?: string;
  hideSubmit?: boolean;
};

/** Formulário ligado a uma Server Action, com mensagem de sucesso/erro e confirmação opcional. */
export function ActionForm({ action, children, className = "", submit = "Salvar", variant = "primary", confirm, hideSubmit }: Props) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  const btn = variant === "danger" ? btnDanger : variant === "ghost" ? btnGhost : btnPrimary;
  return (
    <form action={formAction} className={className} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {children}
      {!hideSubmit && <button disabled={pending} className={btn}>{pending ? "Salvando…" : submit}</button>}
      {state.message && <p role="status" className={`mt-2 text-sm ${state.ok ? "text-emerald-600" : "text-red-700"}`}>{state.message}</p>}
    </form>
  );
}
