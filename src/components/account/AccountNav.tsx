"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, MapPin, UserRound } from "lucide-react";

const LINKS = [
  { href: "/conta", label: "Meus pedidos", icon: Package },
  { href: "/conta/enderecos", label: "Endereços", icon: MapPin },
  { href: "/conta/dados", label: "Meus dados", icon: UserRound },
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Minha conta">
      <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <li key={href} className="shrink-0">
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 border px-4 py-2.5 text-sm transition lg:border-0 lg:border-l-2 ${active ? "border-gold bg-white font-semibold" : "border-ink/15 hover:bg-white/60 lg:border-transparent"}`}>
                <Icon size={16} className="text-gold" /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
