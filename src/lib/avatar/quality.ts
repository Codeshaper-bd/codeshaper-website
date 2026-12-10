/** How much to draw on this device, and when to give up and use voice alone. No imports. */
export type Tier = "high" | "low" | "off";
export type Device = { webgl2: boolean; memoryGb?: number; cores?: number; saveData?: boolean; slowNetwork?: boolean; coarsePointer?: boolean };

export function startTier(d: Device): Tier {
  if (!d.webgl2 || d.saveData || d.slowNetwork || (d.memoryGb ?? 8) < 3 || (d.cores ?? 8) < 4) return "off";
  return d.coarsePointer || (d.memoryGb ?? 8) < 6 ? "low" : "high";
}

export const settings = (t: Exclude<Tier, "off">) => (t === "high" ? { pixelRatio: 2, fps: 60, shadows: true } : { pixelRatio: 1.25, fps: 30, shadows: false });

/** Called with recent frame times: drops a step when the device cannot keep up, and never climbs back. */
export function adapt(tier: Tier, frameMs: number[]): Tier {
  if (tier === "off" || frameMs.length < 30) return tier;
  const slow = [...frameMs].sort((a, b) => a - b)[Math.floor(frameMs.length * 0.9)];
  if (slow <= (tier === "high" ? 24 : 45)) return tier;
  return tier === "high" ? "low" : "off";
}
