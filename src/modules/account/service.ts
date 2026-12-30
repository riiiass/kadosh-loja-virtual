import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { deleteMedia } from "@/lib/storage";
import { hashPassword, verifyPassword } from "@/lib/password";
import type { AddressInput } from "./validation";

export const RESET_MINUTES = 60;
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export class AccountError extends Error {}

/** Cria conta de cliente. E-mail já usado → erro genérico (a mensagem não diz se é da loja ou do painel). */
export async function createCustomer(d: { name: string; email: string; password: string }) {
  const exists = await prisma.user.findUnique({ where: { email: d.email }, select: { id: true } });
  if (exists) throw new AccountError("Já existe uma conta com este e-mail. Entre ou use \"Esqueci minha senha\".");
  return prisma.user.create({ data: { name: d.name, email: d.email, passwordHash: await hashPassword(d.password), role: "CUSTOMER" } });
}

/** Login da loja: só contas de cliente (a conta do painel não entra por aqui). */
export async function authenticateCustomer(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== "CUSTOMER") {
    await hashPassword(password); // tempo parecido com o de uma senha errada
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? user : null;
}

/** Gera o link de nova senha. Retorna null se o e-mail não for de cliente (a tela responde igual nos dois casos). */
export async function createPasswordReset(email: string, now = new Date()) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, role: true } });
  if (!user || user.role !== "CUSTOMER") return null;
  const token = randomBytes(32).toString("base64url");
  await prisma.passwordReset.create({ data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(now.getTime() + RESET_MINUTES * 60_000) } });
  return { token, user };
}

export async function isResetTokenValid(token: string, now = new Date()) {
  const r = await prisma.passwordReset.findUnique({ where: { tokenHash: sha256(token) } });
  return !!r && !r.usedAt && r.expiresAt > now;
}

/** Troca a senha pelo link (uso único) e derruba as sessões abertas. */
export async function resetPassword(token: string, password: string, now = new Date()) {
  const r = await prisma.passwordReset.findUnique({ where: { tokenHash: sha256(token) } });
  if (!r || r.usedAt || r.expiresAt <= now) throw new AccountError("Este link expirou ou já foi usado. Peça um novo.");
  const passwordHash = await hashPassword(password);
  await prisma.$transaction([
    prisma.passwordReset.updateMany({ where: { id: r.id, usedAt: null }, data: { usedAt: now } }),
    prisma.user.update({ where: { id: r.userId }, data: { passwordHash, passwordChangedAt: now } }),
    prisma.passwordReset.deleteMany({ where: { userId: r.userId, id: { not: r.id } } }),
  ]);
  return r.userId;
}

export async function changePassword(userId: string, current: string, next: string, now = new Date()) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(current, user.passwordHash))) throw new AccountError("Senha atual incorreta.");
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(next), passwordChangedAt: now } });
}

/** Salva endereço; o primeiro vira principal, e marcar outro como principal desmarca os demais. */
export async function saveAddress(userId: string, a: AddressInput, opts: { id?: string; makeDefault?: boolean } = {}) {
  return prisma.$transaction(async (tx) => {
    const count = await tx.address.count({ where: { userId } });
    const isDefault = opts.makeDefault || count === 0 || (opts.id ? (await tx.address.findFirst({ where: { id: opts.id, userId } }))?.isDefault : false) || false;
    if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    const data = { ...a, label: a.label || null, complement: a.complement || null, isDefault };
    if (opts.id) {
      const res = await tx.address.updateMany({ where: { id: opts.id, userId }, data });
      if (res.count === 0) throw new AccountError("Endereço não encontrado.");
      return opts.id;
    }
    return (await tx.address.create({ data: { ...data, userId } })).id;
  });
}

export async function deleteAddress(userId: string, id: string) {
  await prisma.$transaction(async (tx) => {
    const a = await tx.address.findFirst({ where: { id, userId } });
    if (!a) return;
    await tx.address.delete({ where: { id } });
    if (a.isDefault) {
      const next = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: "asc" } });
      if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  });
}

/** LGPD: apaga a conta; os pedidos ficam (obrigação fiscal), só perdem o vínculo com a conta. */
export async function deleteCustomer(userId: string, password: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.role !== "CUSTOMER") throw new AccountError("Conta inválida.");
  if (!(await verifyPassword(password, user.passwordHash))) throw new AccountError("Senha incorreta.");
  // fotos das avaliações saem junto (as avaliações são apagadas em cascata com a conta)
  const photos = (await prisma.review.findMany({ where: { userId, mediaId: { not: null } }, select: { mediaId: true } })).map((r) => r.mediaId);
  await prisma.$transaction([
    prisma.order.updateMany({ where: { userId }, data: { userId: null } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
  await deleteMedia(photos).catch((e) => console.error("[conta] apagar fotos de avaliações", e));
}

export const listCustomerOrders = (userId: string) =>
  prisma.order.findMany({
    where: { userId }, orderBy: { createdAt: "desc" },
    select: { id: true, number: true, status: true, totalCents: true, createdAt: true, trackingCode: true, items: { select: { quantity: true } } },
  });

export const listAddresses = (userId: string) =>
  prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] });
