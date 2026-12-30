import { Hero } from "@/components/store/Hero";
import { Ticker } from "@/components/store/Ticker";
import { ScrollShowcase } from "@/components/motion/ScrollShowcase";
import { HorizontalCollections } from "@/components/motion/HorizontalCollections";
import { FeaturedProducts } from "@/components/store/FeaturedProducts";
import { WholesaleScroll } from "@/components/motion/WholesaleScroll";
import { Manifesto } from "@/components/motion/Manifesto";
import { Benefits } from "@/components/store/Benefits";
import { NewsletterForm } from "@/components/store/NewsletterForm";
import { getHomeBanners } from "@/modules/banners/queries";
import { RackSection } from "@/components/store/RackSection";
import type { Metadata } from "next";
import { absoluteUrl, safeJsonLd, siteUrl } from "@/lib/seo";
import { getSettings } from "@/modules/settings/service";

export const metadata: Metadata = {
  title: { absolute: "KADOSH — Moda Cristã | Camisetas cristãs no varejo e atacado" },
  description: "Camisetas cristãs masculinas, femininas e unissex. Estampas exclusivas, compra no varejo ou no atacado a partir de 10 peças, entrega para todo o Brasil.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ hero, collections }, settings] = await Promise.all([getHomeBanners(), getSettings()]);
  const instagram = settings.instagram ? (settings.instagram.startsWith("http") ? settings.instagram : `https://instagram.com/${settings.instagram.replace(/^@/, "")}`) : null;
  const ld = [
    { "@context": "https://schema.org", "@type": "Organization", name: "KADOSH — Moda Cristã", url: siteUrl(), logo: absoluteUrl("/icon.svg"), ...(instagram ? { sameAs: [instagram] } : {}) },
    { "@context": "https://schema.org", "@type": "WebSite", name: "KADOSH", url: siteUrl() },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(ld) }} />
      <Hero banner={hero} />
      <Ticker />
      <ScrollShowcase />
      <HorizontalCollections banners={collections} />
      <RackSection />
      <FeaturedProducts />
      <WholesaleScroll />
      <Manifesto />
      <Benefits />
      <NewsletterForm />
    </>
  );
}
