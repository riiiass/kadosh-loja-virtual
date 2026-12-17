const dev = process.env.NODE_ENV !== "production";

// CSP: o Next injeta scripts/estilos inline, por isso 'unsafe-inline'. Fontes são auto-hospedadas (next/font).
// connect-src inclui o ViaCEP (preenchimento automático do endereço no checkout).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://viacep.com.br${dev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // fotos vêm de /api/media (Netlify Blobs ou banco); o next/image gera os tamanhos responsivos
  images: { localPatterns: [{ pathname: "/api/media/**" }, { pathname: "/img/**" }], formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  // atestados (até 3 MB) são enviados por Server Action; o padrão é 1 MB
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
      ],
    }];
  },
};
export default nextConfig;
