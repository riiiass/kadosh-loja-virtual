"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { rateLimitKey } from "@/lib/rate-limit";
import { fail, type ActionState } from "@/lib/action-state";

/** Acompanhamento sem login: número do pedido + e-mail usado na compra. */
export async function lookupOrder(_: ActionState, f: FormData): Promise<ActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimitKey(`lookup:${ip}`, 10, 10 * 60_000)) return fail("Muitas tentativas. Tente mais tarde.");
  const number = parseInt(String(f.get("number") ?? "").replace(/\D/g, ""), 10);
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  if (!Number.isInteger(number) || !email) return fail("Informe o número do pedido e o e-mail da compra.");
  const order = await prisma.order.findUnique({ where: { number } });
  if (!order || order.customerEmail.toLowerCase() !== email) return fail("Pedido não encontrado. Confira o número e o e-mail.");
  redirect(`/pedido/${order.id}`);
}
