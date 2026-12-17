import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings, POLICIES } from "@/modules/settings/service";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = POLICIES[(await params).slug];
  return { title: p?.title ?? "Política", robots: { index: false } };
}

export default async function Policy({ params }: Props) {
  const policy = POLICIES[(await params).slug];
  if (!policy) notFound();
  const text = (await getSettings())[policy.key];
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="section-title mb-8">{policy.title}</h1>
      {text ? <div className="space-y-4 text-sm leading-relaxed">{text.split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
        : <p className="border border-bronze/40 p-8 text-center text-sm text-bronze">Conteúdo em elaboração.</p>}
    </div>
  );
}
