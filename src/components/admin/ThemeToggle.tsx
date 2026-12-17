"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { THEME_COOKIE } from "@/lib/admin-theme";

/** Alterna claro/escuro do painel. Guarda a escolha em cookie (lido no servidor, sem "piscar"). */
export function ThemeToggle({ initial }: { initial?: "light" | "dark" }) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">(initial ?? "light");

  useEffect(() => {
    if (!initial && window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
  }, [initial]);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    // aplica na hora e grava para o servidor; o refresh evita que a próxima renderização volte ao tema antigo
    document.getElementById("admin-root")?.setAttribute("data-theme", next);
    document.cookie = `${THEME_COOKIE}=${next}; path=/admin; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <button type="button" onClick={toggle} aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"} title={theme === "dark" ? "Tema claro" : "Tema escuro"}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-adm-surface text-adm-text shadow-adm transition hover:text-gold">
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
