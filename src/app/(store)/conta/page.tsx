import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/customer-auth";
import { listCustomerOrders } from "@/modules/account/service";
import { AccountShell } from "@/components/account/AccountShell";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";
import { formatBRL } from "@/lib/utils";
import { fmtDate } from "@/lib/time";
import Image from "next/image";
import { reviewableProducts } from "@/modules/reviews/service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };
type Props = { searchParams: Promise<{ senha?: string; avaliacao?: string }> };

export default async function Conta({ searchParams }: Props) {
  const user = await requireCustomer("/conta");
  const [orders, toReview, { senha, avaliacao }] = await Promise.all([listCustomerOrders(user.id), reviewableProducts(user.id), searchParams]);
  return (
    <AccountShell name={user.name}>
      {senha === "ok" && <p role="status" className="mb-6 border border-emerald-700/30 bg-emerald-50 p-3 text-sm text-emerald-800">Senha alterada com sucesso.</p>}
      {avaliacao === "ok" && <p role="status" className="mb-6 border border-emerald-700/30 bg-emerald-50 p-3 text-sm text-emerald-800">Obrigada pela avaliação! Ela aparece na loja assim que for aprovada.</p>}
      {toReview.length > 0 && (
        <section className="mb-10" aria-labelledby="avaliar-titulo">
          <h2 id="avaliar-titulo" className="mb-4 font-serif text-2xl">Avalie suas compras</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {toReview.map((p) => (
              <li key={p.productId} className="flex items-center gap-4 bg-white p-4">
                <span className="relative h-16 w-16 shrink-0 bg-bone">{p.imageUrl && <Image src={p.imageUrl} alt="" fill sizes="64px" className="object-cover" />}</span>
                <span className="flex-1 text-sm">{p.productName}</span>
                <Link href={`/conta/avaliar/${p.productId}`} className="btn-outline px-3 py-2 text-xs">Avaliar</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <h2 className="mb-4 font-serif text-2xl">Meus pedidos</h2>
      {orders.length === 0 ? (
        <div className="bg-white p-8 text-center">
          <p className="text-sm">Você ainda não fez pedidos com esta conta.</p>
          <p className="mt-1 text-xs text-bronze">Pedidos feitos sem entrar na conta não aparecem aqui: acompanhe-os em <Link href="/pedidos" className="underline">Acompanhar pedido</Link>.</p>
          <Link href="/produtos" className="btn-gold mt-6">Ver a coleção</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/pedido/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 transition hover:shadow-md">
                <div>
                  <p className="font-semibold">Pedido #{o.number}</p>
                  <p className="text-xs text-bronze">{fmtDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} peça(s){o.trackingCode ? ` · rastreio ${o.trackingCode}` : ""}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-1 text-xs ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                  <span className="font-semibold">{formatBRL(o.totalCents)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AccountShell>
  );
}
