import { env, need } from "@/lib/env";
import { buildLabelRequest, mapSuperFreteQuotes, SERVICES, type LabelOrder, type LabelSender, type ShippingOption } from "./mapper";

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

  if (res.status === 400) { // nenhum serviço disponível para o CEP ou caixa fora dos limites
    console.warn("[superfrete] cotação 400", toZip, (await res.text()).slice(0, 500));
    return [];
  }
  if (!res.ok) throw new Error(`SuperFrete respondeu ${res.status}`);
  const data = await res.json();
  const options = mapSuperFreteQuotes(data);
  if (options.length === 0) console.warn("[superfrete] cotação sem opções", toZip, JSON.stringify(data).slice(0, 800));
  return options;
}

// ---------- Etiquetas (referência: superfrete.readme.io/reference) ----------

async function sf<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = need(env.SUPERFRETE_TOKEN, "SUPERFRETE_TOKEN");
  const contact = need(env.SHIPPING_CONTACT_EMAIL, "SHIPPING_CONTACT_EMAIL");
  const base = env.SUPERFRETE_ENV === "production" ? "https://api.superfrete.com" : "https://sandbox.superfrete.com";
  const res = await fetch(`${base}${path}`, {
    method: init.method ?? "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": `KADOSH (${contact})` },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* resposta não-JSON */ }
  if (!res.ok) {
    const msg = (data as { message?: string; error?: string } | null)?.message ?? (data as { error?: string } | null)?.error ?? text.slice(0, 300);
    throw new SuperFreteError(res.status, msg || `SuperFrete respondeu ${res.status}`);
  }
  return data as T;
}

export class SuperFreteError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** 1) Envia o frete para o carrinho da SuperFrete. Retorna o id da etiqueta. */
export async function createLabel(o: LabelOrder, from: LabelSender, adminUrl: string) {
  const r = await sf<{ id?: string; price?: number; status?: string }>("/api/v0/cart", { body: buildLabelRequest(o, from, adminUrl) });
  if (!r?.id) throw new SuperFreteError(500, "A SuperFrete não retornou o id da etiqueta.");
  return { id: r.id, status: r.status ?? "pending" };
}

/** 2) Paga a etiqueta com o saldo da carteira SuperFrete. Retorna rastreio e link (podem vir vazios no sandbox). */
export async function payLabel(id: string) {
  const r = await sf<{ success?: boolean; purchase?: { status?: string; orders?: { id: string; tracking?: string; print?: { url?: string } }[] } }>("/api/v0/checkout", { body: { orders: [id] } });
  if (!r?.success) throw new SuperFreteError(400, "A SuperFrete recusou o pagamento da etiqueta (confira o saldo da carteira).");
  const o = r.purchase?.orders?.find((x) => x.id === id) ?? r.purchase?.orders?.[0];
  return { status: "released", tracking: o?.tracking || null, url: o?.print?.url || null };
}

/** Situação da etiqueta (status e rastreio). */
export async function labelInfo(id: string) {
  const r = await sf<{ status?: string; tracking?: string }>(`/api/v0/order/info/${encodeURIComponent(id)}`, { method: "GET" });
  return { status: r?.status ?? null, tracking: r?.tracking || null };
}

/** Link do PDF da etiqueta. */
export async function labelPrintUrl(id: string) {
  const r = await sf<{ url?: string }>("/api/v0/tag/print", { body: { orders: [id] } });
  if (!r?.url) throw new SuperFreteError(400, "A SuperFrete não retornou o link da etiqueta.");
  return r.url;
}

/** Cancela a etiqueta (só antes da postagem; o valor volta para a carteira). */
export async function cancelLabel(id: string, reason: string) {
  await sf("/api/v0/order/cancel", { body: { order: { id, description: reason } } });
}
