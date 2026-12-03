/**
 * Mouth shapes over time, for lip-sync. A speech engine that reports real visemes or phoneme timings
 * replaces `estimate`; the renderer only ever reads `at`. The estimate comes from spelling, so it is a
 * stand-in for English test speech, not accurate lip-sync. Shape names follow the common ARKit-free set. No imports.
 */
export const VISEMES = ["rest", "closed", "open", "wide", "round", "teeth", "tongue"] as const;
export type Viseme = (typeof VISEMES)[number];
export type VisemeFrame = { viseme: Viseme; start: number; end: number };

const shapeOf = (c: string): Viseme =>
  "mbp".includes(c) ? "closed" : "a".includes(c) ? "open" : "eiy".includes(c) ? "wide" : "ouw".includes(c) ? "round" : "fv".includes(c) ? "teeth" : "ldtn".includes(c) ? "tongue" : "rest";

export function estimate(text: string, msPerLetter = 70): VisemeFrame[] {
  const out: VisemeFrame[] = [];
  let t = 0;
  for (const c of text.toLowerCase()) {
    const viseme = shapeOf(c);
    const length = c === " " ? msPerLetter : /[.,!?;:]/.test(c) ? msPerLetter * 4 : msPerLetter;
    const last = out.at(-1);
    if (last && last.viseme === viseme) last.end += length;
    else out.push({ viseme, start: t, end: t + length });
    t += length;
  }
  return out;
}

/** Real timing from the speech engine: one entry per character, in seconds. */
export function fromMarks(marks: { chars: string[]; starts: number[]; ends: number[] }): VisemeFrame[] {
  const out: VisemeFrame[] = [];
  marks.chars.forEach((c, i) => {
    const start = marks.starts[i] * 1000;
    const end = Math.max(start, marks.ends[i] * 1000);
    // scripts other than Latin have no spelling rule here: the mouth opens for any letter
    const viseme = /\p{L}/u.test(c) && !/[a-z]/i.test(c) ? "open" : shapeOf(c.toLowerCase());
    const last = out.at(-1);
    if (last && last.viseme === viseme && start - last.end < 1) last.end = end;
    else out.push({ viseme, start, end });
  });
  return out;
}

export function at(frames: VisemeFrame[], ms: number): Viseme {
  let lo = 0;
  let hi = frames.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ms < frames[mid].start) hi = mid - 1;
    else if (ms >= frames[mid].end) lo = mid + 1;
    else return frames[mid].viseme;
  }
  return "rest";
}
