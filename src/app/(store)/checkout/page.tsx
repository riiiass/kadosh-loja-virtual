import type { Metadata } from "next";
import { CheckoutFlow, type CheckoutPrefill } from "@/components/checkout/CheckoutFlow";
import { getCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { maskCep, maskCpf, maskPhone } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCustomer();
  let prefill: CheckoutPrefill | undefined;
  if (user) {
    const a = await prisma.address.findFirst({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] });
    prefill = {
      hasSavedAddress: !!a,
      values: {
        name: user.name, email: user.email, cpf: user.cpf ? maskCpf(user.cpf) : "", phone: user.phone ? maskPhone(user.phone) : "",
        zip: a ? maskCep(a.zip) : "", street: a?.street ?? "", number: a?.number ?? "", complement: a?.complement ?? "",
        district: a?.district ?? "", city: a?.city ?? "", state: a?.state ?? "",
      },
    };
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <h1 className="section-title mb-8">Finalizar compra</h1>
      <CheckoutFlow prefill={prefill} />
    </div>
  );
}
