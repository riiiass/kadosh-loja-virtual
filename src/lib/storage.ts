/**
 * Armazenamento de arquivos (fotos de produto, banners e atestados).
 *
 * - No Netlify: Netlify Blobs (fora do banco). O Netlify injeta a configuração sozinho no ambiente
 *   (NETLIFY_BLOBS_CONTEXT); não há variável para cadastrar.
 * - Fora do Netlify (PC, CI): os bytes ficam na coluna Media.data, como antes, para o `npm run dev` funcionar sem conta.
 *   `MEDIA_STORAGE=db` força o banco mesmo no Netlify (contingência).
 *
 * Arquivos privados (atestados, LGPD) ficam numa store separada e só saem por /api/media/[id] para a admin logada.
 */
import { getStore } from "@netlify/blobs";
import { prisma } from "@/lib/prisma";

const PUBLIC_STORE = "kadosh-media";
const PRIVATE_STORE = "kadosh-private";

export function usesBlobs(): boolean {
  if (process.env.MEDIA_STORAGE === "db") return false;
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT || (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext);
}

const store = (isPrivate: boolean) => getStore(isPrivate ? PRIVATE_STORE : PUBLIC_STORE);

/** Grava o arquivo e cria o registro Media (só metadados quando vai para o Blobs). */
export async function saveMedia(bytes: Uint8Array, mime: string, opts: { private?: boolean } = {}) {
  const isPrivate = Boolean(opts.private);
  if (!usesBlobs()) {
    return prisma.media.create({ data: { mime, size: bytes.length, data: Buffer.from(bytes), private: isPrivate } });
  }
  const media = await prisma.media.create({ data: { mime, size: bytes.length, private: isPrivate } });
  const key = media.id;
  try {
    // cópia para um ArrayBuffer próprio (o Uint8Array pode ser uma janela de um buffer maior)
    await store(isPrivate).set(key, bytes.slice().buffer, { metadata: { mime } });
  } catch (e) {
    await prisma.media.delete({ where: { id: media.id } }).catch(() => {});
    throw e;
  }
  return prisma.media.update({ where: { id: media.id }, data: { storageKey: key } });
}

type MediaRow = { id: string; data: Uint8Array | null; storageKey: string | null; private: boolean };

/** Lê os bytes: do Blobs se tiver storageKey; senão do banco (arquivos antigos ou ambiente local). */
export async function readMedia(m: MediaRow): Promise<ArrayBuffer | Uint8Array | null> {
  if (m.storageKey) return store(m.private).get(m.storageKey, { type: "arrayBuffer" });
  return m.data;
}

/** Apaga registros Media e os arquivos correspondentes no Blobs. */
export async function deleteMedia(ids: (string | null | undefined)[]) {
  const list = ids.filter((i): i is string => !!i);
  if (!list.length) return;
  const rows = await prisma.media.findMany({ where: { id: { in: list } }, select: { id: true, storageKey: true, private: true } });
  for (const r of rows) {
    if (r.storageKey) await store(r.private).delete(r.storageKey).catch((e) => console.error("[storage] falha ao apagar", r.id, e));
  }
  await prisma.media.deleteMany({ where: { id: { in: list } } });
}
