import { Hero } from "@/components/store/Hero";
import { Ticker } from "@/components/store/Ticker";
import { ScrollShowcase } from "@/components/motion/ScrollShowcase";
import { HorizontalCollections } from "@/components/motion/HorizontalCollections";
import { FeaturedProducts } from "@/components/store/FeaturedProducts";
import { WholesaleScroll } from "@/components/motion/WholesaleScroll";
import { Manifesto } from "@/components/motion/Manifesto";
import { Benefits } from "@/components/store/Benefits";
import { NewsletterForm } from "@/components/store/NewsletterForm";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <ScrollShowcase />
      <HorizontalCollections />
      <FeaturedProducts />
      <WholesaleScroll />
      <Manifesto />
      <Benefits />
      <NewsletterForm />
    </>
  );
}
