/** The browser's side of voice settings and its budget (through this website to the CMS). No imports. */
export type VoiceOptions = { enabled: boolean; stt: "mock" | "server" | "unavailable"; tts: "mock" | "device" | "server"; language: "en" | "bn" | "multi"; utterance_seconds: number; silence_ms: number; avatar: boolean; avatar_model: { path: string; sha256: string } | null; avatar_quality: "auto" | "low" };
export type Reservation = { id: string; seconds: number };

export function parseOptions(v: unknown): VoiceOptions | null {
  const o = v as Record<string, unknown> | null;
  const one = <T extends string>(x: unknown, list: readonly T[]): x is T => list.includes(x as T);
  if (!o || typeof o.enabled !== "boolean" || !one(o.stt, ["mock", "server", "unavailable"] as const) || !one(o.tts, ["mock", "device", "server"] as const) || !one(o.language, ["en", "bn", "multi"] as const) || !Number.isInteger(o.utterance_seconds) || !Number.isInteger(o.silence_ms) || typeof o.avatar !== "boolean") return null;
  const m = o.avatar_model as { path?: unknown; sha256?: unknown } | null | undefined;
  const model = m && typeof m.path === "string" && /^\/ai\/avatar\/[a-z0-9._-]+\.glb$/i.test(m.path) && typeof m.sha256 === "string" && /^[a-f0-9]{64}$/.test(m.sha256) ? { path: m.path, sha256: m.sha256 } : null;
  // a model named but not acceptable means no avatar at all, never a stand-in
  const avatar = o.avatar && !(m && !model);
  return { avatar_model: model, avatar_quality: o.avatar_quality === "low" ? "low" : "auto", enabled: o.enabled, stt: o.stt, tts: o.tts, language: o.language, utterance_seconds: o.utterance_seconds as number, silence_ms: o.silence_ms as number, avatar };
}

export type Marks = { chars: string[]; starts: number[]; ends: number[] };
export type SpeechPart = { audio: string; mime: "audio/mpeg" | "audio/wav"; marks: Marks | null; text: string; part: number; parts: number };
const texts = (v: unknown, max: number): v is string[] => Array.isArray(v) && v.length <= max && v.every((x) => typeof x === "string" && x.length <= 8);
const times = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number" && x >= 0 && x <= 600);

export function parseSpeech(v: unknown): SpeechPart | null {
  const o = v as Record<string, unknown> | null;
  if (!o || typeof o.audio !== "string" || !/^[A-Za-z0-9+/]+=*$/.test(o.audio.slice(0, 200)) || o.audio.length > 4_000_000 || (o.mime !== "audio/mpeg" && o.mime !== "audio/wav") || typeof o.text !== "string" || o.text.length > 400) return null;
  if (!Number.isInteger(o.part) || !Number.isInteger(o.parts) || (o.parts as number) < 1 || (o.parts as number) > 6) return null;
  const m = o.marks as Record<string, unknown> | null;
  const marks = m && texts(m.chars, 1000) && times(m.starts, m.chars.length) && times(m.ends, m.chars.length) ? { chars: m.chars, starts: m.starts, ends: m.ends } : null;
  return { audio: o.audio, mime: o.mime as SpeechPart["mime"], marks, text: o.text, part: o.part as number, parts: o.parts as number };
}
export const parseTranscript = (v: unknown): { text: string } | null => {
  const o = v as Record<string, unknown> | null;
  return o && typeof o.text === "string" && o.text.length <= 1500 ? { text: o.text } : null;
};
export const parseReservation = (v: unknown): Reservation | null => {
  const o = v as Record<string, unknown> | null;
  return o && typeof o.id === "string" && /^[0-9A-Z]{26}$/i.test(o.id) && Number.isInteger(o.seconds) && (o.seconds as number) > 0 && (o.seconds as number) <= 60 ? { id: o.id, seconds: o.seconds as number } : null;
};

export function createVoiceClient(call: typeof fetch = (...a) => fetch(...a)) {
  const send = async (path: string, body?: unknown) => {
    try {
      const r = await call(`/api/ai/${path}`, { method: body === undefined ? "GET" : "POST", headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), credentials: "same-origin", cache: "no-store" });
      return r.ok ? ((await r.json()) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  };
  return {
    options: async () => parseOptions((await send("voice"))?.voice),
    reserve: async (kind: "listen" | "speak") => parseReservation((await send("voice/reserve", { kind }))?.reservation),
    /** null: it could not be done. An empty text: nothing was made out. */
    transcribe: async (audio: string) => parseTranscript((await send("voice/transcribe", { audio }))?.transcript),
    speak: async (requestId: string, part: number) => parseSpeech((await send("voice/speak", { request_id: requestId, part }))?.speech),
    settle: (id: string, seconds: number) => void send("voice/settle", { id, seconds: Math.max(0, Math.min(60, Math.ceil(seconds))) }),
  };
}
