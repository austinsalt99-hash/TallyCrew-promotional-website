"use client";

import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { copy } from "@/content/copy";

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="faq">
      <h2 className="font-display text-3xl font-bold text-ink">Questions, answered</h2>
      <div className="mt-6 divide-y divide-ink/10">
        {copy.faq.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={item.question} className="py-4">
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between text-left font-body text-base font-medium text-ink"
                aria-expanded={isOpen}
              >
                {item.question}
                <span className="font-mono text-steel">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && <p className="mt-2 font-body text-sm text-steel">{item.answer}</p>}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
