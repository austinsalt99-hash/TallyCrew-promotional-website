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

function extractJson(text: string): string {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : text;
}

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

  const parsed = JSON.parse(extractJson(textBlock.text));

  if (
    typeof parsed.job !== "string" ||
    typeof parsed.hours !== "number" ||
    typeof parsed.description !== "string"
  ) {
    throw new Error("Malformed entry shape");
  }

  return parsed;
}
