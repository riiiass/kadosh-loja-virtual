"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { done, fail, type ActionState } from "@/lib/action-state";
import { runBackup } from "./service";

export async function backupNow(_: ActionState): Promise<ActionState> {
  await requireAdmin();
  try {
    const r = await runBackup();
    revalidatePath("/admin/backups");
    return done(`Backup feito (${Math.round(r.size / 1024)} KB).`);
  } catch (e) {
    console.error("[backup]", e);
    return fail(e instanceof Error ? e.message : "Não foi possível fazer o backup.");
  }
}
