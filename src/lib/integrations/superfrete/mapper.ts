/** Funções puras da integração SuperFrete (sem rede nem variáveis de ambiente). */
export type ShippingOption = { id: number; name: string; company: string; priceCents: number; days: number };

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
