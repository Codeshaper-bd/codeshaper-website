/**
 * One spoken turn, from either source: the real microphone and speech service, or the test transcriber that
 * opens nothing. Both end the same way. Used by dictation and by live voice.
 */
import { mockTranscriber } from "./adapters.ts";
import type { VoiceOptions, createVoiceClient } from "./client.ts";
import { record } from "./microphone.ts";
import { base64 } from "./wav.ts";

export type Heard = { kind: "text"; text: string } | { kind: "nothing" | "failed" | "limit" };
export type Capture = { take: () => Promise<Heard>; cancel: () => void };
type Api = Pick<ReturnType<typeof createVoiceClient>, "reserve" | "settle" | "transcribe">;

export function capture(o: {
  api: Api;
  options: VoiceOptions;
  silenceMs: number;
  sample: () => string;
  level: (v: number) => void;
  /** silence or the time limit: the caller should now take() */
  ended: () => void;
  microphone?: typeof record;
  mock?: typeof mockTranscriber;
}): Capture {
  const { api, options } = o;
  let over = false;
  if (options.stt === "server") {
    let broken = false;
    const recording = (o.microphone ?? record)(
      { level: o.level, end: o.ended, failed: () => ((broken = true), o.ended()) },
      { silenceMs: o.silenceMs, maxMs: options.utterance_seconds * 1000 },
    );
    return {
      async take() {
        if (over) return { kind: "nothing" };
        over = true;
        // released at once, before anything is sent
        const wav = recording.take();
        o.level(0);
        if (broken) return { kind: "failed" };
        if (!wav) return { kind: "nothing" };
        const r = await api.transcribe(base64(wav));
        return !r ? { kind: "failed" } : r.text ? { kind: "text", text: r.text } : { kind: "nothing" };
      },
      cancel() {
        if (over) return;
        over = true;
        recording.take();
        o.level(0);
      },
    };
  }

  let words = "";
  let held: string | null = null;
  let refused = false;
  const from = Date.now();
  const adapter = (o.mock ?? mockTranscriber)(o.sample);
  const close = () => {
    over = true;
    adapter.abort();
    o.level(0);
    if (held) api.settle(held, (Date.now() - from) / 1000);
    held = null;
  };
  void api.reserve("listen").then((r) => {
    if (over) return r && api.settle(r.id, 0);
    if (!r) {
      refused = true;
      return o.ended();
    }
    held = r.id;
    adapter.start(
      { level: o.level, partial: (t) => (words = t), done: (t) => ((words = t), o.ended()), failed: o.ended },
      { silenceMs: o.silenceMs, maxMs: r.seconds * 1000 },
    );
  });
  return {
    async take() {
      if (over) return { kind: "nothing" };
      close();
      return refused ? { kind: "limit" } : words ? { kind: "text", text: words } : { kind: "nothing" };
    },
    cancel: () => void (over || close()),
  };
}
