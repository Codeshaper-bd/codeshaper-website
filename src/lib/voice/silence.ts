/**
 * Decides when someone has finished speaking, from loudness alone (0..1). Pure, so a real microphone and the
 * mock feed the same code. It never fires before speech, and says so when nobody spoke at all. No imports.
 *
 * The threshold adapts to the room: the quietest level seen so far is the noise floor, and speech must clear
 * both an absolute minimum and a margin over that floor. A constant fan therefore ends a turn like silence
 * does, instead of holding the microphone open forever.
 */
export type Silence = "waiting" | "speaking" | "finished" | "nothing";

export function createSilenceDetector({ silenceMs, threshold = 0.07, giveUpMs = 8000 }: { silenceMs: number; threshold?: number; giveUpMs?: number }) {
  let started: number | null = null;
  let heard = false;
  let quietSince: number | null = null;
  let done: Silence | null = null;
  let floor = Number.POSITIVE_INFINITY;
  let lastAt: number | null = null;

  return (level: number, at: number): Silence => {
    if (done) return done;
    started ??= at;
    const dt = lastAt === null ? 0 : Math.max(0, Math.min(1000, at - lastAt));
    lastAt = at;
    if (level < floor) floor = level;
    const speech = level >= Math.max(threshold, floor * 2.2);
    if (!speech) {
      // creep up towards a louder room, slowly: a fan that starts during the turn becomes the new floor
      floor += (level - floor) * (1 - Math.exp(-dt / 5000));
    }
    if (speech) {
      heard = true;
      quietSince = null;
      return "speaking";
    }
    if (!heard) return at - started >= giveUpMs ? (done = "nothing") : "waiting";
    quietSince ??= at;
    return at - quietSince >= silenceMs ? (done = "finished") : "speaking";
  };
}
