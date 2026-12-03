/**
 * What a digital face does at a moment in time, as morph-target weights (the ARKit blendshape names that
 * realistic head models commonly carry). Pure and repeatable: a renderer only copies the numbers onto a model.
 * Lip shapes come from viseme frames, so real speech timings can replace the estimate. Type-only imports.
 */
import type { Viseme } from "../voice/visemes.ts";

export type FaceState = "idle" | "listening" | "thinking" | "speaking";
export type Weights = Record<string, number>;

const LIPS: Record<Viseme, Weights> = {
  rest: {},
  closed: { mouthClose: 0.5, mouthPressLeft: 0.35, mouthPressRight: 0.35 },
  open: { jawOpen: 0.45 },
  wide: { jawOpen: 0.18, mouthStretchLeft: 0.3, mouthStretchRight: 0.3 },
  round: { jawOpen: 0.22, mouthFunnel: 0.45, mouthPucker: 0.3 },
  teeth: { jawOpen: 0.1, mouthRollLower: 0.45 },
  tongue: { jawOpen: 0.22, tongueOut: 0.08 },
};

/** restrained on purpose: large expressions are what read as uncanny */
const MOOD: Record<FaceState, Weights> = {
  idle: { mouthSmileLeft: 0.08, mouthSmileRight: 0.08 },
  listening: { mouthSmileLeft: 0.12, mouthSmileRight: 0.12, browInnerUp: 0.1 },
  thinking: { browInnerUp: 0.16, eyeLookUpLeft: 0.2, eyeLookUpRight: 0.2 },
  speaking: { mouthSmileLeft: 0.06, mouthSmileRight: 0.06 },
};

export const REQUIRED_MORPHS = [...new Set([...Object.values(LIPS), ...Object.values(MOOD)].flatMap(Object.keys).concat("eyeBlinkLeft", "eyeBlinkRight", "eyeLookInLeft", "eyeLookInRight", "eyeLookOutLeft", "eyeLookOutRight"))].sort();

/** a repeatable stand-in for randomness, 0..1 */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Blinks come every 2 to 6 seconds and last about 150 ms. Returns how closed the lids are. */
export function blink(ms: number, seed = 1): number {
  const slot = Math.floor(ms / 4000);
  const at = slot * 4000 + 1000 + noise(slot + seed) * 2000;
  const t = (ms - at) / 150;
  return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI);
}

/** Small gaze shifts, mostly towards the viewer. -1..1 sideways. */
export function gaze(ms: number, seed = 1): number {
  const slot = Math.floor(ms / 1700);
  const target = noise(slot * 3 + seed) < 0.65 ? 0 : (noise(slot * 7 + seed) - 0.5) * 0.5;
  const before = noise((slot - 1) * 3 + seed) < 0.65 ? 0 : (noise((slot - 1) * 7 + seed) - 0.5) * 0.5;
  // eyes jump: the move takes 80 ms, then holds
  return before + (target - before) * Math.min(1, (ms - slot * 1700) / 80);
}

export type Face = { weights: Weights; head: { pitch: number; yaw: number }; breath: number };

export function face(state: FaceState, ms: number, viseme: Viseme = "rest", reducedMotion = false): Face {
  const weights: Weights = { ...MOOD[state] };
  if (state === "speaking") for (const [k, v] of Object.entries(LIPS[viseme])) weights[k] = Math.min(1, (weights[k] ?? 0) + v);
  const lids = blink(ms);
  weights.eyeBlinkLeft = weights.eyeBlinkRight = lids;
  const side = reducedMotion ? 0 : gaze(ms);
  weights.eyeLookOutLeft = weights.eyeLookInRight = Math.max(0, -side);
  weights.eyeLookInLeft = weights.eyeLookOutRight = Math.max(0, side);
  const sway = reducedMotion ? 0 : 1;
  return {
    weights,
    // radians; under two degrees
    head: { pitch: sway * 0.014 * Math.sin(ms / 2300), yaw: sway * 0.022 * Math.sin(ms / 3700) },
    breath: sway * (0.5 + 0.5 * Math.sin(ms / 650)),
  };
}

/** Moves towards the target without snapping (lids are fast, the rest soft). */
export function ease(from: Weights, to: Weights, dtMs: number): Weights {
  const out: Weights = {};
  for (const k of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const rate = k.startsWith("eyeBlink") ? 1 : Math.min(1, dtMs / 70);
    out[k] = (from[k] ?? 0) + ((to[k] ?? 0) - (from[k] ?? 0)) * rate;
  }
  return out;
}
