"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCustomer } from "@/lib/customer-auth";
import { requireAdmin } from "@/lib/auth";
import { rateLimitKey } from "@/lib/rate-limit";
import { saveMedia, deleteMedia } from "@/lib/storage";
import { detectMime, MAX_UPLOAD } from "@/lib/media";
import { done, fail, type ActionState } from "@/lib/action-state";
import { publicAuthorName, validateReview } from "./rules";
import { deliveredOrderWith } from "./service";

export async function submitReview(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireCustomer("/conta");
  if (!rateLimitKey(`review:${user.id}`, 10, 60 * 60_000)) return fail("Muitas tentativas. Tente de novo mais tarde.");
  const productId = String(form.get("productId") ?? "");
  const rating = Number(form.get("rating"));
  const text = String(form.get("text") ?? "");
  const err = validateReview(rating, text);
  if (err) return fail(err);

  const order = await deliveredOrderWith(user.id, productId);
  if (!order) return fail("Você pode avaliar esta peça depois que o pedido for entregue.");
  if (await prisma.review.findUnique({ where: { userId_productId: { userId: user.id, productId } } })) return fail("Você já avaliou esta peça.");

  let mediaId: string | null = null;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_UPLOAD) return fail("Foto acima de 3 MB.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = detectMime(bytes);
    if (!mime) return fail("A foto precisa ser JPG, PNG ou WebP.");
    mediaId = (await saveMedia(bytes, mime)).id;
  }

  try {
    await prisma.review.create({ data: { productId, userId: user.id, orderId: order.id, authorName: publicAuthorName(user.name), rating, text: text.trim(), mediaId } });
  } catch (e) {
    await deleteMedia([mediaId]);
    throw e;
  }
  redirect("/conta?avaliacao=ok");
}

// ---------- painel ----------

export async function moderateReview(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const op = String(form.get("op") ?? "");
  const r = await prisma.review.findUnique({ where: { id }, select: { id: true, mediaId: true, product: { select: { slug: true } } } });
  if (!r) return fail("Avaliação não encontrada.");
  if (op === "approve") await prisma.review.update({ where: { id }, data: { status: "APPROVED" } });
  else if (op === "reject") await prisma.review.update({ where: { id }, data: { status: "REJECTED" } });
  else if (op === "delete") { await prisma.review.delete({ where: { id } }); await deleteMedia([r.mediaId]); }
  else return fail("Ação inválida.");
  revalidatePath("/admin/avaliacoes");
  revalidatePath(`/produto/${r.product.slug}`);
  return done(op === "approve" ? "Avaliação publicada na loja." : op === "reject" ? "Avaliação recusada (não aparece na loja)." : "Avaliação excluída.");
}
