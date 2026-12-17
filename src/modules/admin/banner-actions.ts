"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { detectMime, MAX_UPLOAD } from "@/lib/media";
import { deleteMedia, saveMedia } from "@/lib/storage";
import { parseBannerForm } from "@/modules/banners/validation";
import { done, fail, type ActionState } from "@/lib/action-state";

const refresh = () => { revalidatePath("/admin/banners"); revalidatePath("/"); };

/** Lê e valida a imagem enviada. Retorna null se nenhum arquivo foi escolhido. */
async function readImage(f: FormData): Promise<{ bytes: Uint8Array; mime: string } | { error: string } | null> {
  const file = f.get("image");
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_UPLOAD) return { error: "Imagem acima de 3 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(bytes);
  return mime ? { bytes, mime } : { error: "Use imagens JPG, PNG ou WebP." };
}

export async function createBanner(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = parseBannerForm(f);
  if (!p.success) return fail(p.error.issues[0].message);
  const img = await readImage(f);
  if (!img) return fail("Escolha a imagem do banner.");
  if ("error" in img) return fail(img.error);
  const media = await saveMedia(img.bytes, img.mime);
  await prisma.banner.create({ data: { ...p.data, imageUrl: `/api/media/${media.id}`, mediaId: media.id } });
  refresh();
  return done("Banner criado.");
}

export async function updateBanner(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(f.get("id") ?? "");
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) return fail("Banner não encontrado.");
  const p = parseBannerForm(f);
  if (!p.success) return fail(p.error.issues[0].message);
  const img = await readImage(f);
  if (img && "error" in img) return fail(img.error);
  const media = img ? await saveMedia(img.bytes, img.mime) : null;
  await prisma.banner.update({ where: { id }, data: { ...p.data, ...(media ? { imageUrl: `/api/media/${media.id}`, mediaId: media.id } : {}) } });
  if (media) await deleteMedia([banner.mediaId]); // troca de foto: apaga a antiga
  refresh();
  return done("Banner salvo.");
}

export async function toggleBanner(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const b = await prisma.banner.findUnique({ where: { id: String(f.get("id") ?? "") } });
  if (!b) return fail("Banner não encontrado.");
  await prisma.banner.update({ where: { id: b.id }, data: { active: !b.active } });
  refresh();
  return done(b.active ? "Banner desativado." : "Banner ativado.");
}

export async function deleteBanner(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const b = await prisma.banner.findUnique({ where: { id: String(f.get("id") ?? "") } });
  if (!b) return fail("Banner não encontrado.");
  await prisma.banner.delete({ where: { id: b.id } });
  await deleteMedia([b.mediaId]);
  refresh();
  return done("Banner excluído.");
}
