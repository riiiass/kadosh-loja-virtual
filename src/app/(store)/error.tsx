"use client";
export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Algo deu errado</h1>
      <p className="mt-3 text-sm text-bronze">Não foi possível carregar esta página. Tente novamente em instantes.</p>
      <button onClick={reset} className="btn-gold mt-8">Tentar novamente</button>
    </div>
  );
}
