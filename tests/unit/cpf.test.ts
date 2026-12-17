import { describe, expect, it } from "vitest";
import { isValidCpf } from "@/lib/validations/cpf";

describe("CPF", () => {
  it("aceita CPF válido (com ou sem máscara)", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
  });
  it("rejeita inválidos", () => {
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("529.982.247-24")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
  });
});
