const HEX: Record<string, string> = {
  preto: "#080808", branco: "#FFFFFF", bege: "#D9C3A0", marinho: "#14213D", "verde militar": "#3B4A2F",
  "off-white": "#F5F1E8", "off white": "#F5F1E8", cinza: "#8A8A8A", "cinza mescla": "#A7A7A2", vinho: "#5E1A24",
  azul: "#1A2747", "azul marinho": "#14213D", verde: "#3E6B48", rosa: "#E3B7BE", nude: "#E3BE9A", caramelo: "#A8693A",
  marrom: "#5B3A29", amarelo: "#E2B93B", vermelho: "#A3242C", lilás: "#B9A2C9", dourado: "#C9A15A",
};
export const colorHex = (name: string) => HEX[name.trim().toLowerCase()] ?? "#8C7655";

const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "XG"];
const idx = (s: string) => (SIZE_ORDER.indexOf(s) < 0 ? 99 : SIZE_ORDER.indexOf(s));
export const sortSizes = (sizes: string[]) => [...sizes].sort((a, b) => idx(a) - idx(b));
