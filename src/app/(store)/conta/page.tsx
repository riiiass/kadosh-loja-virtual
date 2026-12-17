import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/customer-auth";
import { listCustomerOrders } from "@/modules/account/service";
import { AccountShell } from "@/components/account/AccountShell";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";
import { formatBRL } from "@/lib/utils";
import { fmtDate } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };
type Props = { searchParams: Promise<{ senha?: string }> };

export default async function Conta({ searchParams }: Props) {
  const user = await requireCustomer("/conta");
  const [orders, { senha }] = await Promise.all([listCustomerOrders(user.id), searchParams]);
  return (
    <AccountShell name={user.name}>
      {senha === "ok" && <p role="status" className="mb-6 border border-emerald-700/30 bg-emerald-50 p-3 text-sm text-emerald-800">Senha alterada com sucesso.</p>}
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
