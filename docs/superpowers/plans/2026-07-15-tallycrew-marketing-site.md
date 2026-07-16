# TallyCrew Marketing Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the standalone TallyCrew marketing site — a single-page Next.js + Tailwind app with a hero, 4 interactive feature demos (one calling the real Claude API), pricing, sign-up CTA, and FAQ — deployable to Vercel.

**Architecture:** Fully static/client-rendered Next.js App Router site except one serverless route (`/api/demo/voice-log`) that calls the Claude API server-side to power the voice-logging demo. All marketing copy lives in a single content module. Design tokens (colors, fonts) are defined once in Tailwind config and consumed everywhere.

**Tech Stack:** Next.js (App Router) + TypeScript, Tailwind CSS, `@anthropic-ai/sdk`, Vitest (unit tests for pure logic only), deployed on Vercel.

## Global Constraints

- **Git scope for this build only:** the project owner normally handles all git/GitHub activity themselves and asked that this never be touched — but granted a one-time exception for this specific subagent-driven build so implementer subagents can make local commits per task (enabling normal diff-based task review) on an isolated feature branch. **Never run `git push` or any `gh`/GitHub command** — those stay off-limits even under this exception. Do not commit directly to `main`.
- Colors (Tailwind theme, exact hex): navy `#1B2A4A`, orange `#FF6B1A` (used surgically — one phrase/button/detail per section, never a fill or repeating pattern), paper `#F5F1E8`, ink `#1A1A1F`, steel `#5B6472`.
- Fonts: Big Shoulders Display for headlines (mixed-case, never all-caps), IBM Plex Sans for body copy, IBM Plex Mono for data-like details (prices, labels, tags).
- Signature visual detail: a faint ruled logbook-line texture behind section backgrounds (via the shared `Section` component) — no hazard-stripe or diagonal patterns anywhere.
- Corner radius 4–8px throughout (Tailwind `rounded-md`/`rounded-lg`) — not sharp, not pill-shaped.
- CTA links point to `https://tallycrew.ca/register`.
- No automated tests beyond the two pure-logic modules (rate limiter, transcript parser) — per the approved design spec, this is a marketing site with no test suite planned for UI/section code. Those tasks are verified manually via `npm run dev` instead.
- `ANTHROPIC_API_KEY` must be read from an environment variable, never hardcoded, never sent to the client.
- Spec reference: `docs/superpowers/specs/2026-07-15-tallycrew-marketing-site-design.md`.

---

### Task 1: Project scaffold & design tokens

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.mjs`
- Create: `src/app/globals.css`
- Create: `.env.local.example`

**Interfaces:**
- Produces: Tailwind theme colors `navy`, `orange`, `paper`, `ink`, `steel`; Tailwind font families `font-display`, `font-body`, `font-mono` (all consumed by every later UI task).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "tallycrew-marketing",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.109.0",
    "next": "^15.3.4",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 4: Create `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#1B2A4A",
        orange: "#FF6B1A",
        paper: "#F5F1E8",
        ink: "#1A1A1F",
        steel: "#5B6472",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 5: Create `postcss.config.mjs`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: Create `src/app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #F5F1E8;
}
```

- [ ] **Step 7: Create `.env.local.example`**

```
ANTHROPIC_API_KEY=
```

- [ ] **Step 8: Install dependencies and verify the project builds**

Run: `npm install`
Expected: installs without errors.

Run: `npx tsc --noEmit`
Expected: no output (no type errors) — note `src/app` has no page/layout yet, so this may report "no inputs were found"; that's fine at this stage, it will resolve once Task 2 adds files.

---

### Task 2: Shared UI primitives — `Section` and `Button`

**Files:**
- Create: `src/components/ui/Section.tsx`
- Create: `src/components/ui/Button.tsx`

**Interfaces:**
- Consumes: Tailwind colors/fonts from Task 1.
- Produces:
  - `Section({ id?, className?, children }: { id?: string; className?: string; children: React.ReactNode }): JSX.Element` — every section in the page wraps its content in this.
  - `Button({ href, children, variant? }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }): JSX.Element` — used for every CTA button.

- [ ] **Step 1: Create `src/components/ui/Section.tsx`**

