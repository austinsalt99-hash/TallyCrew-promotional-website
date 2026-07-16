"use client";

import { useState } from "react";

interface LineItem {
  job: string;
  hours: number;
  rate: number;
}

const LINE_ITEMS: LineItem[] = [
  { job: "Riverside — Framing", hours: 24, rate: 45 },
  { job: "Elm St — Site Cleanup", hours: 8, rate: 35 },
  { job: "Harbor Rd — Drive time", hours: 3, rate: 30 },
];

export function InvoicingDemo() {
  const [built, setBuilt] = useState(false);
  const total = LINE_ITEMS.reduce((sum, item) => sum + item.hours * item.rate, 0);

  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-xl font-bold text-ink">Custom invoicing</h3>
      <p className="mt-2 font-body text-sm text-steel">
        Turn a week of logged hours into a client-ready invoice.
      </p>

      {!built && (
        <button
          onClick={() => setBuilt(true)}
          className="mt-4 rounded-md bg-navy px-5 py-2.5 font-body text-sm font-semibold text-paper"
        >
          Build invoice from this week&rsquo;s hours
        </button>
      )}

      {built && (
        <div className="mt-4 rounded-md bg-paper p-4">
          <p className="font-mono text-xs tracking-wide text-steel">INVOICE #1042</p>
          <div className="mt-3 divide-y divide-ink/10">
            {LINE_ITEMS.map((item) => (
              <div key={item.job} className="flex justify-between py-2 font-body text-sm">
                <span className="text-ink">{item.job}</span>
                <span className="text-steel">
                  {item.hours}h &times; ${item.rate} = ${item.hours * item.rate}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between border-t border-ink/10 pt-3 font-display text-lg font-bold text-ink">
            <span>Total</span>
            <span>${total}</span>
          </div>
        </div>
      )}
    </div>
  );
}
