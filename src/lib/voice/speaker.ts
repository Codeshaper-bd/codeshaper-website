/**
 * The one voice of the page: reading a reply aloud, whether live voice asks or a button does. Only one thing
 * plays at a time, asking again for what is already playing does nothing, and synthesised pieces are kept in
 * memory so hearing a reply again is not paid for twice.
 */
import { deviceSpeaker, mockSpeaker } from "./adapters.ts";
import type { SpeechPart, VoiceOptions, createVoiceClient } from "./client.ts";
import { playReply, type Player } from "./player.ts";
import { at, estimate, type Viseme } from "./visemes.ts";

type Api = Pick<ReturnType<typeof createVoiceClient>, "reserve" | "settle" | "speak">;
export type Line = { key: string; text: string; requestId?: string };
export type Listener = { level: (v: number) => void; caption: (text: string) => void; end: (how: "done" | "failed" | "limit" | "stopped") => void };

export function createSpeaker(api: Api, parts: { play?: typeof playReply; mock?: typeof mockSpeaker; device?: typeof deviceSpeaker } = {}) {
  const kept = new Map<string, Promise<SpeechPart | null>>();
  let current: { key: string; stop: () => void; mouth: () => Viseme } | null = null;

  const fetchPart = (requestId: string, part: number) => {
    const key = `${requestId}:${part}`;
    let found = kept.get(key);
    if (!found) {
      found = api.speak(requestId, part);
      kept.set(key, found);
      // a failure is not worth keeping
      void found.then((r) => r || kept.delete(key), () => kept.delete(key));
    }
    return found;
  };

  const stop = () => current?.stop();

  function speak(line: Line, options: VoiceOptions, on: Listener) {
    if (current?.key === line.key) return;
    stop();
    let over = false;
    let player: Player | null = null;
    let release = () => {};
    let mouth: () => Viseme = () => "rest";
    const end = (how: Parameters<Listener["end"]>[0]) => {
      if (over) return;
      over = true;
      current = null;
      player?.stop();
      release();
      on.level(0);
      on.caption("");
      on.end(how);
    };
    current = { key: line.key, stop: () => end("stopped"), mouth: () => mouth() };

    if (options.tts === "server") {
      const id = line.requestId;
      if (!id) return end("failed");
      player = (parts.play ?? playReply)((part) => fetchPart(id, part), { part: on.caption, done: () => end("done"), failed: () => end("failed") });
      if (!player) return end("failed");
      const p = player;
      mouth = () => p.mouth();
      const meter = setInterval(() => on.level(p.level()), 60);
      release = () => clearInterval(meter);
      return;
    }

    const voice = (options.tts === "device" ? (parts.device ?? deviceSpeaker)(options.language) : null) ?? (parts.mock ?? mockSpeaker)();
    void api.reserve("speak").then((r) => {
      if (over) return r && api.settle(r.id, 0);
      if (!r) return end("limit");
      const from = Date.now();
      const frames = estimate(line.text);
      const started = performance.now();
      mouth = () => at(frames, performance.now() - started);
      const cap = setTimeout(() => end("done"), r.seconds * 1000);
      release = () => {
        clearTimeout(cap);
        voice.stop();
        api.settle(r.id, (Date.now() - from) / 1000);
      };
      voice.speak(line.text, { level: on.level, done: () => end("done") });
    });
  }

  return { speak, stop, playing: () => current?.key ?? null, mouth: (): Viseme => current?.mouth() ?? "rest" };
}
