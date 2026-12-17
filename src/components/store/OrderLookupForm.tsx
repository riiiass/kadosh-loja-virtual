"use client";
import { useActionState } from "react";
import { lookupOrder } from "@/modules/orders/lookup";

const f = "mt-1 w-full border border-ink/25 bg-white px-3 py-2.5 text-sm";
export function OrderLookupForm() {
  const [state, action, pending] = useActionState(lookupOrder, { ok: false, message: "" });
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm">Número do pedido<input name="number" inputMode="numeric" required className={f} placeholder="Ex.: 12" /></label>
      <label className="block text-sm">E-mail usado na compra<input name="email" type="email" required className={f} /></label>
      <button disabled={pending} className="btn-gold disabled:opacity-60">{pending ? "Buscando…" : "Acompanhar pedido"}</button>
      {state.message && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
    </form>
  );
}
