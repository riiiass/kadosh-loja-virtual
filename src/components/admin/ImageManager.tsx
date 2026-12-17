"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { ActionForm } from "./ActionForm";
import { makeCover, removeImage, setImageColor } from "@/modules/admin/product-actions";

type Img = { id: string; url: string; color: string | null };

/** Reduz a foto no navegador (máx. 1600 px, WebP) antes de enviar: mais rápido e economiza espaço. */
async function prepare(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/webp", 0.86));
    if (blob && blob.size < file.size) return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch { /* usa o original */ }
  return file;
}

export function ImageManager({ productId, images, colors = [] }: { productId: string; images: Img[]; colors?: string[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError("");
    for (const f of Array.from(files)) {
      const body = new FormData();
      body.append("file", await prepare(f));
      body.append("productId", productId);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) { setError((await res.json().catch(() => ({}))).error || "Falha no envio."); break; }
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  return (
    <div>
      <ul className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.id} className="border border-adm-line/10">
            <div className="relative aspect-square bg-adm-surface2"><img src={img.url} alt="" className="h-full w-full object-cover" />{i === 0 && <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold">Capa</span>}</div>
            {colors.length > 0 && (
              <ActionForm action={setImageColor} submit="Salvar cor" variant="ghost" className="flex flex-wrap items-center gap-2 border-b border-adm-line/10 p-2">
                <input type="hidden" name="imageId" value={img.id} />
                <label className="flex-1 text-xs text-adm-muted">Cor da foto
                  <select name="color" defaultValue={img.color ?? ""} className="mt-1 w-full rounded-lg border border-adm-line/10 bg-adm-surface2 px-2 py-1.5 text-sm text-adm-text">
                    <option value="">Todas as cores</option>
                    {colors.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              </ActionForm>
            )}
            <div className="flex items-center justify-between gap-2 p-2">
              {i !== 0 ? <ActionForm action={makeCover} submit="Usar como capa" variant="ghost"><input type="hidden" name="imageId" value={img.id} /></ActionForm> : <span />}
              <ActionForm action={removeImage} submit="Remover" variant="danger" confirm="Remover esta foto?"><input type="hidden" name="imageId" value={img.id} /></ActionForm>
            </div>
          </li>
        ))}
      </ul>
      {images.length === 0 && <p className="mb-4 text-sm text-adm-muted">Nenhuma foto ainda. A primeira foto vira a capa do produto.</p>}
      <label className="inline-flex cursor-pointer items-center gap-2 border border-dashed border-adm-line/30 rounded-xl px-5 py-3 text-sm transition hover:border-gold hover:bg-adm-surface2">
        <Upload size={16} /> {busy ? "Enviando…" : "Adicionar fotos (JPG, PNG ou WebP)"}
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="sr-only" onChange={(e) => upload(e.target.files)} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
