"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { SETTING_KEYS } from "@/modules/settings/service";
import { done, type ActionState } from "@/lib/action-state";

export async function saveSettings(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  for (const key of SETTING_KEYS) {
    if (!f.has(key)) continue;
    const value = String(f.get(key) ?? "").trim().slice(0, 20000);
    if (value) await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
    else await prisma.setting.deleteMany({ where: { key } });
  }
  revalidatePath("/", "layout");
  return done("Configurações salvas.");
}
