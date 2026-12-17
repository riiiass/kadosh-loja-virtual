import type { Metadata } from "next";
import { OrderLookupForm } from "@/components/store/OrderLookupForm";

export const metadata: Metadata = { title: "Acompanhar pedido" };

export default function Track() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="section-title mb-2">Acompanhar pedido</h1>
      <p className="mb-8 text-sm text-bronze">Informe o número do pedido (enviado por e-mail) e o e-mail da compra.</p>
      <OrderLookupForm />
    </div>
  );
}
