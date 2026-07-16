import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { copy } from "@/content/copy";

export function Pricing() {
  return (
    <Section id="pricing">
      <div className="max-w-sm rounded-lg bg-navy p-8">
        <p className="font-mono text-xs tracking-[0.15em] text-orange">{copy.pricing.label}</p>
        <p className="mt-3 font-display text-4xl font-bold text-paper">
          {copy.pricing.monthly}
          <span className="font-body text-base font-normal text-paper/60">
            {copy.pricing.monthlyPeriod}
          </span>
        </p>
        <p className="mt-1 font-body text-sm text-paper/70">{copy.pricing.yearlyNote}</p>
        <div className="mt-6">
          <Button href={copy.pricing.ctaHref} variant="secondary">
            {copy.pricing.ctaLabel}
          </Button>
        </div>
      </div>
    </Section>
  );
}
