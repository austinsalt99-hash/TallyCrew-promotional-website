# TallyCrew Marketing Site — Design

## Overview

A standalone marketing/showcase site for TallyCrew, a paid hour-logging app for small trade and field-service crews (construction, trucking, landscaping, etc.), typically 5–20 people per company. The site lives on its own domain, its own repo, and its own Vercel deployment — entirely separate from the TallyCrew product app (tallycrew.ca). Its job is to convert visitors into free-trial signups on the real app, primarily by letting them experience TallyCrew's standout features through interactive demos before they ever create an account.

This is a single-page site: Hero → Feature Showcases (4 demos) → Pricing → Sign-Up CTA → FAQ.

## Goals

- Communicate what TallyCrew does and who it's for (small field-service crews) within seconds of landing.
- Let visitors *try* the product's most distinctive features — especially voice-activated logging — without signing up.
- Convert to a free trial via a single, obvious path: link out to tallycrew.ca's existing signup/register flow.
- Establish a visual identity that is recognizably TallyCrew (shares navy/orange brand color and the "Tally Crew" name) but is not a clone of the in-app UI — the app itself is plain/utilitarian (default Tailwind styling, no custom font), while the marketing site has its own distinct, considered aesthetic.

## Non-goals

- No real user accounts, auth, or persisted data on this site (aside from the one exception below).
- No attempt to replicate the app's actual UI chrome (nav bars, admin dashboard layout, etc.) — only the 4 feature demos need to *feel* authentic to their real counterparts.
- No blog, testimonials, or additional marketing pages in this v1 — scope is limited to the 5 sections above.

## Audience & brand context

TallyCrew's target customer is a small trade/field-service company owner and their crew — people who work with their hands, on job sites, often on a phone one-handed rather than at a desk. This is the reasoning behind the visual direction below (navy + safety-vest orange, a "job site" sensibility) rather than a generic SaaS look.

