import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Confere o header x-authenticity-token do webhook do PagBank:
 * SHA-256 (hex) de "{token}-{payload}", com o corpo EXATAMENTE como recebido (sem reformatar).
 */
export function verifyPagBankSignature(rawBody: string, header: string | null, token: string): boolean {
  if (!header || !token) return false;
  const expected = Buffer.from(createHash("sha256").update(`${token}-${rawBody}`, "utf8").digest("hex"));
  const got = Buffer.from(header.trim().toLowerCase());
  return expected.length === got.length && timingSafeEqual(expected, got);
}
