/** Microphone samples to the one format the server accepts: 16 kHz mono PCM16 WAV. Pure. No imports. */
export const RATE = 16000;

export function downsample(input: Float32Array, from: number, to = RATE): Float32Array {
  if (from === to) return input;
  const step = from / to;
  const out = new Float32Array(Math.floor(input.length / step));
  for (let i = 0; i < out.length; i++) {
    // the mean of the samples this one stands for: enough of a filter for speech
    const a = Math.floor(i * step);
    const b = Math.min(input.length, Math.max(a + 1, Math.floor((i + 1) * step)));
    let sum = 0;
    for (let j = a; j < b; j++) sum += input[j];
    out[i] = sum / (b - a);
  }
  return out;
}

/** A quiet voice is turned up towards a clear peak, within a cap: Whisper hears a near-silent WAV as silence. */
export function normalize(samples: Float32Array, target = 0.9, maxGain = 20): Float32Array {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  if (!peak || peak >= target) return samples;
  const gain = Math.min(target / peak, maxGain);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * gain;
  return out;
}

export function encodeWav(samples: Float32Array, rate = RATE): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
  return bytes;
}

/** Loudness 0..1, scaled so ordinary speech sits well above the silence threshold. */
export function loudness(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.min(1, Math.sqrt(sum / (frame.length || 1)) * 6);
}

export function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Someone talking over the reply: loud enough for long enough. A cough or a click is not. */
export function createBargeIn({ threshold = 0.3, ms = 350 } = {}) {
  let since: number | null = null;
  return (level: number, at: number): boolean => {
    if (level < threshold) {
      since = null;
      return false;
    }
    since ??= at;
    return at - since >= ms;
  };
}
