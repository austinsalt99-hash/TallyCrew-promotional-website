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

  it("parses a response wrapped in markdown code fences", async () => {
    const client = fakeClient(
      "```json\n" + JSON.stringify({ job: "Riverside", hours: 8, description: "Framing work" }) + "\n```"
    );
    const entry = await parseVoiceLogTranscript("Eight hours on Riverside", client);
    expect(entry).toEqual({ job: "Riverside", hours: 8, description: "Framing work" });
  });
});
