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
