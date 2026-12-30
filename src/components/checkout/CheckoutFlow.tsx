"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Lock } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { formatBRL } from "@/lib/utils";
import { maskCep, maskCpf, maskPhone, onlyDigits } from "@/lib/format";
import { isValidCpf } from "@/lib/validations/cpf";
import type { CartView } from "@/modules/cart/types";

type Option = { id: number; name: string; company: string; priceCents: number; days: number; productionDays?: number };
const STEPS = ["Seus dados", "Entrega", "Pagamento"];
const field = "w-full border border-ink/25 bg-white px-3 py-2.5 text-sm";

type Fields = { name: string; email: string; cpf: string; phone: string; zip: string; street: string; number: string; complement: string; district: string; city: string; state: string };
/** Dados da cliente logada (vêm do servidor). Sem conta, o checkout funciona igual. */
export type CheckoutPrefill = { values: Fields; hasSavedAddress: boolean };

export function CheckoutFlow({ prefill }: { prefill?: CheckoutPrefill }) {
  const { items, ready } = useCart();
  const [step, setStep] = useState(1);
  const [view, setView] = useState<CartView | null>(null);
  const [f, setF] = useState<Fields>(prefill?.values ?? { name: "", email: "", cpf: "", phone: "", zip: "", street: "", number: "", complement: "", district: "", city: "", state: "" });
  const [saveAddr, setSaveAddr] = useState(!!prefill && !prefill.hasSavedAddress);
  const [options, setOptions] = useState<Option[]>([]);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [chosen, setChosen] = useState<number | null>(null);
  const [cpfError, setCpfError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // cupom: o navegador só guarda o código; o desconto vem do servidor
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discountCents: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  // resumo com preços do servidor
  useEffect(() => {
    if (!ready || items.length === 0) return;
    const ctrl = new AbortController();
    fetch("/api/cart/price", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, couponCode: couponCode || undefined }), signal: ctrl.signal })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; })
      .then((d) => {
        setView(d);
        setCoupon(d.coupon ?? null);
        setCouponError(couponCode && !d.coupon ? d.couponError || "Cupom inválido." : "");
      })
      .catch((e: Error) => { if (e.name !== "AbortError" && couponCode) setCouponError(e.message || "Não foi possível conferir o cupom."); });
    return () => ctrl.abort();
  }, [items, ready, couponCode]);

  // CEP → endereço (ViaCEP) e cotação de frete
  useEffect(() => {
    const zip = onlyDigits(f.zip);
    if (zip.length !== 8) { setOptions([]); setChosen(null); return; }
    let cancelled = false;
    fetch(`https://viacep.com.br/ws/${zip}/json/`).then((r) => r.json()).then((d) => {
      if (cancelled || d.erro) return;
      setF((p) => ({ ...p, street: p.street || d.logradouro || "", district: p.district || d.bairro || "", city: d.localidade || p.city, state: d.uf || p.state }));
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [f.zip]);

  useEffect(() => {
    const zip = onlyDigits(f.zip);
    if (zip.length !== 8 || items.length === 0) return;
    const ctrl = new AbortController();
    setQuoting(true); setQuoteError("");
    fetch("/api/shipping/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ zip, items }), signal: ctrl.signal })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d.options as Option[]; })
      // mantém a opção escolhida se ela continuar disponível na nova cotação
      .then((o) => { setOptions(o); setChosen((c) => (o.some((x) => x.id === c) ? c : null)); if (o.length === 0) setQuoteError("Nenhuma modalidade de entrega disponível para este CEP."); })
      .catch((e) => { if (e.name !== "AbortError") setQuoteError(e.message || "Não foi possível calcular o frete."); })
      .finally(() => setQuoting(false));
    return () => ctrl.abort();
  }, [f.zip, items]);

  if (!ready) return <div className="h-64 animate-pulse bg-white" />;
  if (items.length === 0) {
    return (
      <div className="border border-bronze/40 p-12 text-center">
        <p className="font-serif text-2xl">Seu carrinho está vazio</p>
        <Link href="/produtos" className="btn-gold mt-6">Ver produtos</Link>
      </div>
    );
  }

  const shipping = options.find((o) => o.id === chosen);
  const discount = coupon?.discountCents ?? 0;
  const total = (view?.subtotalCents ?? 0) - discount + (shipping?.priceCents ?? 0);

  const next1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCpf(f.cpf)) { setCpfError("CPF inválido."); return; }
    setCpfError(""); setStep(2);
  };
  const next2 = (e: React.FormEvent) => { e.preventDefault(); if (chosen) setStep(3); };

  async function pay() {
    if (!chosen) { setStep(2); setQuoteError("Escolha uma opção de entrega."); return; }
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items, shippingServiceId: chosen,
          customer: { name: f.name, email: f.email, phone: f.phone, cpf: f.cpf },
          address: { zip: f.zip, state: f.state, city: f.city, district: f.district, street: f.street, number: f.number, complement: f.complement || undefined },
          saveAddress: prefill ? saveAddr : undefined,
          couponCode: coupon?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível iniciar o pagamento.");
      window.location.href = data.redirectUrl;
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div>
        <ol className="mb-8 flex gap-2 text-xs" aria-label="Etapas">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={step === i + 1 ? "step" : undefined} className={`flex flex-1 items-center gap-2 border-b-2 pb-2 ${step >= i + 1 ? "border-gold" : "border-ink/15 text-bronze"}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step > i + 1 ? "bg-gold text-ink" : step === i + 1 ? "bg-ink text-gold" : "bg-ink/10"}`}>
                {step > i + 1 ? <Check size={12} /> : i + 1}
              </span>{s}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <form onSubmit={next1} className="space-y-4 bg-white p-6">
            <h2 className="font-serif text-2xl">Seus dados</h2>
            {!prefill && <p className="text-sm text-bronze">Já tem conta? <Link href="/conta/entrar?voltar=/checkout" className="font-semibold text-ink underline underline-offset-4">Entre</Link> para preencher mais rápido, ou continue sem conta.</p>}
            <label className="block text-sm">Nome completo<input required autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} className={field} /></label>
            <label className="block text-sm">E-mail<input required type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={field} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">CPF<input required inputMode="numeric" value={f.cpf} onChange={(e) => set("cpf", maskCpf(e.target.value))} aria-invalid={!!cpfError} className={field} />
                {cpfError && <span className="text-xs text-red-700">{cpfError}</span>}</label>
              <label className="block text-sm">Telefone<input required type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", maskPhone(e.target.value))} minLength={14} className={field} /></label>
            </div>
            <button className="btn-gold">Continuar para a entrega</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={next2} className="space-y-4 bg-white p-6">
            <h2 className="font-serif text-2xl">Entrega</h2>
            <label className="block max-w-[200px] text-sm">CEP<input required inputMode="numeric" autoComplete="postal-code" value={f.zip} onChange={(e) => set("zip", maskCep(e.target.value))} minLength={9} className={field} /></label>
            <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
              <label className="block text-sm">Rua<input required autoComplete="address-line1" value={f.street} onChange={(e) => set("street", e.target.value)} className={field} /></label>
              <label className="block text-sm">Número<input required value={f.number} onChange={(e) => set("number", e.target.value)} className={field} /></label>
            </div>
            <label className="block text-sm">Complemento (opcional)<input autoComplete="address-line2" value={f.complement} onChange={(e) => set("complement", e.target.value)} className={field} /></label>
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_80px]">
              <label className="block text-sm">Bairro<input required value={f.district} onChange={(e) => set("district", e.target.value)} className={field} /></label>
              <label className="block text-sm">Cidade<input required autoComplete="address-level2" value={f.city} onChange={(e) => set("city", e.target.value)} className={field} /></label>
              <label className="block text-sm">UF<input required maxLength={2} autoComplete="address-level1" value={f.state} onChange={(e) => set("state", e.target.value.toUpperCase())} className={field} /></label>
            </div>
            {prefill && (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} className="accent-[#C9A15A]" /> Salvar este endereço na minha conta</label>
            )}

            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Modalidade de entrega</legend>
              <div role="status" aria-live="polite">
                {onlyDigits(f.zip).length < 8 && <p className="text-xs text-bronze">Informe o CEP para ver as opções.</p>}
                {quoting && <p className="flex items-center gap-2 text-xs text-bronze"><Loader2 size={14} className="animate-spin" /> Consultando transportadoras…</p>}
                {quoteError && <p className="text-xs text-red-700">{quoteError}</p>}
              </div>
              <div className="space-y-2">
                {options.map((o) => (
                  <label key={o.id} className={`flex cursor-pointer items-center justify-between gap-3 border p-3 text-sm transition ${chosen === o.id ? "border-gold bg-bone" : "border-ink/20 hover:border-ink/50"}`}>
                    <span className="flex items-center gap-3"><input type="radio" name="frete" required checked={chosen === o.id} onChange={() => setChosen(o.id)} />
                      <span>{o.company} {o.name}<span className="block text-xs text-bronze">{o.days > 0 ? `até ${o.days} dias úteis${o.productionDays ? ` (inclui até ${o.productionDays} de produção)` : ""}` : "prazo a confirmar"}</span></span></span>
                    <strong>{formatBRL(o.priceCents)}</strong>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="btn-outline">Voltar</button>
              <button className="btn-gold disabled:opacity-50" disabled={!chosen}>Revisar pedido</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-5 bg-white p-6">
            <h2 className="font-serif text-2xl">Revisão e pagamento</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold">Cliente</dt><dd>{f.name}<br />{f.email}<br />CPF {f.cpf} · {f.phone}</dd></div>
              <div><dt className="font-semibold">Entrega</dt><dd>{f.street}, {f.number}{f.complement && ` — ${f.complement}`}<br />{f.district} · {f.city}/{f.state} · CEP {f.zip}<br />{shipping && `${shipping.company} ${shipping.name} — ${formatBRL(shipping.priceCents)}`}</dd></div>
            </dl>
            <p className="text-xs text-bronze">O pagamento é feito no ambiente seguro do PagBank, por Pix ou cartão de crédito. O pedido só é confirmado depois da aprovação do pagamento.</p>
            {error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)} className="btn-outline" disabled={submitting}>Voltar</button>
              <button onClick={pay} disabled={submitting} className="btn-gold disabled:opacity-60">
                {submitting ? <><Loader2 size={14} className="animate-spin" /> Redirecionando…</> : <><Lock size={14} /> Pagar com PagBank</>}
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="h-fit bg-white p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 font-serif text-xl">Resumo</h2>
        {view ? (
          <>
            <ul className="mb-4 space-y-2 text-xs">
              {view.lines.map((l) => (
                <li key={l.variantId} className="flex justify-between gap-3"><span>{l.quantity}× {l.name} — {l.color} {l.size}{l.mode === "WHOLESALE" && <em className="text-bronze"> (atacado)</em>}</span><span>{formatBRL(l.lineTotalCents)}</span></li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(view.subtotalCents)}</dd></div>
              {view.savingsCents > 0 && <div className="flex justify-between text-bronze"><dt>Economia no atacado</dt><dd>− {formatBRL(view.savingsCents)}</dd></div>}
              {coupon && <div className="flex justify-between text-bronze"><dt>Cupom {coupon.code}</dt><dd>− {formatBRL(coupon.discountCents)}</dd></div>}
              <div className="flex justify-between"><dt>Frete</dt><dd>{shipping ? formatBRL(shipping.priceCents) : "a calcular"}</dd></div>
            </dl>
            <div className="mt-4 flex justify-between border-t border-ink/10 pt-4 text-lg font-semibold"><span>Total</span><span>{formatBRL(total)}</span></div>
            <form className="mt-4 border-t border-ink/10 pt-4" onSubmit={(e) => { e.preventDefault(); setCouponCode(couponInput.trim()); }}>
              <label htmlFor="cupom" className="text-xs uppercase tracking-widest text-bronze">Cupom de desconto</label>
              {coupon ? (
                <p className="mt-2 flex items-center justify-between text-sm"><span><Check size={14} className="mr-1 inline text-gold" />{coupon.code} aplicado</span>
                  <button type="button" className="text-xs underline" onClick={() => { setCouponCode(""); setCouponInput(""); setCoupon(null); }}>remover</button></p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <input id="cupom" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} maxLength={40} autoComplete="off" className="w-full border border-ink/20 px-3 py-2 text-sm uppercase" placeholder="CÓDIGO" aria-describedby="cupom-msg" />
                  <button type="submit" className="btn-outline px-4 py-2 text-xs" disabled={!couponInput.trim()}>Aplicar</button>
                </div>
              )}
              <p id="cupom-msg" role="status" className="mt-1 min-h-4 text-xs text-red-700">{couponError}</p>
            </form>
          </>
        ) : <div className="h-24 animate-pulse bg-bone" />}
        <Link href="/carrinho" className="mt-4 block text-center text-xs underline">Editar carrinho</Link>
      </aside>
    </div>
  );
}
