import { env, need } from "@/lib/env";
import { mapSuperFreteQuotes, SERVICES, type ShippingOption } from "./mapper";

/** Produto para cotação (medidas em cm, peso em kg). */
export type ShippingProduct = { width: number; height: number; length: number; weight: number; quantity: number };
export type { ShippingOption };

/** Cotação real na API da SuperFrete (docs: developers.superfrete.com). Nunca inventa valores. */
export async function calculateShipping(toZip: string, products: ShippingProduct[], insuranceReais: number): Promise<ShippingOption[]> {
  const token = need(env.SUPERFRETE_TOKEN, "SUPERFRETE_TOKEN");
  const from = need(env.SHIPPING_ORIGIN_ZIP, "SHIPPING_ORIGIN_ZIP");
  const contact = need(env.SHIPPING_CONTACT_EMAIL, "SHIPPING_CONTACT_EMAIL");
  const base = env.SUPERFRETE_ENV === "production" ? "https://api.superfrete.com" : "https://sandbox.superfrete.com";

  const res = await fetch(`${base}/api/v0/calculator`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": `KADOSH (${contact})` },
    body: JSON.stringify({
      from: { postal_code: from },
      to: { postal_code: toZip },
      services: SERVICES,
      options: { own_hand: false, receipt: false, insurance_value: insuranceReais, use_insurance_value: insuranceReais > 0 },
      products,
    }),
    cache: "no-store",
  });

  if (res.status === 400) return []; // nenhum serviço disponível para o CEP ou caixa fora dos limites
  if (!res.ok) throw new Error(`SuperFrete respondeu ${res.status}`);
  return mapSuperFreteQuotes(await res.json());
}
