import { prisma } from "@/lib/prisma";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, hint, input, labelCls } from "@/components/admin/ui";
import { createBanner, deleteBanner, toggleBanner, updateBanner } from "@/modules/admin/banner-actions";

export const metadata = { title: "Banners" };

type B = { id: string; imageUrl: string; placement: "HERO" | "COLLECTION"; title: string; subtitle: string | null; buttonLabel: string | null; href: string; position: number; active: boolean };

const PLACES = { HERO: "Destaque principal (topo da home)", COLLECTION: "Bloco de coleção (faixa “Explore as coleções”)" } as const;

function Fields({ b }: { b?: B }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={labelCls}>Onde aparece
        <select name="placement" defaultValue={b?.placement ?? "HERO"} className={input}>
          {Object.entries(PLACES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label className={labelCls}>Título<input name="title" required maxLength={80} defaultValue={b?.title} className={input} placeholder="Nova coleção Fé" />
        <span className={hint}>Títulos curtos ficam melhores (até 80 caracteres).</span></label>
      <label className={labelCls}>Texto de apoio (opcional)<input name="subtitle" maxLength={200} defaultValue={b?.subtitle ?? ""} className={input} /></label>
      <label className={labelCls}>Texto do botão / rótulo (opcional)<input name="buttonLabel" maxLength={30} defaultValue={b?.buttonLabel ?? ""} className={input} placeholder="Ver coleção" /></label>
      <label className={labelCls}>Link<input name="href" required defaultValue={b?.href ?? "/produtos"} className={input} />
        <span className={hint}>Endereço da loja, ex.: /produtos?categoria=feminino</span></label>
      <label className={labelCls}>Ordem<input name="position" type="number" min={0} max={999} defaultValue={b?.position ?? 0} className={input} />
        <span className={hint}>Menor número aparece primeiro.</span></label>
      <label className={labelCls}>{b ? "Trocar imagem (opcional)" : "Imagem"}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!b} className={input} />
        <span className={hint}>JPG, PNG ou WebP até 3 MB. Destaque: horizontal (ex.: 1920×1080). Coleção: vertical (ex.: 1080×1350).</span></label>
      <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} /> Ativo (aparece na loja)</label>
    </div>
  );
}

export default async function BannersPage() {
  const banners = await prisma.banner.findMany({ orderBy: [{ placement: "asc" }, { position: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <PageHeader title="Banners" subtitle="Imagens e textos da página inicial. Sem banner ativo, a loja mostra a arte padrão (peixe dourado)." />
      <Card title="Novo banner">
        <ActionForm action={createBanner} className="space-y-4" submit="Criar banner"><Fields /></ActionForm>
      </Card>
      {(["HERO", "COLLECTION"] as const).map((place) => {
        const list = banners.filter((b) => b.placement === place);
        return (
          <Card key={place} title={PLACES[place]}>
            {place === "HERO" && <p className={`${hint} mb-4`}>A loja usa o primeiro destaque ativo (menor ordem).</p>}
            {list.length === 0 && <p className="text-sm text-adm-muted">Nenhum banner aqui ainda.</p>}
            <ul className="space-y-6">
              {list.map((b) => (
                <li key={b.id} className="grid gap-4 border-t border-adm-line/10 pt-6 first:border-0 first:pt-0 lg:grid-cols-[220px_1fr]">
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.imageUrl} alt="" className={`w-full rounded-xl object-cover ${place === "HERO" ? "aspect-video" : "aspect-[4/5]"} ${b.active ? "" : "opacity-40 grayscale"}`} />
                    <p className="mt-2 text-xs text-adm-muted">{b.active ? "Ativo" : "Desativado"} · ordem {b.position}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <ActionForm action={toggleBanner} submit={b.active ? "Desativar" : "Ativar"} variant="ghost"><input type="hidden" name="id" value={b.id} /></ActionForm>
                      <ActionForm action={deleteBanner} submit="Excluir" variant="danger" confirm="Excluir este banner e a imagem?"><input type="hidden" name="id" value={b.id} /></ActionForm>
                    </div>
                  </div>
                  <ActionForm action={updateBanner} className="space-y-4" submit="Salvar alterações">
                    <input type="hidden" name="id" value={b.id} /><Fields b={b} />
                  </ActionForm>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </>
  );
}
