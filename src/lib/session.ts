/** Sessão assinada (HMAC-SHA256) via Web Crypto: funciona no middleware (edge) e no servidor. */
export const SESSION_COOKIE = "kadosh_admin";
export const SESSION_TTL = 60 * 60 * 24 * 7; // 7 dias

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET ausente ou curto demais (use ao menos 32 caracteres).");
  return s;
}
const toB64 = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s: string) => {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b + "=".repeat((4 - (b.length % 4)) % 4)), (c) => c.charCodeAt(0));
};
const key = () => crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function createSessionToken(uid: string): Promise<string> {
  const payload = toB64(enc.encode(JSON.stringify({ uid, exp: Math.floor(Date.now() / 1000) + SESSION_TTL })));
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${toB64(sig)}`;
}

export async function verifySessionToken(token?: string): Promise<{ uid: string } | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    if (!(await crypto.subtle.verify("HMAC", await key(), fromB64(sig), enc.encode(payload)))) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64(payload)));
    if (typeof data.uid !== "string" || data.exp < Date.now() / 1000) return null;
    return { uid: data.uid };
  } catch {
    return null;
  }
}
