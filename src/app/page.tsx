import { Hero } from "@/components/sections/Hero";
import { FeatureShowcase } from "@/components/sections/FeatureShowcase";
import { Pricing } from "@/components/sections/Pricing";
import { SignupCta } from "@/components/sections/SignupCta";
import { Faq } from "@/components/sections/Faq";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeatureShowcase />
      <Pricing />
      <SignupCta />
      <Faq />
    </main>
  );
}
