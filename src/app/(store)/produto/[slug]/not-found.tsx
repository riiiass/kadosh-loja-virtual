import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Produto não encontrado</h1>
      <p className="mt-3 text-sm text-bronze">Ele pode ter sido removido ou o endereço está incorreto.</p>
      <Link href="/produtos" className="btn-gold mt-8">Ver todos os produtos</Link>
    </div>
  );
}
