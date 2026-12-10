/**
 * The states of the two ways of using a microphone in one conversation. Pure: the screen sends events, this
 * says what is allowed. DICTATION fills the message box and never sends. LIVE VOICE takes turns: what is
 * heard is sent, the reply is read, and it listens again. No imports.
 */
export type LivePhase = "off" | "permission" | "listening" | "processing" | "thinking" | "speaking" | "idle" | "error";
export type LiveError = "mic_denied" | "transcription" | "limit";
export type Live = { phase: LivePhase; muted: boolean; error: LiveError | null };
export type LiveEvent =
  | { type: "START"; permitted: boolean }
  | { type: "ALLOW" | "HEARD" | "NOTHING" | "SENT" | "TYPED" | "REPLY" | "SPOKEN" | "INTERRUPT" | "NO_REPLY" | "LISTEN" | "MUTE" | "UNMUTE" | "END" }
  | { type: "FAIL"; error: LiveError };

export const initialLive: Live = { phase: "off", muted: false, error: null };

export function liveReducer(m: Live, e: LiveEvent): Live {
  const to = (phase: LivePhase, more: Partial<Live> = {}): Live => ({ ...m, phase, error: null, ...more });
  if (e.type === "END") return m.phase === "off" ? m : initialLive;
  if (e.type === "START") return m.phase === "off" ? { phase: e.permitted ? "listening" : "permission", muted: false, error: null } : m;
  if (m.phase === "off") return m;
  if (m.phase === "permission") return e.type === "ALLOW" ? to("listening") : e.type === "FAIL" ? to("error", { error: e.error }) : m;
  switch (e.type) {
    case "MUTE":
      return m.muted ? m : { ...m, muted: true };
    case "UNMUTE":
      return m.muted ? { ...m, muted: false } : m;
    case "HEARD":
      return m.phase === "listening" ? to("processing") : m;
    case "NOTHING":
      return m.phase === "processing" ? to("idle") : m;
    case "SENT":
      return m.phase === "processing" ? to("thinking") : m;
    // written instead of said, or "try again": whatever was going on gives way to the reply
    case "TYPED":
      return to("thinking");
    case "REPLY":
      return m.phase === "thinking" ? to("speaking") : m;
    case "NO_REPLY":
      return m.phase === "thinking" || m.phase === "speaking" ? to("idle") : m;
    case "SPOKEN":
    case "INTERRUPT":
      return m.phase === "speaking" ? to("listening") : m;
    case "LISTEN":
      return m.phase === "idle" || m.phase === "error" ? to("listening", { muted: false }) : m;
    case "FAIL":
      return to("error", { error: e.error });
    default:
      return m;
  }
}

export type Dictation = "off" | "permission" | "recording" | "transcribing";
export type DictationError = LiveError | null;

/** Where dictated words go: after what is already written, never over it, and never past the limit. */
export const addDictated = (draft: string, heard: string, max = 1500) => [draft.trimEnd(), heard.trim()].filter(Boolean).join(" ").slice(0, max);
