import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/session";
import { passwordSchema, registerSchema, safeBack } from "@/modules/account/validation";

process.env.AUTH_SECRET ??= "x".repeat(48);

describe("sessão com escopo", () => {
  it("token de cliente não abre o painel, e o do painel não vale na loja", async () => {
    const c = await createSessionToken("u1", "customer");
    const a = await createSessionToken("u1");
    expect((await verifySessionToken(c, "customer"))?.uid).toBe("u1");
    expect(await verifySessionToken(c)).toBeNull();
    expect(await verifySessionToken(a, "customer")).toBeNull();
    expect((await verifySessionToken(a))?.uid).toBe("u1");
  });
});

describe("validação da conta", () => {
  it("senha precisa de 8+ caracteres com letras e números", () => {
    expect(passwordSchema.safeParse("abc12345").success).toBe(true);
    expect(passwordSchema.safeParse("abcdefgh").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
    expect(passwordSchema.safeParse("ab1").success).toBe(false);
  });
  it("cadastro exige aceite e senhas iguais", () => {
    const base = { name: "Maria Silva", email: "MARIA@ex.com ", password: "senha1234", confirm: "senha1234", accept: "on" };
    const ok = registerSchema.safeParse(base);
    expect(ok.success && ok.data.email).toBe("maria@ex.com");
    expect(registerSchema.safeParse({ ...base, accept: null }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, confirm: "outra1234" }).success).toBe(false);
  });
  it("só volta para páginas internas da loja", () => {
    expect(safeBack("/checkout")).toBe("/checkout");
    expect(safeBack("//evil.com")).toBe("/conta");
    expect(safeBack("/\\evil.com")).toBe("/conta");
    expect(safeBack("https://evil.com")).toBe("/conta");
    expect(safeBack("/admin")).toBe("/conta");
    expect(safeBack(null)).toBe("/conta");
  });
});
