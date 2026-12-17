import { describe, expect, it } from "vitest";
import { mapSuperFreteQuotes } from "@/lib/integrations/superfrete/mapper";

const sample = [
  { id: 1, name: "PAC", price: 18.61, delivery_time: 5, company: { name: "Correios" }, has_error: false },
  { id: 2, name: "SEDEX", price: 10.77, delivery_time: 1, company: { name: "Correios" }, has_error: false },
  { id: 3, name: "JADLOG.PACKAGE", price: 14.4, delivery_range: { min: 2, max: 3 }, company: { name: "jadlog" }, has_error: false },
  { id: 31, name: "LOGGI Econômico", error: "Valor segurado ultrapassa o limite", company: { name: "loggi" } },
];

describe("SuperFrete", () => {
  it("descarta serviços com erro, converte para centavos e ordena pelo menor preço", () => {
    const r = mapSuperFreteQuotes(sample);
    expect(r.map((o) => o.id)).toEqual([2, 3, 1]);
    expect(r[0].priceCents).toBe(1077);
    expect(r[1].days).toBe(3);
    expect(r[2].company).toBe("Correios");
  });
  it("resposta inesperada vira lista vazia", () => {
    expect(mapSuperFreteQuotes({ message: "erro" })).toEqual([]);
    expect(mapSuperFreteQuotes([{ id: 1, name: "PAC", price: 0 }])).toEqual([]);
  });
});
