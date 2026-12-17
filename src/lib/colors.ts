const HEX: Record<string, string> = {
  preto: "#080808", branco: "#FFFFFF", bege: "#D9C3A0", marinho: "#14213D", "verde militar": "#3B4A2F",
};
export const colorHex = (name: string) => HEX[name.trim().toLowerCase()] ?? "#8C7655";

const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "XG"];
const idx = (s: string) => (SIZE_ORDER.indexOf(s) < 0 ? 99 : SIZE_ORDER.indexOf(s));
export const sortSizes = (sizes: string[]) => [...sizes].sort((a, b) => idx(a) - idx(b));
