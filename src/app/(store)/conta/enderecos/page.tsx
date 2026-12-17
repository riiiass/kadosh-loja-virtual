import type { Metadata } from "next";
import { requireCustomer } from "@/lib/customer-auth";
import { listAddresses } from "@/modules/account/service";
import { makeDefaultAddress, removeAddress } from "@/modules/account/actions";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressForm } from "@/components/account/AddressForm";
import { maskCep } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Endereços", robots: { index: false } };

export default async function Enderecos() {
  const user = await requireCustomer("/conta/enderecos");
  const addresses = await listAddresses(user.id);
  return (
    <AccountShell name={user.name}>
      <h2 className="mb-1 font-serif text-2xl">Endereços</h2>
      <p className="mb-6 text-sm text-bronze">O endereço principal já vem preenchido no checkout.</p>
      <ul className="mb-10 grid gap-4 md:grid-cols-2">
        {addresses.map((a) => (
          <li key={a.id} className={`bg-white p-5 ${a.isDefault ? "outline outline-1 outline-gold" : ""}`}>
            <p className="flex items-center gap-2 text-sm font-semibold">{a.label || "Endereço"}{a.isDefault && <span className="bg-gold px-2 py-0.5 text-[10px] uppercase tracking-widest text-ink">Principal</span>}</p>
            <address className="mt-2 text-sm not-italic leading-relaxed">
              {a.recipient}<br />{a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ""}<br />{a.district} · {a.city}/{a.state}<br />CEP {maskCep(a.zip)}
            </address>
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <details className="w-full">
                <summary className="cursor-pointer underline underline-offset-4">Editar</summary>
                <div className="mt-4"><AddressForm initial={a} /></div>
              </details>
              {!a.isDefault && <form action={makeDefaultAddress}><input type="hidden" name="id" value={a.id} /><button className="underline underline-offset-4">Tornar principal</button></form>}
              <form action={removeAddress}><input type="hidden" name="id" value={a.id} /><button className="text-red-700 underline underline-offset-4">Excluir</button></form>
            </div>
          </li>
        ))}
      </ul>
      <section className="bg-white p-6">
        <h3 className="mb-4 font-serif text-xl">{addresses.length ? "Novo endereço" : "Cadastre seu endereço"}</h3>
        <AddressForm key={addresses.length} initial={{ recipient: user.name, zip: "", state: "", city: "", district: "", street: "", number: "" }} />
      </section>
    </AccountShell>
  );
}
