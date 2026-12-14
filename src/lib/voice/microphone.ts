/**
 * The visitor's microphone, only while a turn is being taken. Samples stay in memory, become one WAV when the
 * turn ends, and the device is released. Browser only.
 */
import { createSilenceDetector } from "./silence.ts";
import { downsample, encodeWav, loudness, normalize, RATE } from "./wav.ts";

export const microphoneSupported = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== "undefined";

type Open = { onFrame: (frame: Float32Array) => void };
type Handle = { rate: number; close: () => void };

async function openMicrophone({ onFrame }: Open): Promise<Handle> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true, channelCount: 1 } });
  const context = new AudioContext();
  const close = () => {
    stream.getTracks().forEach((t) => t.stop());
    void context.close().catch(() => {});
  };
  try {
    await context.audioWorklet.addModule("/ai/pcm-worklet.js");
    await context.resume();
    const node = new AudioWorkletNode(context, "cs-pcm", { numberOfOutputs: 1 });
    node.port.onmessage = (e: MessageEvent<Float32Array>) => onFrame(e.data);
    context.createMediaStreamSource(stream).connect(node);
    // a worklet nobody renders from can stay asleep: run it to a silent output so frames keep arriving
    const sink = context.createGain();
    sink.gain.value = 0;
    node.connect(sink).connect(context.destination);
    return { rate: context.sampleRate, close };
  } catch (error) {
    close();
    throw error;
  }
}

/** Asks the browser for the microphone and lets go at once: the permission step. */
export async function askMicrophone(): Promise<boolean> {
  try {
    (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop());
    return true;
  } catch {
    return false;
  }
}

export type Recording = {
  /** stops, releases the microphone, and gives the WAV; null if nothing was said */
  take: () => Uint8Array | null;
};

export function record(on: { level: (v: number) => void; end: () => void; failed: () => void }, { silenceMs, maxMs }: { silenceMs: number; maxMs: number }): Recording {
  const detect = createSilenceDetector({ silenceMs });
  const frames: Float32Array[] = [];
  let handle: Handle | null = null;
  let closed = false;
  let heard = false;
  let over = false;
  let length = 0;
  let painted = 0;
  const end = () => {
    if (over || closed) return;
    over = true;
    on.end();
  };
  void openMicrophone({
    onFrame(frame) {
      if (closed || over) return;
      frames.push(frame);
      length += frame.length;
      const now = performance.now();
      const level = loudness(frame);
      if (now - painted > 60) on.level((painted = now) && level);
      const state = detect(level, now);
      if (state === "speaking") heard = true;
      if (state === "finished" || state === "nothing" || (handle && length / handle.rate >= maxMs / 1000)) end();
    },
  }).then(
    (h) => {
      if (closed) return h.close();
      handle = h;
    },
    () => !closed && on.failed(),
  );
  return {
    take() {
      if (closed) return null;
      closed = true;
      handle?.close();
      if (!handle || !heard) return null;
      const all = new Float32Array(length);
      let at = 0;
      for (const f of frames) {
        all.set(f, at);
        at += f.length;
      }
      const samples = downsample(all, handle.rate);
      return encodeWav(normalize(samples.subarray(0, Math.floor((maxMs / 1000) * RATE))));
    },
  };
}

/** Listens only for someone speaking over the reply. Returns how to stop. */
export function watch(onFrame: (level: number, at: number) => void): () => void {
  let handle: Handle | null = null;
  let closed = false;
  void openMicrophone({ onFrame: (f) => !closed && onFrame(loudness(f), performance.now()) }).then(
    (h) => (closed ? h.close() : (handle = h)),
    () => {},
  );
  return () => {
    closed = true;
    handle?.close();
  };
}
