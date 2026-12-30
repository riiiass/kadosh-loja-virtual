import { describe, expect, it } from "vitest";
import { buildLabelRequest, packageVolume } from "@/lib/integrations/superfrete/mapper";

const order = {
  number: 42, customerName: "Maria Souza", customerEmail: "maria@ex.com", customerCpf: "52998224725",
  address: { zip: "60000-000", state: "ce", city: "Fortaleza", district: "", street: "Rua A", number: "10" },
  serviceId: 1, subtotalCents: 11998,
  items: [{ productName: "Camiseta Eu Sou", color: "Preto", size: "M", quantity: 2, unitPriceCents: 5999 }],
  packages: [{ quantity: 2, weightGrams: 250, lengthCm: 30, widthCm: 25, heightCm: 3 }],
};
const from = { name: "Loja KADOSH", street: "Rua B", number: "5", district: "Centro", city: "Fortaleza", state: "ce", zip: "60100-000" };

describe("etiqueta SuperFrete", () => {
  it("caixa única: alturas empilhadas, pesos somados", () => {
    expect(packageVolume(order.packages)).toEqual({ height: 6, width: 25, length: 30, weight: 0.5 });
  });

  it("monta o corpo conforme a referência (UF maiúscula, CEP só números, bairro NA, declaração de conteúdo)", () => {
    const b = buildLabelRequest(order, from, "https://loja/admin/pedidos/x");
    expect(b.from).toMatchObject({ state_abbr: "CE", postal_code: "60100000", address: "Rua B" });
    expect(b.to).toMatchObject({ state_abbr: "CE", postal_code: "60000000", district: "NA", email: "maria@ex.com", document: "52998224725" });
    expect(b.service).toBe(1);
    expect(b.products[0]).toEqual({ name: "Camiseta Eu Sou Preto M", quantity: "2", unitary_value: "59.99" });
    expect(b.options).toMatchObject({ non_commercial: true, insurance_value: 119.98, tags: [{ tag: "#42", url: "https://loja/admin/pedidos/x" }] });
  });
});
