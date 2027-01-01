import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "@/styles/globals.css";
import { env } from "@/lib/env";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-serif" });
const sans = Jost({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "KADOSH — Moda Cristã", template: "%s | KADOSH" },
  description: "Vista sua fé. Expresse sua essência. Camisetas e blusas cristãs masculinas e femininas.",
  // base das URLs absolutas (Open Graph, canonical) = endereço oficial da loja
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  verification: { google: "NOxlvnV-yqvFNt2jQ5znmPwcLtxVnMdURP0rE3fIv_0" },
  applicationName: "KADOSH",
  openGraph: { type: "website", locale: "pt_BR", siteName: "KADOSH — Moda Cristã", title: "KADOSH — Moda Cristã", description: "Vista sua fé. Expresse sua essência. Camisetas e blusas cristãs." },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
