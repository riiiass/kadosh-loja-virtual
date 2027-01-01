import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { BACKUP_TABLES, backupKey, encodeBackup } from "@/modules/backup/tables";

describe("backup", () => {
  it("inclui todas as tabelas do banco", () => {
    const all = Prisma.dmmf.datamodel.models.map((m) => m.name.charAt(0).toLowerCase() + m.name.slice(1)).sort();
    expect([...BACKUP_TABLES].sort()).toEqual(all);
  });
  it("guarda bytes em base64 e datas em ISO", () => {
    const json = JSON.parse(encodeBackup({ media: [{ id: "m", data: Buffer.from("oi"), createdAt: new Date("2027-01-01T00:00:00Z") }] }, new Date("2027-01-02T00:00:00Z")));
    expect(json.tables.media[0].data).toEqual({ $bytes: Buffer.from("oi").toString("base64") });
    expect(json.tables.media[0].createdAt).toBe("2027-01-01T00:00:00.000Z");
    expect(json.version).toBe(1);
  });
  it("nome do arquivo no fuso da loja", () => {
    expect(backupKey(new Date("2027-01-02T02:00:00Z"))).toBe("2027-01-01.json.gz"); // 23h em Fortaleza
    expect(backupKey(new Date("2027-01-02T06:17:00Z"))).toBe("2027-01-02.json.gz");
  });
});
