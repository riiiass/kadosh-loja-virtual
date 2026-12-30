import { describe, expect, it } from "vitest";
import { categorySlugs } from "@/modules/products/queries";
import { installmentsLabel, installmentsMax } from "@/modules/settings/service";

describe("categorias", () => {
  it("unissex entra em masculino e feminino", () => {
    expect(categorySlugs("masculino")).toEqual(["masculino", "unissex"]);
    expect(categorySlugs("feminino")).toEqual(["feminino", "unissex"]);
    expect(categorySlugs("unissex")).toEqual(["unissex"]);
  });
});

describe("parcelamento", () => {
  it("só mostra número quando configurado, e nunca promete sem juros", () => {
    const s = (v: string) => ({ installmentsMax: v }) as Parameters<typeof installmentsMax>[0];
    expect(installmentsMax(s(""))).toBeNull();
    expect(installmentsMax(s("abc"))).toBeNull();
    expect(installmentsMax(s("12"))).toBe(12);
    expect(installmentsLabel(null)).toBe("Parcele no cartão de crédito");
    expect(installmentsLabel(12)).toBe("Parcele em até 12x no cartão");
    expect(installmentsLabel(12)).not.toMatch(/juros/);
  });
});
