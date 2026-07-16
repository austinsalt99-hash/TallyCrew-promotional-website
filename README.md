# TallyCrew Marketing Site

Standalone marketing site for TallyCrew, built with Next.js + Tailwind CSS.

## Local development

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and set `ANTHROPIC_API_KEY` (used by the voice-logging demo's API route).
3. `npm run dev`
4. Open http://localhost:3000

## Tests

`npm test` runs the unit tests for the rate limiter and voice-transcript parser (the only two pieces of pure logic in this project — see `docs/superpowers/specs/2026-07-15-tallycrew-marketing-site-design.md` for why the rest is manually verified instead of covered by an automated suite).
