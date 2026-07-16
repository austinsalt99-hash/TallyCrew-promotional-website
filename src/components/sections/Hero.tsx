import { copy } from "@/content/copy";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <Section className="pt-28 pb-24">
      <p className="font-mono text-xs tracking-[0.2em] text-steel">{copy.hero.eyebrow}</p>
      <h1 className="mt-4 font-display text-5xl font-bold leading-tight text-ink sm:text-6xl">
        {copy.hero.headline}
        <span className="text-orange">{copy.hero.headlineAccent}</span>
      </h1>
      <p className="mt-6 max-w-xl font-body text-base text-steel">{copy.hero.subhead}</p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button href={copy.hero.ctaHref}>{copy.hero.ctaLabel}</Button>
        <span className="font-body text-sm text-steel">{copy.hero.ctaNote}</span>
      </div>
    </Section>
  );
}
