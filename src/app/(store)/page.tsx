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

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { hero, collections } = await getHomeBanners();
  return (
    <>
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
