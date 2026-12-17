import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_COOKIE, verifySessionToken } from "@/lib/session";

/** Cliente logada (confere no banco; sessões emitidas antes da última troca de senha não valem). */
export const getCustomer = cache(async () => {
  const session = await verifySessionToken((await cookies()).get(CUSTOMER_COOKIE)?.value, "customer");
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.uid }, select: { id: true, name: true, email: true, phone: true, cpf: true, role: true, passwordChangedAt: true } });
  if (!user || user.role !== "CUSTOMER") return null;
  if (user.passwordChangedAt && session.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) return null;
  return user;
});

/** Use no início das páginas e ações de "Minha conta". */
export async function requireCustomer(back = "/conta") {
  const user = await getCustomer();
  if (!user) redirect(`/conta/entrar?voltar=${encodeURIComponent(back)}`);
  return user;
}
