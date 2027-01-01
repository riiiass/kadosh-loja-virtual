/**
 * Restaura um backup diário (baixado em /admin/backups) num banco VAZIO.
 * Uso (PowerShell), sempre numa branch NOVA do Neon, nunca direto na produção:
 *   $env:DATABASE_URL="conexão-da-branch-nova"; npx prisma migrate deploy
 *   $env:DATABASE_URL="conexão-da-branch-nova"; npx tsx scripts/restaurar-backup.ts caminho\kadosh-backup-AAAA-MM-DD.json.gz
 * Recusa rodar se o banco de destino já tiver usuários (proteção contra sobrescrever dados).
 */
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Prisma, PrismaClient } from "@prisma/client";
import { BACKUP_TABLES, type BackupFile } from "../src/modules/backup/tables";

const file = process.argv[2];
if (!file) { console.error("Informe o arquivo do backup."); process.exit(1); }
const prisma = new PrismaClient();

const models = Object.fromEntries(Prisma.dmmf.datamodel.models.map((m) => [m.name.charAt(0).toLowerCase() + m.name.slice(1), m]));

function revive(table: string, row: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const f of models[table].fields) {
    if (f.kind === "object" || !(f.name in row)) continue;
    const v = row[f.name];
    if (v === null) out[f.name] = null;
    else if (f.type === "DateTime") out[f.name] = new Date(v as string);
    else if (f.type === "Bytes") out[f.name] = Buffer.from((v as { $bytes: string }).$bytes, "base64");
    else out[f.name] = v;
  }
  return out;
}

async function main() {
  const backup = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")) as BackupFile;
  if ((await prisma.user.count()) > 0) throw new Error("O banco de destino não está vazio. Use uma branch nova do Neon.");
  console.log(`Backup de ${backup.createdAt}`);
  for (const t of BACKUP_TABLES) {
    const rows = (backup.tables[t] ?? []).map((r) => revive(t, r as Record<string, unknown>));
    for (let i = 0; i < rows.length; i += 500) {
      await (prisma[t] as unknown as { createMany: (a: { data: unknown[] }) => Promise<unknown> }).createMany({ data: rows.slice(i, i + 500) });
    }
    console.log(`  ${t}: ${rows.length}`);
  }
  console.log("Pronto. Confira os dados antes de trocar qualquer conexão.");
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
