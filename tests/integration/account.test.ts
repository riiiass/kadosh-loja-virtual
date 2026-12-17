/**
 * Minha conta contra um Postgres de teste (TEST_DATABASE_URL). Nunca rode contra o Neon de produção.
 */
import { afterAll, describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;

describe.skipIf(!url)("minha conta (banco de teste)", async () => {
  const { prisma } = await import("@/lib/prisma");
  const svc = await import("@/modules/account/service");
  const email = `conta-${Date.now()}@teste.local`;
  let userId = "";

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  it("cria conta, bloqueia e-mail repetido e autentica", async () => {
    const u = await svc.createCustomer({ name: "Cliente Conta", email, password: "senha1234" });
    userId = u.id;
    expect(u.role).toBe("CUSTOMER");
    expect(u.passwordHash).not.toContain("senha1234");
    await expect(svc.createCustomer({ name: "Outra Pessoa", email, password: "senha1234" })).rejects.toThrow(svc.AccountError);
    expect((await svc.authenticateCustomer(email, "senha1234"))?.id).toBe(u.id);
    expect(await svc.authenticateCustomer(email, "errada123")).toBeNull();
  });

  it("conta do painel não entra pela loja nem recebe link de senha", async () => {
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (!admin) return;
    expect(await svc.authenticateCustomer(admin.email, "qualquer1")).toBeNull();
    expect(await svc.createPasswordReset(admin.email)).toBeNull();
  });

  it("link de nova senha: uso único, expira e derruba sessões antigas", async () => {
    expect(await svc.createPasswordReset("ninguem@teste.local")).toBeNull();
    const r = (await svc.createPasswordReset(email))!;
    const stored = await prisma.passwordReset.findFirstOrThrow({ where: { userId } });
    expect(stored.tokenHash).not.toBe(r.token);
    expect(await svc.isResetTokenValid(r.token)).toBe(true);
    expect(await svc.isResetTokenValid(r.token, new Date(Date.now() + 61 * 60_000))).toBe(false);

    await svc.resetPassword(r.token, "novaSenha9");
    expect(await svc.isResetTokenValid(r.token)).toBe(false);
    await expect(svc.resetPassword(r.token, "outraSenha9")).rejects.toThrow(svc.AccountError);
    expect(await svc.authenticateCustomer(email, "novaSenha9")).not.toBeNull();
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).passwordChangedAt).not.toBeNull();
  });

  it("endereços: primeiro vira principal, troca de principal e exclusão", async () => {
    const base = { recipient: "Cliente Conta", zip: "60000000", state: "CE", city: "Fortaleza", district: "Centro", street: "Rua A", number: "1" };
    const a1 = await svc.saveAddress(userId, base);
    const a2 = await svc.saveAddress(userId, { ...base, street: "Rua B" }, { makeDefault: true });
    let list = await svc.listAddresses(userId);
    expect(list.map((a) => [a.id, a.isDefault])).toEqual([[a2, true], [a1, false]]);
    await svc.deleteAddress(userId, a2);
    list = await svc.listAddresses(userId);
    expect(list).toHaveLength(1);
    expect(list[0].isDefault).toBe(true);
    // não mexe em endereço de outra pessoa
    await expect(svc.saveAddress("outra-conta", base, { id: a1 })).rejects.toThrow(svc.AccountError);
  });

  it("excluir conta mantém os pedidos, sem vínculo", async () => {
    const order = await prisma.order.create({
      data: { userId, subtotalCents: 100, shippingCents: 0, totalCents: 100, customerName: "Cliente Conta", customerEmail: email, customerPhone: "85999998888", address: {}, shippingQuote: {}, status: "CANCELLED" },
    });
    await expect(svc.deleteCustomer(userId, "errada123")).rejects.toThrow(svc.AccountError);
    await svc.deleteCustomer(userId, "novaSenha9");
    expect(await prisma.user.findUnique({ where: { id: userId } })).toBeNull();
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).userId).toBeNull();
    expect(await prisma.address.count({ where: { userId } })).toBe(0);
    await prisma.order.delete({ where: { id: order.id } });
  });
});