```tsx
import { ReactNode } from "react";

interface SectionProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, className = "", children }: SectionProps) {
  return (
    <section
      id={id}
      className={`relative bg-paper bg-[linear-gradient(to_bottom,transparent_23px,#e4dcc9_24px)] bg-[length:100%_24px] ${className}`}
    >
      <div className="mx-auto max-w-5xl px-6 py-20">{children}</div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/ui/Button.tsx`**

```tsx
import Link from "next/link";
import { ReactNode } from "react";

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export function Button({ href, children, variant = "primary" }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-md px-6 py-3 font-body text-sm font-semibold transition-colors";
  const styles =
    variant === "primary"
      ? "bg-navy text-paper hover:bg-navy/90"
      : "bg-orange text-ink hover:bg-orange/90";

  return (
    <Link href={href} className={`${base} ${styles}`}>
      {children}
    </Link>
  );
}
```

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`
Expected: no type errors from these two files.

---

### Task 3: Marketing copy content module

**Files:**
- Create: `src/content/copy.ts`

**Interfaces:**
- Produces: `copy` object with shape:

```ts
interface Copy {
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subhead: string;
    ctaLabel: string;
    ctaHref: string;
    ctaNote: string;
  };
  features: Array<{
    id: "voice" | "log-types" | "invoicing" | "job-linking";
    title: string;
    description: string;
  }>;
  pricing: {
    label: string;
    monthly: string;
    monthlyPeriod: string;
    yearlyNote: string;
    ctaLabel: string;
    ctaHref: string;
  };
  signupCta: {
    headline: string;
    ctaLabel: string;
    ctaHref: string;
  };
  faq: Array<{ question: string; answer: string }>;
}
```
  This exact shape (especially the `features[].id` union) is consumed by Task 4 (Hero), Task 11 (FeatureShowcase), Task 12 (Pricing/SignupCta), and Task 13 (FAQ).

- [ ] **Step 1: Create `src/content/copy.ts`**

```ts
export interface Copy {
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subhead: string;
    ctaLabel: string;
    ctaHref: string;
    ctaNote: string;
  };
  features: Array<{
    id: "voice" | "log-types" | "invoicing" | "job-linking";
    title: string;
    description: string;
  }>;
  pricing: {
    label: string;
    monthly: string;
    monthlyPeriod: string;
    yearlyNote: string;
    ctaLabel: string;
    ctaHref: string;
  };
  signupCta: {
    headline: string;
    ctaLabel: string;
    ctaHref: string;
  };
  faq: Array<{ question: string; answer: string }>;
}

const CTA_HREF = "https://tallycrew.ca/register";

export const copy: Copy = {
  hero: {
    eyebrow: "Tally Crew",
    headline: "Every hour, ",
    headlineAccent: "accounted for.",
    subhead:
      "Log hours by voice, bill custom job types, and send invoices your crew actually finishes on time — built for teams of 5–20, not enterprise HR.",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
    ctaNote: "No credit card required",
  },
  features: [
    {
      id: "voice",
      title: "Log hours by voice",
      description:
        "Say what you did and TallyCrew turns it into a finished timesheet entry — job, hours, and description included. No typing after a 10-hour day.",
    },
    {
      id: "log-types",
      title: "Customizable log types",
      description:
        "Trucking, machine operating, site cleanup — set up the log types your business needs, with exactly the fields that matter.",
    },
    {
      id: "invoicing",
      title: "Custom invoicing",
      description:
        "Turn logged hours straight into a client-ready invoice — no re-entering numbers, no spreadsheet math.",
    },
    {
      id: "job-linking",
      title: "Job linking",
      description:
        "Link timesheet entries straight to the job they were worked on, so nothing gets billed to the wrong client.",
    },
  ],
  pricing: {
    label: "For the whole crew",
    monthly: "$75",
    monthlyPeriod: "/month",
    yearlyNote: "or $700/year — one flat rate for your whole crew",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
  },
  signupCta: {
    headline: "Ready to get every hour on the record?",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
  },
  faq: [
    {
      question: "Is TallyCrew built for my industry?",
      answer:
        "TallyCrew is built for small trade and field-service crews — construction, trucking, landscaping, and similar work. If your team logs hours against jobs and bills clients for that work, it's built for you.",
    },
    {
      question: "How does voice logging work?",
      answer:
        "Tap the mic and say what you did — the job, the hours, any notes — and TallyCrew turns it into a finished timesheet entry automatically.",
    },
    {
      question: "Is there a free trial?",
      answer: "Yes — start a free trial with no credit card required, directly from this page.",
    },
    {
      question: "What does it cost?",
      answer: "$75/month or $700/year, covering your whole crew.",
    },
    {
      question: "Can I customize what my crew logs?",
      answer:
        "Yes — set up your own log types (like Trucking or Machine Operating) with exactly the fields you need.",
    },
  ],
};
```

- [ ] **Step 2: Verify types**

Run: `npx tsc --noEmit`
Expected: no type errors.

---

### Task 4: Root layout, fonts, and Hero section

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/components/sections/Hero.tsx`

**Interfaces:**
- Consumes: `Section` and `Button` from Task 2, `copy.hero` from Task 3.
- Produces: `Hero(): JSX.Element`, consumed by Task 14 (`page.tsx`).

- [ ] **Step 1: Create `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Big_Shoulders_Display, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "TallyCrew — Every hour, accounted for.",
  description:
    "Hour logging, custom invoicing, and job linking built for small field-service crews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-paper font-body text-ink">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Create `src/components/sections/Hero.tsx`**

```tsx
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
```

- [ ] **Step 3: Create a temporary page to verify the hero renders**

Create `src/app/page.tsx` (this will be replaced/extended in Task 14, but is needed now so `next dev` has a route to serve):

```tsx
import { Hero } from "@/components/sections/Hero";

export default function Home() {
  return (
    <main>
      <Hero />
    </main>
  );
}
```

- [ ] **Step 4: Manually verify in the browser**

Run: `npm run dev`
Open `http://localhost:3000` and confirm:
- Background is off-white paper, not pure white.
- Faint ruled horizontal lines are visible behind the hero.
- Headline uses the bold condensed display font, mixed-case (not all-caps), with "accounted for." in orange.
- "Start free trial" button is navy with paper-colored text, rounded corners (not sharp, not a pill).

---

### Task 5: Rate limiter (TDD)

**Files:**
- Create: `src/lib/rateLimit.ts`
- Test: `src/lib/rateLimit.test.ts`
- Create: `vitest.config.ts`

**Interfaces:**
- Produces: `checkRateLimit(key: string, now?: number): { allowed: boolean; retryAfterMs: number }`, consumed by Task 6's API route.

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
  },
});
```

- [ ] **Step 2: Write the failing test — `src/lib/rateLimit.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { checkRateLimit } from "./rateLimit";

