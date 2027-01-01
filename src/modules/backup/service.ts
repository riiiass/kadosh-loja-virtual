/**
 * Backup diário do banco, guardado no Netlify Blobs (armazenamento privado do site — não é público).
 * Disparado pela função agendada netlify/functions/daily-backup.mts e pelo botão do painel.
 * Fotos e atestados que já estão no Blobs não entram (ficam guardados lá mesmo); os registros deles entram.
 */
import { gzipSync } from "node:zlib";
import { getStore } from "@netlify/blobs";
import { prisma } from "@/lib/prisma";
import { usesBlobs } from "@/lib/storage";
import { BACKUP_TABLES, backupKey, encodeBackup } from "./tables";

const STORE = "kadosh-backups";
export const KEEP_DAYS = 30;
const store = () => getStore(STORE);

type Delegate = { findMany: (args?: object) => Promise<unknown[]> };

export async function runBackup(now = new Date()) {
  if (!usesBlobs()) throw new Error("Backup automático só funciona no Netlify (Blobs).");
  const tables: Record<string, unknown[]> = {};
  for (const t of BACKUP_TABLES) tables[t] = await (prisma[t] as unknown as Delegate).findMany();
  const gz = gzipSync(encodeBackup(tables, now));
  const key = backupKey(now);
  await store().set(key, gz.buffer.slice(gz.byteOffset, gz.byteOffset + gz.byteLength) as ArrayBuffer, {
    metadata: { createdAt: now.toISOString(), size: gz.byteLength, rows: Object.values(tables).reduce((s, r) => s + r.length, 0) },
  });
  // mantém só os últimos KEEP_DAYS dias
  const keys = (await store().list()).blobs.map((b) => b.key).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) await store().delete(old);
  return { key, size: gz.byteLength };
}

export async function listBackups() {
  if (!usesBlobs()) return [];
  const { blobs } = await store().list();
  const rows = await Promise.all(blobs.map(async (b) => ({ key: b.key, meta: (await store().getMetadata(b.key))?.metadata as { createdAt?: string; size?: number; rows?: number } | undefined })));
  return rows.sort((a, b) => b.key.localeCompare(a.key));
}

export async function getBackup(key: string) {
  if (!/^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(key)) return null;
  return store().get(key, { type: "arrayBuffer" });
}