**Brand asset status:** the current live logo and app use navy + green (`navy-500 #1a2bdd` / `#0A1172` in the app's Tailwind config, green `#009956` in the logo mark). This is being replaced — the target rebrand is **navy + safety orange**, and the logo itself is being redesigned. This site should be built around the target navy/orange palette below, not the current logo file.

## Visual design system

Established interactively (see `.superpowers/brainstorm/` session) and converged on a "Job Site" direction, dialed back from full construction-site heaviness into something more professional.

| Token | Value | Usage |
|---|---|---|
| Navy ink | `#1B2A4A` | Primary brand color — buttons, headers, pricing card background |
| Safety orange | `#FF6B1A` | Accent, used surgically — one phrase in a headline, CTA highlights, small details. Never a stripe/pattern/large fill. |
| Paper off-white | `#F5F1E8` | Primary background (not pure white) |
| Charcoal | `#1A1A1F` | Primary text |
| Steel gray | `#5B6472` | Secondary/muted text |

- **Type**: Big Shoulders Display (bold weights, mixed-case — never all-caps shouting) for headlines; IBM Plex Sans for body copy; IBM Plex Mono for data-like details (prices, labels, tags, timestamps).
- **Signature detail**: a faint ruled logbook-line texture behind section backgrounds — a quiet nod to "logging hours" without being literal. (A diagonal hazard-stripe motif was explicitly tried and rejected as too gimmicky/literal.)
- **Imagery**: mostly icons/geometric shapes and real app-UI screenshots; real photography used sparingly (at most a hero background treatment or a testimonial), not as a running theme throughout the page.
- **Shape language**: slight 4–8px corner radius throughout — not sharp/industrial, not pill-shaped/soft-SaaS.
- **Hero content order**: headline + subhead + CTA first; the interactive demos live in their own section below, not embedded in the hero itself.

## Architecture

- **Stack**: Next.js + Tailwind CSS, deployed on Vercel. Standalone repo, no shared code with the TallyCrew app repo.
- **Domain**: TBD (e.g. `tallycrew.dev`) — not a blocker for build; wire up once decided.
- **Hosting model**: the site is fully static/client-side **except one serverless API route** for the voice-logging demo.
  - Client records audio via the browser's built-in Web Speech API (free, no network call) to get a live transcript.
  - The transcript is POSTed to a serverless route (e.g. `/api/demo/voice-log`), which calls the Claude API (Haiku, for cost) server-side to parse the transcript into structured timesheet fields (job/client, hours, description).
  - The Anthropic API key lives server-side only (Vercel env var), never exposed to the client.
  - This route needs basic abuse protection since it's public and unauthenticated: a per-IP rate limit (e.g. N requests/minute) and a max transcript length cap, both enforced before the Claude call.
  - **Error handling**: if the Web Speech API isn't supported in the visitor's browser (notably older/partial Safari support), fall back to a text-input version of the same demo rather than hiding the feature. If the Claude call fails or the visitor is rate-limited, show an in-demo message explaining what happened and inviting a retry — not a generic error page.
- **The other 3 demos are pure frontend simulations** — local component state only, canned/mock data, no network calls, no auth, nothing to rate-limit.

## Page structure & content

### Hero
Headline + subhead + primary CTA ("Start free trial" → tallycrew.ca signup). Establishes the navy/orange/paper visual identity and the "built for crews who work with their hands" positioning immediately.

### Feature Showcases (4 interactive demos)
Each demo is self-contained, loosely mirrors the real app's interaction pattern for that feature (without cloning its UI chrome), and needs no signup to try.

1. **Voice-activated logging** — visitor speaks a natural log entry ("Eight hours on the Riverside job, plus an hour of drive time"); Web Speech API transcribes it live; the transcript is parsed (via the real Claude API, see Architecture) into a mock timesheet entry rendered on screen. This is a real, working feature in the app today, not a concept — the demo should feel just as real.
2. **Customizable log types** — visitor adds/toggles a log type (e.g. "Trucking," "Machine Operating") with its own custom fields, and sees the resulting entry form update live. Client-side state only.
3. **Custom invoicing** — visitor builds a polished invoice preview from canned logged-hours data, seeing line items and totals assemble. Client-side only.
4. **Job linking** — visitor picks a scheduled job from a mock calendar/job list and links a timesheet entry to it, mirroring the real app's job-picker pattern. Client-side only.

### Pricing
Single flat plan: **$75/month or $700/year**, framed as unlimited crew members per company (to confirm before copy is finalized — see Open Items). Pricing card uses the navy/orange/mono treatment from the design system.

### Sign-Up CTA
Repeats the "Start free trial" action, linking to tallycrew.ca's existing register/signup flow. No signup logic, forms, or account creation lives on this site.

### FAQ
Standard expandable Q&A. Content to be drafted (see Copy below); likely covers pricing, trial length, data/privacy for the voice feature, and "is this for my industry" framing.

## Copy

All marketing copy (headlines, feature descriptions, FAQ answers, pricing blurb) will be drafted by the assistant as part of implementation, then reviewed and edited by the site owner. No section should ship with placeholder/lorem-ipsum text.

## Testing approach

This is a marketing site, not a data-driven app — testing stays lightweight:
- `next build` and `tsc --noEmit` must pass (type safety, build correctness).
- Manual responsive check down to mobile for every section.
- Keyboard focus states visible; reduced-motion respected for any scroll/hover animation.
- Manual pass on the voice demo specifically: mic permission flow, transcription accuracy on a few sample phrases, rate-limit behavior, and the no-Web-Speech-API fallback path.
- No automated test suite is planned for v1 given the site has no business logic beyond the one API route.

## Open items

- **Domain name** not yet finalized (candidate: `tallycrew.dev`).
- **"Unlimited crew members" framing** for pricing needs explicit confirmation before it's written into copy — the current $75/mo or $700/yr figures were given without an explicit per-seat vs. flat statement.
- **New logo file** doesn't exist yet (current logo is navy/green, being replaced with navy/orange) — site should use the color tokens above and simple wordmark treatment (not the old logo asset) until a new logo is delivered.
