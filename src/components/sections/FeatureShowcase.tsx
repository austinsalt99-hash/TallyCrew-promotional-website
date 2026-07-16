"use client";

import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { copy } from "@/content/copy";
import { VoiceLogDemo } from "@/components/demos/VoiceLogDemo";
import { LogTypesDemo } from "@/components/demos/LogTypesDemo";
import { InvoicingDemo } from "@/components/demos/InvoicingDemo";
import { JobLinkingDemo } from "@/components/demos/JobLinkingDemo";

const DEMO_COMPONENTS = {
  voice: VoiceLogDemo,
  "log-types": LogTypesDemo,
  invoicing: InvoicingDemo,
  "job-linking": JobLinkingDemo,
} as const;

type FeatureId = keyof typeof DEMO_COMPONENTS;

export function FeatureShowcase() {
  const [activeId, setActiveId] = useState<FeatureId>("voice");
  const ActiveDemo = DEMO_COMPONENTS[activeId];

  return (
    <Section id="features">
      <h2 className="font-display text-3xl font-bold text-ink">See it in action</h2>
      <div className="mt-6 flex flex-wrap gap-2">
        {copy.features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => setActiveId(feature.id)}
            className={`rounded-md px-4 py-2 font-body text-sm font-medium ${
              feature.id === activeId ? "bg-navy text-paper" : "bg-white text-steel"
            }`}
          >
            {feature.title}
          </button>
        ))}
      </div>
      <p className="mt-4 max-w-xl font-body text-sm text-steel">
        {copy.features.find((f) => f.id === activeId)?.description}
      </p>
      <div className="mt-6">
        <ActiveDemo />
      </div>
    </Section>
  );
}
