/**
 * Decides when someone has finished speaking, from loudness alone (0..1). Pure, so a real microphone and the
 * mock feed the same code. It never fires before speech, and says so when nobody spoke at all. No imports.
 */
export type Silence = "waiting" | "speaking" | "finished" | "nothing";

export function createSilenceDetector({ silenceMs, threshold = 0.12, giveUpMs = 8000 }: { silenceMs: number; threshold?: number; giveUpMs?: number }) {
  let started: number | null = null;
  let heard = false;
  let quietSince: number | null = null;
  let done: Silence | null = null;

  return (level: number, at: number): Silence => {
    if (done) return done;
    started ??= at;
    if (level >= threshold) {
      heard = true;
      quietSince = null;
      return "speaking";
    }
    if (!heard) return at - started >= giveUpMs ? (done = "nothing") : "waiting";
    quietSince ??= at;
    return at - quietSince >= silenceMs ? (done = "finished") : "speaking";
  };
}
