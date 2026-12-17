import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/store/ContactForm";
import { getSettings } from "@/modules/settings/service";

export const metadata: Metadata = { title: "Contato" };
export const dynamic = "force-dynamic";

export default async function Contact() {
  const s = await getSettings();
  const wa = s.whatsapp.replace(/\D/g, "");
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-14 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="section-title mb-2">Fale conosco</h1>
        <p className="mb-8 text-sm text-bronze">Dúvidas, sugestões ou parcerias? Escreva para nós.</p>
        <ContactForm />
      </div>
      <aside className="space-y-6 text-sm">
        {s.contactEmail && <p className="flex items-start gap-3"><Mail className="mt-0.5 text-gold" size={18} /><span><strong>E-mail</strong><br /><a href={`mailto:${s.contactEmail}`} className="underline">{s.contactEmail}</a></span></p>}
        {wa && <p className="flex items-start gap-3"><MessageCircle className="mt-0.5 text-gold" size={18} /><span><strong>WhatsApp</strong><br />Para tirar dúvidas. Os pedidos são feitos pelo site.<br /><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="underline">Conversar agora</a></span></p>}
      </aside>
    </div>
  );
}
