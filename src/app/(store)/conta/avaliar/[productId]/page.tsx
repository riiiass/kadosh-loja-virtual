import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireCustomer } from "@/lib/customer-auth";
import { AccountShell } from "@/components/account/AccountShell";
import { StoreForm, field } from "@/components/account/StoreForm";
import { StarInput } from "@/components/reviews/Stars";
import { submitReview } from "@/modules/reviews/actions";
import { deliveredOrderWith } from "@/modules/reviews/service";
import { REVIEW_TEXT_MAX, REVIEW_TEXT_MIN } from "@/modules/reviews/rules";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Avaliar peça", robots: { index: false } };
type Props = { params: Promise<{ productId: string }> };

export default async function Avaliar({ params }: Props) {
  const { productId } = await params;
  const user = await requireCustomer(`/conta/avaliar/${productId}`);
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, name: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } } });
  if (!product) notFound();
  const [order, existing] = await Promise.all([
    deliveredOrderWith(user.id, productId),
    prisma.review.findUnique({ where: { userId_productId: { userId: user.id, productId } }, select: { status: true } }),
  ]);

  return (
    <AccountShell name={user.name}>
      <h2 className="mb-6 font-serif text-2xl">Avaliar peça</h2>
      <div className="mb-6 flex items-center gap-4 bg-white p-4">
        <span className="relative h-20 w-20 shrink-0 bg-bone">{product.images[0] && <Image src={product.images[0].url} alt="" fill sizes="80px" className="object-cover" />}</span>
        <p className="font-semibold">{product.name}</p>
      </div>
      {existing ? (
        <p className="bg-white p-6 text-sm">Você já avaliou esta peça{existing.status === "PENDING" ? ": sua avaliação aparece na loja assim que for aprovada." : "."} Obrigada!</p>
      ) : !order ? (
        <p className="bg-white p-6 text-sm">Você poderá avaliar esta peça depois que o pedido for entregue.</p>
      ) : (
        <StoreForm action={submitReview} submit="Enviar avaliação" className="space-y-5 bg-white p-6">
          <input type="hidden" name="productId" value={product.id} />
          <fieldset>
            <legend className="text-sm">Sua nota</legend>
            <StarInput name="rating" />
          </fieldset>
          <label className="block text-sm">O que você achou da peça?
            <textarea name="text" required minLength={REVIEW_TEXT_MIN} maxLength={REVIEW_TEXT_MAX} rows={5} className={field} placeholder="Tecido, caimento, estampa, tamanho…" />
          </label>
          <label className="block text-sm">Foto (opcional)
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className={`${field} file:mr-3 file:border-0 file:bg-bone file:px-3 file:py-1`} />
            <span className="mt-1 block text-xs text-bronze">JPG, PNG ou WebP até 3 MB.</span>
          </label>
          <p className="text-xs text-bronze">Sua avaliação aparece com seu primeiro nome e a inicial do sobrenome, depois de aprovada pela loja.</p>
        </StoreForm>
      )}
    </AccountShell>
  );
}
