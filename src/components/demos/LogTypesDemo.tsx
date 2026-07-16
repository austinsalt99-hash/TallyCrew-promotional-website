"use client";

import { useState } from "react";

interface LogType {
  id: string;
  name: string;
  fields: string[];
}

const PRESET_TYPES: LogType[] = [
  { id: "trucking", name: "Trucking", fields: ["Load number", "Miles driven", "Destination"] },
  { id: "machine-operating", name: "Machine Operating", fields: ["Equipment", "Hours on machine"] },
  { id: "site-cleanup", name: "Site Cleanup", fields: ["Site", "Waste removed (yd³)"] },
];

export function LogTypesDemo() {
  const [activeId, setActiveId] = useState(PRESET_TYPES[0].id);
  const active = PRESET_TYPES.find((t) => t.id === activeId)!;

  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-xl font-bold text-ink">Customizable log types</h3>
      <p className="mt-2 font-body text-sm text-steel">
        Pick a log type your crew uses — see the entry form update instantly.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {PRESET_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveId(type.id)}
            className={`rounded-md px-3 py-1.5 font-mono text-xs ${
              type.id === activeId ? "bg-navy text-paper" : "bg-paper text-steel"
            }`}
          >
            {type.name}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-md bg-paper p-4">
        <p className="font-mono text-xs tracking-wide text-steel">{active.name.toUpperCase()} ENTRY</p>
        <div className="mt-3 space-y-2">
          {active.fields.map((field) => (
            <div key={field}>
              <label className="font-body text-xs text-steel">{field}</label>
              <div className="mt-1 h-9 rounded-md border border-ink/10 bg-white" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
