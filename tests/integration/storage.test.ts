/**
 * Armazenamento de fotos no Netlify Blobs, com o servidor local do próprio @netlify/blobs
 * (nada vai para a internet). Só roda com TEST_DATABASE_URL (Postgres de teste, nunca o Neon).
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BlobsServer } from "@netlify/blobs/server";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;

describe.skipIf(!url)("armazenamento de mídia", async () => {
  const { prisma } = await import("@/lib/prisma");
  const storage = await import("@/lib/storage");

  const dir = mkdtempSync(path.join(tmpdir(), "kadosh-blobs-"));
  const token = "token-de-teste";
  const server = new BlobsServer({ directory: dir, token });
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

  beforeAll(async () => {
    const { port } = await server.start();
    process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: `http://localhost:${port}`, token, siteID: "site-teste" })).toString("base64");
  });
  afterAll(async () => {
    delete process.env.NETLIFY_BLOBS_CONTEXT;
    await server.stop();
    rmSync(dir, { recursive: true, force: true });
    await prisma.$disconnect();
  });

  it("no Netlify, grava fora do banco, lê de volta e apaga", async () => {
    expect(storage.usesBlobs()).toBe(true);
    const m = await storage.saveMedia(png, "image/png");
    expect(m.storageKey).toBe(m.id);
    expect(m.data).toBeNull();
    expect(new Uint8Array((await storage.readMedia(m)) as ArrayBuffer)).toEqual(png);

    await storage.deleteMedia([m.id]);
    expect(await prisma.media.findUnique({ where: { id: m.id } })).toBeNull();
    expect(await storage.readMedia(m)).toBeNull();
  });

  it("arquivo privado vai para outra store", async () => {
    const m = await storage.saveMedia(png, "image/png", { private: true });
    expect(await storage.readMedia({ ...m, private: false })).toBeNull(); // não existe na store pública
    expect(await storage.readMedia(m)).not.toBeNull();
    await storage.deleteMedia([m.id]);
  });

  it("fora do Netlify (ou MEDIA_STORAGE=db), continua no banco", async () => {
    process.env.MEDIA_STORAGE = "db";
    try {
      const m = await storage.saveMedia(png, "image/png");
      expect(m.storageKey).toBeNull();
      expect(new Uint8Array((await storage.readMedia(m)) as Uint8Array)).toEqual(png);
      await storage.deleteMedia([m.id]);
    } finally {
      delete process.env.MEDIA_STORAGE;
    }
  });
});
