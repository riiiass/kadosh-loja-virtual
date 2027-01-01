/**
 * Tabelas do backup, na ordem em que podem ser restauradas (quem é referenciado vem antes).
 * Teste em tests/unit/backup.test.ts garante que nenhuma tabela nova fique de fora.
 */
export const BACKUP_TABLES = [
  "user", "media", "setting", "category", "product", "productImage", "productVariant", "stockMovement",
  "address", "passwordReset", "coupon", "order", "orderItem", "payment", "webhookEvent", "review",
  "banner", "contactMessage", "newsletterSubscriber",
  "employee", "absence", "employeePayment", "productionEntry", "timeEntry",
] as const;
export type BackupTable = (typeof BACKUP_TABLES)[number];

export const BACKUP_VERSION = 1;
export type BackupFile = { version: number; createdAt: string; tables: Record<string, unknown[]> };

/** JSON do backup: datas em ISO, bytes em base64 ({ $bytes }). */
export function encodeBackup(tables: Record<string, unknown[]>, now = new Date()): string {
  return JSON.stringify({ version: BACKUP_VERSION, createdAt: now.toISOString(), tables } satisfies BackupFile, (_k, v) => {
    if (v && typeof v === "object" && (v as { type?: string }).type === "Buffer" && Array.isArray((v as { data?: unknown }).data)) {
      return { $bytes: Buffer.from((v as { data: number[] }).data).toString("base64") };
    }
    if (v instanceof Uint8Array) return { $bytes: Buffer.from(v).toString("base64") };
    return v;
  });
}

/** Nome do arquivo do dia (fuso da loja). */
export const backupKey = (d: Date) => `${new Date(d.getTime() - 3 * 3600_000).toISOString().slice(0, 10)}.json.gz`;
