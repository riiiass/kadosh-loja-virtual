/**
 * Limitador simples em memória (por instância). Protege contra abuso básico;
 * em produção com várias instâncias, trocar por um limitador compartilhado (ex.: Upstash). Ver docs/DEPLOYMENT.md.
 */
const hits = new Map<string, number[]>();

export function rateLimit(req: Request, name: string, limit: number, windowMs: number): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length <= limit;
}

/** Versão por chave (ex.: IP + e-mail no login), para uso em Server Actions. */
export function rateLimitKey(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length <= limit;
}
