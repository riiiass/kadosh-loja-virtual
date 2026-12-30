/** Funções puras da integração SuperFrete (sem rede nem variáveis de ambiente). */
/** days = prazo total mostrado à cliente (transportadora + produção); productionDays = parte da produção. */
export type ShippingOption = { id: number; name: string; company: string; priceCents: number; days: number; productionDays?: number };

// 1 PAC · 2 SEDEX · 17 Mini Envios · 3 Jadlog · 31 Loggi (J&T exige liberação da conta)
export const SERVICES = "1,2,17,3,31";

type SfQuote = {
  id: number; name: string; price?: number; delivery_time?: number;
  delivery_range?: { min?: number; max?: number }; company?: { name?: string }; error?: string; has_error?: boolean;
};

/** Converte a resposta da SuperFrete: descarta serviços com erro ou sem preço, ordena do mais barato. */
export function mapSuperFreteQuotes(data: unknown): ShippingOption[] {
  if (!Array.isArray(data)) return [];
  return (data as SfQuote[])
    .filter((q) => !q.error && !q.has_error && typeof q.price === "number" && q.price > 0)
    .map((q) => ({
      id: q.id,
      name: q.name,
      company: q.company?.name ?? "",
      priceCents: Math.round(q.price! * 100),
      days: q.delivery_time ?? q.delivery_range?.max ?? 0,
    }))
    .sort((a, b) => a.priceCents - b.priceCents);
}

/** Remetente da etiqueta (Configurações → Remetente da etiqueta). */
export type LabelSender = { name: string; street: string; number: string; complement?: string; district: string; city: string; state: string; zip: string };
export type LabelOrder = {
  number: number; customerName: string; customerEmail: string; customerCpf?: string | null;
  address: { zip: string; state: string; city: string; district: string; street: string; number: string; complement?: string };
  serviceId: number; subtotalCents: number;
  items: { productName: string; color: string; size: string; quantity: number; unitPriceCents: number }[];
  /** medidas de cada peça (cm, gramas) */
  packages: { quantity: number; weightGrams: number; lengthCm: number; widthCm: number; heightCm: number }[];
};

const reais = (cents: number) => (cents / 100).toFixed(2);

/** Caixa única: comprimento e largura da maior peça, alturas empilhadas, pesos somados. */
export function packageVolume(pk: LabelOrder["packages"]) {
  let weight = 0, length = 1, width = 1, height = 0;
  for (const p of pk) {
    weight += (p.weightGrams * p.quantity) / 1000;
    length = Math.max(length, p.lengthCm);
    width = Math.max(width, p.widthCm);
    height += p.heightCm * p.quantity;
  }
  return { height: Math.max(1, Math.ceil(height)), width: Math.ceil(width), length: Math.ceil(length), weight: Math.round(Math.max(weight, 0.01) * 1000) / 1000 };
}

/**
 * Corpo do "Enviar frete para a SuperFrete" (POST /api/v0/cart), conforme a referência oficial.
 * Declaração de conteúdo (non_commercial): a loja ainda não emite NF-e.
 */
export function buildLabelRequest(o: LabelOrder, from: LabelSender, adminUrl: string) {
  const a = o.address;
  return {
    from: { name: from.name, address: from.street, number: from.number, complement: from.complement || undefined, district: from.district || "NA", city: from.city, state_abbr: from.state.toUpperCase(), postal_code: from.zip.replace(/\D/g, "") },
    to: { name: o.customerName, address: a.street, number: a.number || "", complement: a.complement || undefined, district: a.district || "NA", city: a.city, state_abbr: a.state.toUpperCase(), postal_code: a.zip.replace(/\D/g, ""), email: o.customerEmail, document: o.customerCpf || undefined },
    service: o.serviceId,
    products: o.items.map((i) => ({ name: `${i.productName} ${i.color} ${i.size}`.slice(0, 100), quantity: String(i.quantity), unitary_value: reais(i.unitPriceCents) })),
    volumes: packageVolume(o.packages),
    options: { insurance_value: Number(reais(o.subtotalCents)), receipt: false, own_hand: false, non_commercial: true, tags: [{ tag: `#${o.number}`, url: adminUrl }] },
    platform: "KADOSH",
  };
}
