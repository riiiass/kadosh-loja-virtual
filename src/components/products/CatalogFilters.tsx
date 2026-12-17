"use client";
import { useRef } from "react";
import { SlidersHorizontal } from "lucide-react";
import { colorHex, sortSizes } from "@/lib/colors";
import type { CatalogFilters as Filters } from "@/modules/products/params";

type Props = {
  options: { categories: { slug: string; name: string }[]; sizes: string[]; colors: string[] };
  current: Filters;
};

const ORDERS = [
  ["recentes", "Mais recentes"], ["menor", "Menor preço"], ["maior", "Maior preço"], ["vendidos", "Mais vendidos"],
] as const;

/** Formulário GET: cada mudança recarrega a lista com a URL atualizada (compartilhável). */
export function CatalogFilters({ options, current }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const submit = () => form.current?.requestSubmit();
  const group = "mb-6 border-b border-ink/10 pb-6";
  const legend = "mb-3 text-sm font-semibold";

  return (
    <details open className="group lg:[&>summary]:hidden lg:open:block" >
      <summary className="mb-4 flex cursor-pointer list-none items-center gap-2 text-sm font-semibold lg:hidden">
        <SlidersHorizontal size={16} /> Filtrar e ordenar
      </summary>
      <form ref={form} action="/produtos" method="get" onChange={submit}>
        <input type="hidden" name="busca" value={current.busca ?? ""} />
        <fieldset className={group}>
          <legend className={legend}>Ordenar por</legend>
          <select name="ordem" defaultValue={current.ordem} className="w-full border border-ink/20 bg-white px-3 py-2 text-sm">
            {ORDERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </fieldset>

        <fieldset className={group}>
          <legend className={legend}>Categoria</legend>
          <label className="mb-2 flex items-center gap-2 text-sm"><input type="radio" name="categoria" value="" defaultChecked={!current.categoria} /> Todos</label>
          {options.categories.map((c) => (
            <label key={c.slug} className="mb-2 flex items-center gap-2 text-sm">
              <input type="radio" name="categoria" value={c.slug} defaultChecked={current.categoria === c.slug} /> {c.name}
            </label>
          ))}
        </fieldset>

        <fieldset className={group}>
          <legend className={legend}>Tamanho</legend>
          <div className="flex flex-wrap gap-2">
            {sortSizes(options.sizes).map((s) => (
              <label key={s} className="cursor-pointer">
                <input type="checkbox" name="tamanho" value={s} defaultChecked={current.tamanho.includes(s)} className="peer sr-only" />
                <span className="inline-block min-w-10 border border-ink/25 px-3 py-2 text-center text-xs transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-gold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-gold">{s}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={group}>
          <legend className={legend}>Cor</legend>
          <div className="flex flex-wrap gap-3">
            {options.colors.map((c) => (
              <label key={c} className="cursor-pointer" title={c}>
                <input type="checkbox" name="cor" value={c} defaultChecked={current.cor.includes(c)} className="peer sr-only" />
                <span className="block h-7 w-7 rounded-full border border-ink/25 ring-offset-2 transition peer-checked:ring-2 peer-checked:ring-gold peer-focus-visible:ring-2" style={{ background: colorHex(c) }} />
                <span className="sr-only">{c}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={group}>
          <legend className={legend}>Faixa de preço (R$)</legend>
          <div className="flex items-center gap-2">
            <input name="min" inputMode="decimal" placeholder="Mín." defaultValue={current.minCents !== undefined ? current.minCents / 100 : ""} className="w-full border border-ink/20 bg-white px-3 py-2 text-sm" aria-label="Preço mínimo" />
            <span>–</span>
            <input name="max" inputMode="decimal" placeholder="Máx." defaultValue={current.maxCents !== undefined ? current.maxCents / 100 : ""} className="w-full border border-ink/20 bg-white px-3 py-2 text-sm" aria-label="Preço máximo" />
          </div>
        </fieldset>

        <label className="mb-6 flex items-center gap-2 text-sm">
          <input type="checkbox" name="disponivel" value="1" defaultChecked={current.disponivel} /> Somente disponíveis
        </label>
        <a href="/produtos" className="text-xs text-bronze underline">Limpar filtros</a>
      </form>
    </details>
  );
}
