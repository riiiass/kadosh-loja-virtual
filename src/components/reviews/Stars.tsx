import { Fragment } from "react";
import { Star } from "lucide-react";

/** Estrelas só de leitura (nota com meia estrela arredondada para baixo). */
export function Stars({ value, size = 14, label }: { value: number; size?: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ?? `${value.toLocaleString("pt-BR")} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} aria-hidden className={i <= Math.round(value) ? "fill-gold text-gold" : "text-ink/25"} />
      ))}
    </span>
  );
}

/** Escolha da nota sem JavaScript: rádios irmãos em ordem inversa (5→1) com flex-row-reverse, então "~" pinta as estrelas à esquerda. */
export function StarInput({ name }: { name: string }) {
  return (
    <div className="mt-2 flex flex-row-reverse justify-end gap-1 [&>input:checked~label_svg]:fill-gold [&>input:checked~label_svg]:text-gold [&>label:hover_svg]:fill-gold/60 [&>label:hover~label_svg]:fill-gold/60 [&>input:focus-visible+label]:outline [&>input:focus-visible+label]:outline-2 [&>input:focus-visible+label]:outline-gold">
      {[5, 4, 3, 2, 1].map((n) => (
        <Fragment key={n}>
          <input type="radio" id={`${name}-${n}`} name={name} value={n} required className="sr-only" />
          <label htmlFor={`${name}-${n}`} className="cursor-pointer p-1" title={`${n} estrela${n > 1 ? "s" : ""}`}>
            <Star size={28} aria-hidden className="text-ink/30 transition" />
            <span className="sr-only">{n} estrela{n > 1 ? "s" : ""}</span>
          </label>
        </Fragment>
      ))}
    </div>
  );
}
