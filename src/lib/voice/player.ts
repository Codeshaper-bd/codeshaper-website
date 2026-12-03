/**
 * Plays a reply piece by piece as the pieces arrive, with the loudness and the mouth shape of what is being
 * heard right now (both read from the audio clock, so the face cannot drift from the voice). Browser only.
 */
import { at, estimate, fromMarks, type Viseme, type VisemeFrame } from "./visemes.ts";
import type { SpeechPart } from "./client.ts";

let shared: AudioContext | null = null;
/** Call from a tap or click: browsers only let sound start from one. */
export function unlockAudio(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  shared ??= new AudioContext();
  void shared.resume().catch(() => {});
  return shared;
}

export type Player = { stop: () => void; mute: (muted: boolean) => void; level: () => number; mouth: () => Viseme };

export function playReply(
  fetchPart: (part: number) => Promise<SpeechPart | null>,
  on: { part: (text: string) => void; done: () => void; failed: () => void },
): Player | null {
  const context = unlockAudio();
  if (!context) return null;
  const gain = context.createGain();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  gain.connect(context.destination);
  analyser.connect(gain);
  const samples = new Float32Array(analyser.fftSize);
  let source: AudioBufferSourceNode | null = null;
  let frames: VisemeFrame[] = [];
  let started = 0;
  let stopped = false;

  const load = async (part: number) => {
    const p = await fetchPart(part);
    if (!p || stopped) return null;
    const bytes = Uint8Array.from(atob(p.audio), (c) => c.charCodeAt(0));
    return { p, buffer: await context.decodeAudioData(bytes.buffer) };
  };

  void (async () => {
    let next = load(0);
    for (let part = 0; ; part++) {
      const current = await next.catch(() => null);
      if (stopped) return;
      // the text is on screen whatever happens to the sound
      if (!current) return part === 0 ? on.failed() : on.done();
      const more = part + 1 < current.p.parts;
      if (more) {
        next = load(part + 1);
        // looked at in the next turn of the loop
        next.catch(() => {});
      }
      frames = current.p.marks ? fromMarks(current.p.marks) : estimate(current.p.text, (current.buffer.duration * 1000) / Math.max(1, current.p.text.length));
      on.part(current.p.text);
      await new Promise<void>((resolve) => {
        source = context.createBufferSource();
        source.buffer = current.buffer;
        source.connect(analyser);
        source.onended = () => resolve();
        started = context.currentTime;
        source.start();
      });
      if (stopped) return;
      if (!more) return on.done();
    }
  })();

  const playing = () => !stopped && !!source;
  return {
    stop() {
      stopped = true;
      try {
        source?.stop();
      } catch {
        /* not started */
      }
      gain.disconnect();
    },
    mute: (muted) => {
      gain.gain.value = muted ? 0 : 1;
    },
    level() {
      if (!playing()) return 0;
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += s * s;
      return Math.min(1, Math.sqrt(sum / samples.length) * 5);
    },
    mouth: () => (playing() ? at(frames, (context.currentTime - started) * 1000) : "rest"),
  };
}
