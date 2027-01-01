import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { runBackup } from "@/modules/backup/service";

export const maxDuration = 60;

/** Backup diário do banco (função agendada do Netlify). Protegido por CRON_SECRET. */
export async function GET(req: Request) {
  if (!env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  return NextResponse.json(await runBackup());
}
