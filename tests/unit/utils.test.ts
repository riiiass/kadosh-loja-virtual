import { describe, expect, it } from "vitest";
import { parseBRL, centsToInput } from "@/lib/money";
import { slugify } from "@/lib/slug";
import { maskCpf, maskCep, maskPhone } from "@/lib/format";

describe("dinheiro", () => {
  it("converte formatos brasileiros e simples", () => {
    expect(parseBRL("59,90")).toBe(5990);
    expect(parseBRL("1.299,90")).toBe(129990);
    expect(parseBRL("59.90")).toBe(5990);
    expect(parseBRL("R$ 39,9")).toBe(3990);
    expect(parseBRL("")).toBeNull();
    expect(parseBRL("abc")).toBeNull();
    expect(parseBRL("-5")).toBeNull();
  });
  it("formata para o campo", () => expect(centsToInput(3990)).toBe("39,90"));
});
describe("slug e máscaras", () => {
  it("slugify remove acentos e símbolos", () => expect(slugify("Camiseta Kadosh Essência (Nova)!")).toBe("camiseta-kadosh-essencia-nova"));
  it("máscaras", () => {
    expect(maskCpf("52998224725")).toBe("529.982.247-25");
    expect(maskCep("60000000")).toBe("60000-000");
    expect(maskPhone("85999998888")).toBe("(85) 99999-8888");
    expect(maskPhone("8533334444")).toBe("(85) 3333-4444");
  });
});