describe("checkRateLimit", () => {
  it("allows requests under the limit", () => {
    const key = `test-${Math.random()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit(key).allowed).toBe(true);
    }
  });

  it("blocks requests over the limit within the window", () => {
    const key = `test-${Math.random()}`;
    for (let i = 0; i < 5; i++) checkRateLimit(key);
    const result = checkRateLimit(key);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it("allows requests again after the window passes", () => {
    const key = `test-${Math.random()}`;
    const start = 1_000_000;
    for (let i = 0; i < 5; i++) checkRateLimit(key, start);
    const blocked = checkRateLimit(key, start + 1_000);
    expect(blocked.allowed).toBe(false);
    const allowedAgain = checkRateLimit(key, start + 61_000);
    expect(allowedAgain.allowed).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/lib/rateLimit.test.ts`
Expected: FAIL — `Cannot find module './rateLimit'`

- [ ] **Step 4: Write minimal implementation — `src/lib/rateLimit.ts`**

```ts
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;

const requestLog = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
  const timestamps = (requestLog.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS) {
    const oldest = timestamps[0];
    requestLog.set(key, timestamps);
    return { allowed: false, retryAfterMs: WINDOW_MS - (now - oldest) };
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);
  return { allowed: true, retryAfterMs: 0 };
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/lib/rateLimit.test.ts`
Expected: PASS (3 tests)

*Note on scope:* this in-memory limiter resets on cold start and isn't shared across concurrent serverless instances. That's an accepted v1 limitation for basic abuse deterrence, not a hard guarantee — matches the spec's "basic rate-limiting" requirement without adding external infra (e.g. Redis/Upstash) that hasn't been decided on.

---

### Task 6: Voice transcript parser + API route

**Files:**
- Create: `src/lib/parseVoiceLog.ts`
- Test: `src/lib/parseVoiceLog.test.ts`
- Create: `src/app/api/demo/voice-log/route.ts`

**Interfaces:**
- Consumes: `checkRateLimit` from Task 5.
- Produces:
  - `VoiceLogEntry` type: `{ job: string; hours: number; description: string }`
  - `parseVoiceLogTranscript(transcript: string, client: ClaudeClient): Promise<VoiceLogEntry>`
  - `POST /api/demo/voice-log` accepting `{ transcript: string }`, returning `{ entry: VoiceLogEntry }` (200) or `{ error: string }` (400/422/429/500).
  - Both consumed by Task 7 (`VoiceLogDemo`).

- [ ] **Step 1: Write the failing test — `src/lib/parseVoiceLog.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { parseVoiceLogTranscript, type ClaudeClient } from "./parseVoiceLog";

function fakeClient(responseText: string): ClaudeClient {
  return {
    messages: {
      create: async () => ({ content: [{ type: "text", text: responseText }] }),
    },
  };
}

describe("parseVoiceLogTranscript", () => {
  it("parses a well-formed Claude response", async () => {
    const client = fakeClient(
      JSON.stringify({ job: "Riverside", hours: 8, description: "Framing work" })
    );
    const entry = await parseVoiceLogTranscript("Eight hours on Riverside", client);
    expect(entry).toEqual({ job: "Riverside", hours: 8, description: "Framing work" });
  });

  it("throws when the response is missing required fields", async () => {
    const client = fakeClient(JSON.stringify({ job: "Riverside" }));
    await expect(parseVoiceLogTranscript("test", client)).rejects.toThrow();
  });

  it("throws when the response isn't valid JSON", async () => {
    const client = fakeClient("not json");
    await expect(parseVoiceLogTranscript("test", client)).rejects.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/parseVoiceLog.test.ts`
Expected: FAIL — `Cannot find module './parseVoiceLog'`

- [ ] **Step 3: Write minimal implementation — `src/lib/parseVoiceLog.ts`**

```ts
export interface VoiceLogEntry {
  job: string;
  hours: number;
  description: string;
}

export interface ClaudeClient {
  messages: {
    create(params: {
      model: string;
      max_tokens: number;
      system: string;
      messages: { role: "user"; content: string }[];
    }): Promise<{ content: Array<{ type: string; text?: string }> }>;
  };
}

const SYSTEM_PROMPT = `You turn a spoken work-log description into structured timesheet data.
Respond with ONLY a JSON object of the shape {"job": string, "hours": number, "description": string}.
"job" is the job or client name mentioned. "hours" is the total hours worked, as a number (estimate if not exact). "description" is a short summary of the work done, in the worker's own words.
If the transcript doesn't mention a job name, use "General work" as the job.`;

export async function parseVoiceLogTranscript(
  transcript: string,
  client: ClaudeClient
): Promise<VoiceLogEntry> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 200,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: transcript }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || !textBlock.text) {
    throw new Error("No text response from Claude");
  }

  const parsed = JSON.parse(textBlock.text);

  if (
    typeof parsed.job !== "string" ||
    typeof parsed.hours !== "number" ||
    typeof parsed.description !== "string"
  ) {
    throw new Error("Malformed entry shape");
  }

  return parsed;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/parseVoiceLog.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Create the API route — `src/app/api/demo/voice-log/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { checkRateLimit } from "@/lib/rateLimit";
import { parseVoiceLogTranscript, type ClaudeClient } from "@/lib/parseVoiceLog";

const MAX_TRANSCRIPT_LENGTH = 500;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests — try again in a moment." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const transcript = typeof body?.transcript === "string" ? body.transcript.trim() : "";

  if (!transcript) {
    return NextResponse.json({ error: "No transcript provided." }, { status: 400 });
  }
  if (transcript.length > MAX_TRANSCRIPT_LENGTH) {
    return NextResponse.json(
      { error: "That's a bit long for the demo — try a shorter description." },
      { status: 400 }
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "Demo temporarily unavailable." }, { status: 500 });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  try {
    const entry = await parseVoiceLogTranscript(transcript, client as unknown as ClaudeClient);
    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json(
      { error: "Couldn't parse that — try describing the job, hours, and what you did." },
      { status: 422 }
    );
  }
}
```

- [ ] **Step 6: Manually verify the route**

Add a real key to `.env.local` (copy from `.env.local.example`), then:

Run: `npm run dev`, then in a second terminal:
```bash
curl -X POST http://localhost:3000/api/demo/voice-log \
  -H "Content-Type: application/json" \
  -d '{"transcript":"Eight hours on the Riverside job doing framing work"}'
```
Expected: `200` response with `{"entry":{"job":"Riverside","hours":8,"description":"..."}}` (exact wording may vary).

Run the same curl command 6 times in under a minute.
Expected: the 6th response is `429` with the rate-limit error message.

---

### Task 7: Voice-log demo component

**Files:**
- Create: `src/types/speech.d.ts`
- Create: `src/components/demos/VoiceLogDemo.tsx`

**Interfaces:**
- Consumes: `VoiceLogEntry` type from Task 6, `POST /api/demo/voice-log` from Task 6.
- Produces: `VoiceLogDemo(): JSX.Element`, consumed by Task 11.

- [ ] **Step 1: Create `src/types/speech.d.ts`** (minimal typings for the Web Speech API, not fully covered by default DOM lib types)

```ts
export {};

declare global {
  interface Window {
    SpeechRecognition?: typeof SpeechRecognition;
    webkitSpeechRecognition?: typeof SpeechRecognition;
  }

  interface SpeechRecognitionEvent extends Event {
    results: { [index: number]: { [index: number]: { transcript: string } } };
  }

  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    start(): void;
    stop(): void;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: Event) => void) | null;
  }

  var SpeechRecognition: {
    prototype: SpeechRecognition;
    new (): SpeechRecognition;
  };
}
```

- [ ] **Step 2: Create `src/components/demos/VoiceLogDemo.tsx`**

```tsx
"use client";

import { useState, useRef } from "react";
import type { VoiceLogEntry } from "@/lib/parseVoiceLog";

type Status = "idle" | "listening" | "processing" | "done" | "error";

function getSpeechRecognition(): typeof SpeechRecognition | undefined {
  if (typeof window === "undefined") return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

export function VoiceLogDemo() {
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [entry, setEntry] = useState<VoiceLogEntry | null>(null);
  const [error, setError] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const supportsSpeech = typeof window !== "undefined" && !!getSpeechRecognition();

  async function submitTranscript(text: string) {
    setStatus("processing");
    setError("");
    try {
      const res = await fetch("/api/demo/voice-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setEntry(data.entry);
      setStatus("done");
    } catch {
      setError("Couldn't reach the demo — try again.");
      setStatus("error");
    }
  }

  function startListening() {
    const SpeechRecognitionCtor = getSpeechRecognition();
    if (!SpeechRecognitionCtor) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      submitTranscript(text);
    };
    recognition.onerror = () => {
      setError("Didn't catch that — try again.");
      setStatus("error");
    };

    recognitionRef.current = recognition;
    setStatus("listening");
    recognition.start();
  }

  function reset() {
    setStatus("idle");
    setTranscript("");
    setEntry(null);
    setError("");
  }

  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-xl font-bold text-ink">Log hours by voice</h3>
      <p className="mt-2 font-body text-sm text-steel">
        Say what you did — job, hours, and any notes — and watch it turn into a timesheet
        entry.
      </p>

      {status === "idle" && supportsSpeech && (
        <button
          onClick={startListening}
          className="mt-4 rounded-md bg-navy px-5 py-2.5 font-body text-sm font-semibold text-paper"
        >
          Try it — tap to speak
        </button>
      )}

      {status === "idle" && !supportsSpeech && <VoiceFallbackForm onSubmit={submitTranscript} />}

      {status === "listening" && <p className="mt-4 font-mono text-sm text-orange">Listening…</p>}

      {status === "processing" && (
        <p className="mt-4 font-mono text-sm text-steel">Parsing &ldquo;{transcript}&rdquo;…</p>
      )}

      {status === "error" && (
        <div className="mt-4">
          <p className="font-body text-sm text-orange">{error}</p>
          <button onClick={reset} className="mt-2 font-body text-sm text-steel underline">
            Try again
          </button>
        </div>
      )}

      {status === "done" && entry && (
        <div className="mt-4 rounded-md bg-paper p-4">
          <p className="font-mono text-xs tracking-wide text-steel">TIMESHEET ENTRY</p>
          <p className="mt-2 font-display text-lg font-bold text-ink">{entry.job}</p>
          <p className="font-body text-sm text-steel">
            {entry.hours} hours — {entry.description}
          </p>
          <button onClick={reset} className="mt-3 font-body text-sm text-navy underline">
            Try another
          </button>
        </div>
      )}
    </div>
  );
}

function VoiceFallbackForm({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSubmit(value.trim());
      }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Describe the work you did…"
        className="flex-1 rounded-md border border-ink/20 px-3 py-2 font-body text-sm"
      />
      <button
        type="submit"
        className="rounded-md bg-navy px-4 py-2 font-body text-sm font-semibold text-paper"
      >
        Submit
      </button>
    </form>
  );
}
```

- [ ] **Step 3: Manually verify**

Temporarily render `<VoiceLogDemo />` inside `src/app/page.tsx` below `<Hero />`, run `npm run dev`, and in Chrome (which supports the Web Speech API):
- Click "Try it — tap to speak," allow mic access, say a short phrase like "Six hours on the Elm Street job doing site cleanup."
- Confirm it shows "Listening…" then "Parsing…" then a rendered timesheet entry with job/hours/description.
- Test the error path by disconnecting from the network (or temporarily renaming `.env.local`'s key) and retrying — confirm a friendly error message appears with a "Try again" link, not a crash.
- In a browser without Web Speech API support (or by temporarily forcing `supportsSpeech` to `false`), confirm the text-input fallback form appears and still produces a result on submit.

---

### Task 8: Log-types demo component

**Files:**
- Create: `src/components/demos/LogTypesDemo.tsx`

**Interfaces:**
- Produces: `LogTypesDemo(): JSX.Element`, consumed by Task 11.

- [ ] **Step 1: Create `src/components/demos/LogTypesDemo.tsx`**

```tsx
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
```

- [ ] **Step 2: Manually verify**

Temporarily render `<LogTypesDemo />` in `src/app/page.tsx`, run `npm run dev`, and confirm clicking each of the three log-type buttons updates the entry-form fields shown below without a page reload.

---

### Task 9: Invoicing demo component

**Files:**
- Create: `src/components/demos/InvoicingDemo.tsx`

**Interfaces:**
- Produces: `InvoicingDemo(): JSX.Element`, consumed by Task 11.

- [ ] **Step 1: Create `src/components/demos/InvoicingDemo.tsx`**

```tsx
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
```

- [ ] **Step 2: Manually verify**

Temporarily render `<InvoicingDemo />` in `src/app/page.tsx`, run `npm run dev`, click "Build invoice from this week's hours," and confirm the three line items and a correct total ($1,605) render.

---

### Task 10: Job-linking demo component

**Files:**
- Create: `src/components/demos/JobLinkingDemo.tsx`

**Interfaces:**
- Produces: `JobLinkingDemo(): JSX.Element`, consumed by Task 11.

- [ ] **Step 1: Create `src/components/demos/JobLinkingDemo.tsx`**

```tsx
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
```

- [ ] **Step 2: Manually verify**

Temporarily render `<JobLinkingDemo />` in `src/app/page.tsx`, run `npm run dev`, click each job row, and confirm the selected row highlights in orange and the confirmation sentence below updates to match.

---

### Task 11: Feature showcase section (composes the 4 demos)

**Files:**
- Create: `src/components/sections/FeatureShowcase.tsx`

**Interfaces:**
- Consumes: `copy.features` from Task 3; `VoiceLogDemo`, `LogTypesDemo`, `InvoicingDemo`, `JobLinkingDemo` from Tasks 7–10; `Section` from Task 2.
- Produces: `FeatureShowcase(): JSX.Element`, consumed by Task 14.

- [ ] **Step 1: Create `src/components/sections/FeatureShowcase.tsx`**

```tsx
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
```

- [ ] **Step 2: Manually verify**

Replace `src/app/page.tsx`'s temporary demo renders with `<FeatureShowcase />` below `<Hero />`, run `npm run dev`, and confirm clicking each of the 4 tab buttons swaps both the description text and the active demo below it, with the active tab highlighted navy.

---

### Task 12: Pricing and Sign-Up CTA sections

**Files:**
- Create: `src/components/sections/Pricing.tsx`
- Create: `src/components/sections/SignupCta.tsx`

**Interfaces:**
- Consumes: `copy.pricing`, `copy.signupCta` from Task 3; `Section`, `Button` from Task 2.
- Produces: `Pricing(): JSX.Element`, `SignupCta(): JSX.Element`, both consumed by Task 14.

- [ ] **Step 1: Create `src/components/sections/Pricing.tsx`**

```tsx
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
```

- [ ] **Step 2: Create `src/components/sections/SignupCta.tsx`**

```tsx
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
```

- [ ] **Step 3: Manually verify**

Temporarily render both below `<FeatureShowcase />` in `src/app/page.tsx`, run `npm run dev`, and confirm: the pricing card shows a navy background with "$75/month" and the yearly note, the orange "Start free trial" button is legible on navy, and both CTA buttons link to `https://tallycrew.ca/register` (check the rendered `href` in devtools).

---

### Task 13: FAQ section

**Files:**
- Create: `src/components/sections/Faq.tsx`

**Interfaces:**
- Consumes: `copy.faq` from Task 3; `Section` from Task 2.
- Produces: `Faq(): JSX.Element`, consumed by Task 14.

- [ ] **Step 1: Create `src/components/sections/Faq.tsx`**

```tsx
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
```

- [ ] **Step 2: Manually verify**

Temporarily render `<Faq />` below `<SignupCta />` in `src/app/page.tsx`, run `npm run dev`, and confirm clicking a question expands its answer and toggles the `+`/`−` indicator; clicking a second question closes the first (only one open at a time is fine either way — confirm at minimum that each question independently toggles without errors).

---

### Task 14: Final page assembly and cross-section pass

**Files:**
- Modify: `src/app/page.tsx`
- Create: `README.md`

**Interfaces:**
- Consumes: `Hero`, `FeatureShowcase`, `Pricing`, `SignupCta`, `Faq` from Tasks 4, 11, 12, 13.

- [ ] **Step 1: Replace `src/app/page.tsx` with the full section order**

```tsx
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
```

- [ ] **Step 2: Create `README.md`**

```md
# TallyCrew Marketing Site

Standalone marketing site for TallyCrew, built with Next.js + Tailwind CSS.

## Local development

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and set `ANTHROPIC_API_KEY` (used by the voice-logging demo's API route).
3. `npm run dev`
4. Open http://localhost:3000

## Tests

`npm test` runs the unit tests for the rate limiter and voice-transcript parser (the only two pieces of pure logic in this project — see `docs/superpowers/specs/2026-07-15-tallycrew-marketing-site-design.md` for why the rest is manually verified instead of covered by an automated suite).
```

- [ ] **Step 3: Full-site manual verification pass**

Run: `npm run dev`, open `http://localhost:3000`, and check:
- **Responsive**: resize down to a 375px-wide viewport (or use devtools device toolbar) — every section (hero, feature tabs, pricing card, FAQ) stays readable with no horizontal scroll.
- **Keyboard**: tab through the page — every button and link (CTA buttons, feature tabs, FAQ questions, job-linking rows) shows a visible focus outline and is operable with Enter/Space.
- **Reduced motion**: enable "reduce motion" in OS accessibility settings and confirm no section relies on motion to convey information (this build has no scroll-triggered animation, so this should already hold — just confirm nothing was added that breaks it).
- **Voice demo end-to-end**: with a real `ANTHROPIC_API_KEY` set, try the voice demo once more in context (not in isolation) to confirm it still works after being wired into `FeatureShowcase`.

- [ ] **Step 4: Full build check**

Run: `npx tsc --noEmit`
Expected: no type errors.

Run: `npm run build`
Expected: production build completes successfully.

Run: `npm test`
Expected: all rate-limiter and parser tests pass (6 tests total across the two files).
