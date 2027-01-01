import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { getSettings } from "@/modules/settings/service";

const cols = [
  { title: "Institucional", links: [["Sobre a marca", "/sobre"], ["Política de privacidade", "/politicas/privacidade"], ["Trocas e devoluções", "/politicas/trocas"], ["Termos de uso", "/politicas/termos"]] },
  { title: "Ajuda", links: [["Formas de pagamento", "/politicas/pagamentos"], ["Política de entrega", "/politicas/entrega"], ["Minha conta", "/conta"], ["Acompanhar pedido", "/pedidos"], ["Fale conosco", "/contato"]] },
];

export async function Footer() {
  const s = await getSettings();
  const wa = s.whatsapp.replace(/\D/g, "");
  const ig = s.instagram ? (s.instagram.startsWith("http") ? s.instagram : `https://instagram.com/${s.instagram.replace("@", "")}`) : "";
  return (
    <footer className="bg-ink text-bone">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4 lg:px-8">
        <Logo />
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="mb-4 text-sm font-semibold">{c.title}</h3>
            <ul className="space-y-2 text-xs text-bone/80">
              {c.links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-gold">{l}</Link></li>)}
            </ul>
          </div>
        ))}
        <div className="text-xs text-bone/80">
          <h3 className="mb-4 text-sm font-semibold text-bone">KADOSH Moda Cristã</h3>
          <ul className="mb-4 space-y-2">
            {ig && <li><a href={ig} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Instagram</a></li>}
            {wa && <li><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Dúvidas pelo WhatsApp</a></li>}
          </ul>
          <p>© {new Date().getFullYear()} KADOSH. Todos os direitos reservados.</p>
          <p className="mt-3"><Link href="/admin" className="text-bone/50 hover:text-gold">Área administrativa</Link></p>
        </div>
      </div>
      {(s.legalName || s.legalDocument || s.legalAddress || s.contactEmail) && (
        <address className="border-t border-bone/10 px-4 py-5 text-center text-[11px] not-italic leading-relaxed text-bone/60">
          {[s.legalName, s.legalDocument && `${s.legalDocument.replace(/\D/g, "").length > 11 ? "CNPJ" : "CPF"} ${s.legalDocument}`, s.legalAddress].filter(Boolean).join(" · ")}
          {s.contactEmail && <> · <a href={`mailto:${s.contactEmail}`} className="hover:text-gold">{s.contactEmail}</a></>}
        </address>
      )}
    </footer>
  );
}
