"use client";
import { useActionState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { subscribe, type NewsletterState } from "@/modules/newsletter/actions";

const initial: NewsletterState = { ok: false, message: "" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, initial);
  return (
    <section className="bg-ink px-4 py-14 text-center text-bone">
      <h2 className="font-serif text-3xl">Receba nossas novidades</h2>
      <p className="mt-2 text-sm">Cadastre-se e fique por dentro dos lançamentos e promoções.</p>
      <form action={action} className="mx-auto mt-6 flex max-w-lg">
        <label htmlFor="nl-email" className="sr-only">E-mail</label>
        <input id="nl-email" name="email" type="email" required placeholder="Seu melhor e-mail"
          className="w-full bg-bone px-4 py-3 text-sm text-ink placeholder:text-bronze" />
        <button disabled={pending} className="btn-gold shrink-0">{pending ? "Enviando…" : "Eu quero"}</button>
      </form>
      <div role="status" className="mt-3 h-5 text-xs">
        <AnimatePresence mode="wait">
          {state.message && (
            <motion.p key={state.message} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`inline-flex items-center gap-1 ${state.ok ? "text-gold" : "text-bone"}`}>
              {state.ok && <Check size={14} />}{state.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
