/** The browser's side of voice settings and its budget (through this website to the CMS). No audio. No imports. */
export type VoiceOptions = { enabled: boolean; tts: "mock" | "device"; utterance_seconds: number; silence_ms: number; avatar: boolean };
export type Reservation = { id: string; seconds: number };

export function parseOptions(v: unknown): VoiceOptions | null {
  const o = v as Record<string, unknown> | null;
  if (!o || typeof o.enabled !== "boolean" || (o.tts !== "mock" && o.tts !== "device") || !Number.isInteger(o.utterance_seconds) || !Number.isInteger(o.silence_ms) || typeof o.avatar !== "boolean") return null;
  return { enabled: o.enabled, tts: o.tts, utterance_seconds: o.utterance_seconds as number, silence_ms: o.silence_ms as number, avatar: o.avatar };
}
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
    settle: (id: string, seconds: number) => void send("voice/settle", { id, seconds: Math.max(0, Math.min(60, Math.ceil(seconds))) }),
  };
}
