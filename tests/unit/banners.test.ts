import { describe, expect, it } from "vitest";
import { parseBannerForm, safeHref } from "@/modules/banners/validation";

describe("banners", () => {
  it("aceita links da loja e https; bloqueia o resto", () => {
    expect(safeHref("/produtos?categoria=feminino")).toBe("/produtos?categoria=feminino");
    expect(safeHref("https://instagram.com/kadosh")).toBe("https://instagram.com/kadosh");
    for (const bad of ["javascript:alert(1)", "//evil.com", "http://site.com", "produtos", "/a b", ""]) expect(safeHref(bad)).toBeNull();
  });

  it("valida o formulário", () => {
    const f = new FormData();
    Object.entries({ placement: "COLLECTION", title: "Feminino", subtitle: "", buttonLabel: "Coleção", href: "/produtos?categoria=feminino", position: "2", active: "on" }).forEach(([k, v]) => f.set(k, v));
    const p = parseBannerForm(f);
    expect(p.success && p.data).toEqual({ placement: "COLLECTION", title: "Feminino", subtitle: null, buttonLabel: "Coleção", href: "/produtos?categoria=feminino", position: 2, active: true });

    f.set("href", "javascript:alert(1)");
    expect(parseBannerForm(f).success).toBe(false);
    f.set("href", "/produtos"); f.set("placement", "OUTRO");
    expect(parseBannerForm(f).success).toBe(false);
  });
});
