import { describe, expect, it } from "vitest";
import { imagesForColor } from "@/modules/products/images";

const imgs = [
  { url: "preto.webp", color: "Preto" },
  { url: "azul.webp", color: "Azul" },
  { url: "detalhe.webp", color: null },
  { url: "nude.webp", color: "Nude" },
];

describe("fotos por cor", () => {
  it("mostra a foto da cor escolhida e depois as fotos gerais", () => {
    expect(imagesForColor(imgs, "Nude").map((i) => i.url)).toEqual(["nude.webp", "detalhe.webp"]);
    expect(imagesForColor(imgs, "azul").map((i) => i.url)).toEqual(["azul.webp", "detalhe.webp"]);
  });
  it("cor sem foto própria mostra todas", () => {
    expect(imagesForColor(imgs, "Branco")).toHaveLength(4);
    expect(imagesForColor(imgs, "")).toHaveLength(4);
  });
});
