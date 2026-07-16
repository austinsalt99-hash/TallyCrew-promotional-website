"use client";

import { useState } from "react";

interface Job {
  id: string;
  title: string;
  date: string;
}

const JOBS: Job[] = [
  { id: "riverside", title: "Riverside — Framing", date: "Mon, Jul 13" },
  { id: "elm", title: "Elm St — Site Cleanup", date: "Tue, Jul 14" },
  { id: "harbor", title: "Harbor Rd — Delivery", date: "Wed, Jul 15" },
];

export function JobLinkingDemo() {
  const [linkedId, setLinkedId] = useState<string | null>(null);
  const linkedJob = JOBS.find((j) => j.id === linkedId);

  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-xl font-bold text-ink">Job linking</h3>
      <p className="mt-2 font-body text-sm text-steel">
        Link today&rsquo;s entry to the job it was actually worked on.
      </p>

      <div className="mt-4 space-y-2">
        {JOBS.map((job) => (
          <button
            key={job.id}
            onClick={() => setLinkedId(job.id)}
            className={`flex w-full items-center justify-between rounded-md border px-4 py-2.5 text-left font-body text-sm ${
              linkedId === job.id
                ? "border-orange bg-orange/10 text-ink"
                : "border-ink/10 bg-white text-steel"
            }`}
          >
            <span>{job.title}</span>
            <span className="font-mono text-xs">{job.date}</span>
          </button>
        ))}
      </div>

      {linkedJob && (
        <p className="mt-4 font-body text-sm text-steel">
          Today&rsquo;s entry is now linked to{" "}
          <span className="font-semibold text-ink">{linkedJob.title}</span>.
        </p>
      )}
    </div>
  );
}
