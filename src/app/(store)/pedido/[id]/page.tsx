import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomer } from "@/lib/customer-auth";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";
import { OrderEffects } from "@/components/checkout/OrderEffects";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Meu pedido", robots: { index: false } };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ retorno?: string }> };

const LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Aguardando pagamento", PAID: "Pagamento confirmado", PROCESSING: "Em preparação", READY_TO_SHIP: "Pronto para envio",
  SHIPPED: "Enviado", DELIVERED: "Entregue", CANCELLED: "Cancelado", REFUNDED: "Reembolsado",
};

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { retorno } = await searchParams;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  // O link do pedido circula (e-mail, retorno do PagBank): rua e número só para a dona logada ou a admin
  const [customer, admin] = await Promise.all([getCustomer(), getAdmin()]);
  const showFullAddress = Boolean(admin || (customer && order.userId === customer.id));

  const pending = order.status === "PENDING_PAYMENT";
  const addr = order.address as { street: string; number: string; district: string; city: string; state: string; zip: string };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <OrderEffects clearCart={retorno === "success" || retorno === "pending"} poll={pending && retorno !== "failure"} />
      <p className="text-xs text-bronze">Pedido #{order.number}</p>
      <h1 className="section-title mt-1">{LABEL[order.status]}</h1>
      <p role="status" className="mt-3 text-sm">
        {pending && retorno === "failure" && "O pagamento não foi concluído. Você ainda pode tentar novamente enquanto a reserva estiver ativa."}
        {pending && retorno !== "failure" && "Estamos aguardando a confirmação do pagamento. Esta página atualiza sozinha; a compra só é confirmada após a aprovação."}
        {order.status === "PAID" && "Recebemos seu pagamento. Você receberá as atualizações por e-mail."}
        {order.status === "CANCELLED" && "Este pedido foi cancelado e o estoque foi liberado."}
      </p>

      <section className="mt-8 bg-white p-6">
        <h2 className="mb-4 font-serif text-xl">Itens</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3"><span>{i.quantity}× {i.productName} — {i.color} {i.size}</span><span>{formatBRL(i.unitPriceCents * i.quantity)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(order.subtotalCents)}</dd></div>
          {order.discountCents > 0 && <div className="flex justify-between"><dt>Cupom{order.couponCode ? ` ${order.couponCode}` : ""}</dt><dd>− {formatBRL(order.discountCents)}</dd></div>}
          <div className="flex justify-between"><dt>Frete</dt><dd>{formatBRL(order.shippingCents)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatBRL(order.totalCents)}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-bronze">{showFullAddress
          ? <>Entrega: {addr.street}, {addr.number} — {addr.district}, {addr.city}/{addr.state}, CEP {addr.zip}</>
          : <>Entrega em {addr.city}/{addr.state}. Para ver o endereço completo, entre em <Link href="/conta" className="underline">Minha conta</Link>.</>}</p>
        {order.trackingCode && <p className="mt-2 text-sm">Código de rastreamento: <strong>{order.trackingCode}</strong></p>}
      </section>
      <Link href="/produtos" className="btn-outline mt-8">Continuar comprando</Link>
    </div>
  );
}
