import { describe, expect, it } from "vitest";
import { productBadges } from "@/modules/products/badges";

const now = new Date("2026-12-17T12:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

describe("selos de produto", () => {
  it("novo até 30 dias", () => {
    expect(productBadges({ createdAt: daysAgo(3), available: 50 }, { now }).map((b) => b.label)).toEqual(["Novo"]);
    expect(productBadges({ createdAt: daysAgo(31), available: 50 }, { now })).toEqual([]);
  });
  it("últimas unidades pelo limite de estoque baixo", () => {
    expect(productBadges({ createdAt: daysAgo(60), available: 3 }, { now, lowStock: 5 }).map((b) => b.label)).toEqual(["Últimas unidades"]);
    expect(productBadges({ createdAt: daysAgo(60), available: 6 }, { now, lowStock: 5 })).toEqual([]);
  });
  it("esgotado anula os outros selos", () => {
    expect(productBadges({ createdAt: daysAgo(1), available: 0 }, { now }).map((b) => b.label)).toEqual(["Esgotado"]);
  });
});
