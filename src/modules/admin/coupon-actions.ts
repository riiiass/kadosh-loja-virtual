"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { parseBRL } from "@/lib/money";
import { localDate, localDateTime } from "@/lib/time";
import { normalizeCode } from "@/modules/coupons/rules";
import { done, fail, type ActionState } from "@/lib/action-state";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const refresh = () => revalidatePath("/admin/cupons");

export async function createCoupon(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const code = normalizeCode(str(f, "code"));
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return fail("Código: de 3 a 30 letras/números, sem espaço (ex.: BEMVINDA10).");
  if (await prisma.coupon.findUnique({ where: { code } })) return fail("Já existe um cupom com esse código.");

  const type = str(f, "type") === "FIXED" ? "FIXED" : "PERCENT";
  let value: number;
  if (type === "PERCENT") {
    value = parseInt(str(f, "value"), 10);
    if (!Number.isInteger(value) || value < 1 || value > 100) return fail("Porcentagem entre 1 e 100.");
  } else {
    const v = parseBRL(str(f, "value"));
    if (!v) return fail("Informe o valor do desconto (ex.: 10,00).");
    value = v;
  }
  const minRaw = str(f, "min");
  const min = minRaw ? parseBRL(minRaw) : 0;
  if (min === null) return fail("Compra mínima inválida (ex.: 100,00).");
  const maxRaw = str(f, "maxUses");
  const maxUses = maxRaw ? parseInt(maxRaw, 10) : null;
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) return fail("Limite de usos: número inteiro (ou deixe em branco).");
  const startsAt = str(f, "startsAt") ? localDate(str(f, "startsAt")) : null;
  const endsAt = str(f, "endsAt") ? localDateTime(str(f, "endsAt"), "23:59") : null;
  if (startsAt && endsAt && endsAt < startsAt) return fail("A data final é antes da inicial.");

  await prisma.coupon.create({
    data: {
      code, type, value, minSubtotalCents: min, maxUses, startsAt, endsAt,
      description: str(f, "description").slice(0, 200) || null,
      firstPurchaseOnly: f.get("firstPurchaseOnly") === "on",
      oncePerCustomer: f.get("oncePerCustomer") === "on",
    },
  });
  refresh();
  return done(`Cupom ${code} criado.`);
}

export async function toggleCoupon(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const c = await prisma.coupon.findUnique({ where: { id: str(f, "id") } });
  if (!c) return fail("Cupom não encontrado.");
  await prisma.coupon.update({ where: { id: c.id }, data: { active: !c.active } });
  refresh();
  return done(c.active ? "Cupom pausado." : "Cupom ativado.");
}

export async function deleteCoupon(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(f, "id");
  // cupom já usado em pedido não é apagado (o histórico do pedido guarda o código); só pausado
  if ((await prisma.order.count({ where: { couponId: id } })) > 0) {
    await prisma.coupon.update({ where: { id }, data: { active: false } });
    refresh();
    return done("Este cupom já foi usado em pedidos: ele foi pausado em vez de excluído.");
  }
  await prisma.coupon.delete({ where: { id } });
  refresh();
  return done("Cupom excluído.");
}
