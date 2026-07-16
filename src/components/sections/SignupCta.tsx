import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { copy } from "@/content/copy";

export function SignupCta() {
  return (
    <Section id="signup" className="text-center">
      <h2 className="font-display text-3xl font-bold text-ink">{copy.signupCta.headline}</h2>
      <div className="mt-6 flex justify-center">
        <Button href={copy.signupCta.ctaHref}>{copy.signupCta.ctaLabel}</Button>
      </div>
    </Section>
  );
}
