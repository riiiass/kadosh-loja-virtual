import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getBackup } from "@/modules/backup/service";

/** Download de um backup (só a administradora logada). Tem dados de clientes: guarde com cuidado (LGPD). */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const { key } = await params;
  const data = await getBackup(key);
  if (!data) return NextResponse.json({ error: "Backup não encontrado." }, { status: 404 });
  return new Response(data, { headers: { "Content-Type": "application/gzip", "Content-Disposition": `attachment; filename="kadosh-backup-${key}"`, "Cache-Control": "no-store" } });
}
