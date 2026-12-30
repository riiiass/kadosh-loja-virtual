import { prisma } from "@/lib/prisma";

export const SETTING_KEYS = [
  "contactEmail", "whatsapp", "instagram", "legalName", "legalDocument", "legalAddress", "lowStockThreshold", "installmentsMax", "productionDays", "aboutText", "salesTargetMonthly",
  "senderName", "senderStreet", "senderNumber", "senderComplement", "senderDistrict", "senderCity", "senderState",
  "policy_privacidade", "policy_trocas", "policy_termos", "policy_entrega", "policy_pagamentos",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
export const POLICIES: Record<string, { key: SettingKey; title: string }> = {
  privacidade: { key: "policy_privacidade", title: "Política de privacidade" },
  trocas: { key: "policy_trocas", title: "Trocas e devoluções" },
  termos: { key: "policy_termos", title: "Termos de uso" },
  entrega: { key: "policy_entrega", title: "Política de entrega" },
  pagamentos: { key: "policy_pagamentos", title: "Política de pagamentos" },
};

export async function getSettings(): Promise<Record<SettingKey, string>> {
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ""])) as Record<SettingKey, string>;
  try {
    const rows = await prisma.setting.findMany();
    for (const r of rows) if ((SETTING_KEYS as readonly string[]).includes(r.key)) out[r.key as SettingKey] = r.value;
  } catch { /* banco indisponível: usa vazios */ }
  return out;
}

/** Parcelamento máximo no cartão, igual ao configurado na conta PagBank. null = não informado (o site não mostra número). */
export const installmentsMax = (s: Record<SettingKey, string>) => {
  const n = parseInt(s.installmentsMax, 10);
  return Number.isInteger(n) && n >= 1 && n <= 24 ? n : null;
};
/** Texto do parcelamento (nunca promete "sem juros": o juro segue o padrão do PagBank). */
export const installmentsLabel = (max: number | null) => (max && max > 1 ? `Parcele em até ${max}x no cartão` : "Parcele no cartão de crédito");

export const lowStockThreshold = (s: Record<SettingKey, string>) => {
  const n = parseInt(s.lowStockThreshold, 10);
  return Number.isFinite(n) && n >= 0 ? n : 5;
};

/** Dias úteis para estampar sob encomenda (pedido da Bre: até 3). Vazio = 3. */
export const DEFAULT_PRODUCTION_DAYS = 3;
export const productionDays = (s: Record<string, string>) => {
  const raw = (s.productionDays ?? "").trim();
  if (raw === "") return DEFAULT_PRODUCTION_DAYS;
  const n = parseInt(raw, 10);
  return Number.isInteger(n) && n >= 0 && n <= 30 ? n : DEFAULT_PRODUCTION_DAYS;
};
