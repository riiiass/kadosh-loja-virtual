"use client";
import { useEffect, useState } from "react";
import { saveAddress } from "@/modules/account/actions";
import { maskCep, onlyDigits } from "@/lib/format";
import { StoreForm, field } from "./StoreForm";

export type AddressValues = { id?: string; label?: string | null; recipient: string; zip: string; state: string; city: string; district: string; street: string; number: string; complement?: string | null; isDefault?: boolean };

/** Formulário de endereço com preenchimento pelo CEP (ViaCEP, igual ao checkout). */
export function AddressForm({ initial, submit = "Salvar endereço" }: { initial: AddressValues; submit?: string }) {
  const [a, setA] = useState({ ...initial, zip: maskCep(initial.zip), label: initial.label ?? "", complement: initial.complement ?? "" });
  const set = (k: keyof typeof a, v: string) => setA((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const zip = onlyDigits(a.zip);
    if (zip.length !== 8 || zip === onlyDigits(initial.zip)) return;
    let off = false;
    fetch(`https://viacep.com.br/ws/${zip}/json/`).then((r) => r.json()).then((d) => {
      if (off || d.erro) return;
      setA((p) => ({ ...p, street: d.logradouro || p.street, district: d.bairro || p.district, city: d.localidade || p.city, state: d.uf || p.state }));
    }).catch(() => {});
    return () => { off = true; };
  }, [a.zip, initial.zip]);

  return (
    <StoreForm action={saveAddress} submit={submit} pendingLabel="Salvando…" className="space-y-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <label className="block text-sm">Quem recebe<input name="recipient" required autoComplete="name" value={a.recipient} onChange={(e) => set("recipient", e.target.value)} className={field} /></label>
        <label className="block text-sm">Apelido (opcional)<input name="label" placeholder="Casa, trabalho…" maxLength={40} value={a.label} onChange={(e) => set("label", e.target.value)} className={field} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <label className="block text-sm">CEP<input name="zip" required inputMode="numeric" autoComplete="postal-code" value={a.zip} onChange={(e) => set("zip", maskCep(e.target.value))} className={field} /></label>
        <label className="block text-sm">Rua<input name="street" required autoComplete="address-line1" value={a.street} onChange={(e) => set("street", e.target.value)} className={field} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-[120px_1fr_1fr]">
        <label className="block text-sm">Número<input name="number" required value={a.number} onChange={(e) => set("number", e.target.value)} className={field} /></label>
        <label className="block text-sm">Complemento<input name="complement" autoComplete="address-line2" value={a.complement} onChange={(e) => set("complement", e.target.value)} className={field} /></label>
        <label className="block text-sm">Bairro<input name="district" required value={a.district} onChange={(e) => set("district", e.target.value)} className={field} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_100px]">
        <label className="block text-sm">Cidade<input name="city" required autoComplete="address-level2" value={a.city} onChange={(e) => set("city", e.target.value)} className={field} /></label>
        <label className="block text-sm">UF<input name="state" required maxLength={2} autoComplete="address-level1" value={a.state} onChange={(e) => set("state", e.target.value.toUpperCase())} className={field} /></label>
      </div>
      {!initial.isDefault && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault" className="accent-[#C9A15A]" /> Usar como endereço principal</label>}
    </StoreForm>
  );
}
