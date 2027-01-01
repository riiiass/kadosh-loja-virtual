"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, Image as ImageIcon, LayoutDashboard, Mail, Scissors, Settings, Shirt, ShoppingBag, Star, Tags, Ticket, Users, DatabaseBackup } from "lucide-react";

const items = [
  { href: "/admin", label: "Painel", icon: LayoutDashboard, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag, badge: true },
  { href: "/admin/produtos", label: "Produtos", icon: Shirt },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/estoque", label: "Estoque", icon: Boxes },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/cupons", label: "Cupons", icon: Ticket },
  { href: "/admin/avaliacoes", label: "Avaliações", icon: Star },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/funcionarios", label: "Funcionários", icon: Scissors },
  { href: "/admin/mensagens", label: "Mensagens", icon: Mail },
  { href: "/admin/backups", label: "Backups", icon: DatabaseBackup },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function AdminNav({ toShip }: { toShip: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Painel" className="space-y-0.5">
      {items.map(({ href, label, icon: Icon, exact, badge }) => {
        const active = exact ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${active
              ? "bg-gradient-to-r from-[#C9A15A] to-[#E3C27A] font-semibold text-ink shadow-md"
              : "text-bone/70 hover:bg-white/5 hover:text-bone"}`}>
            <Icon size={17} />{label}
            {badge && toShip > 0 && (
              <span className={`ml-auto rounded-full px-2 text-[11px] font-bold ${active ? "bg-ink text-gold" : "bg-gold text-ink"}`} aria-label={`${toShip} a enviar`}>{toShip}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
