import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSessionToken, verifySessionToken } from "@/lib/session";

process.env.AUTH_SECRET = "x".repeat(40);

describe("senha", () => {
  it("valida a senha correta e rejeita a errada", async () => {
    const h = await hashPassword("senha-forte-123");
    expect(await verifyPassword("senha-forte-123", h)).toBe(true);
    expect(await verifyPassword("outra", h)).toBe(false);
    expect(await verifyPassword("x", "formato-invalido")).toBe(false);
  });
});
describe("sessão assinada", () => {
  it("aceita token válido e rejeita adulterado", async () => {
    const t = await createSessionToken("user-1");
    expect((await verifySessionToken(t))?.uid).toBe("user-1");
    const [p, s] = t.split(".");
    expect(await verifySessionToken(`${p}.${s.slice(0, -2)}aa`)).toBeNull();
    expect(await verifySessionToken(`${btoa('{"uid":"admin","exp":9999999999}')}.${s}`)).toBeNull();
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken("lixo")).toBeNull();
  });
});
