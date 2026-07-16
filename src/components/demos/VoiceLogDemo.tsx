"use client";

import { useState, useRef, useEffect } from "react";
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

  const [supportsSpeech, setSupportsSpeech] = useState(false);

  useEffect(() => {
    setSupportsSpeech(!!getSpeechRecognition());
  }, []);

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
