/**
 * What a head model must be before it may be shown to anyone: licensed for this use, small enough, and able
 * to move the face the behaviour layer drives. Passing this does NOT mean it looks real: a person must judge
 * that on real phones. No imports.
 */
export type Manifest = {
  path: string;
  sha256: string;
  license: { name: string; url: string; commercialWebUse: boolean; reviewedBy: string };
  bytes: number;
  triangles: number;
  largestTexture: number;
  morphs: string[];
};

export const LIMITS = { bytes: 8_000_000, triangles: 70_000, texture: 2048 };

export function problems(m: Manifest, required: string[]): string[] {
  const out: string[] = [];
  if (!/^\/ai\/avatar\/[a-z0-9._-]+\.glb$/i.test(m.path)) out.push("the model must be a .glb served by this website under /ai/avatar/");
  if (!/^[a-f0-9]{64}$/.test(m.sha256)) out.push("a sha256 of the reviewed file is required");
  if (!m.license.commercialWebUse || !m.license.name || !m.license.url || !m.license.reviewedBy) out.push("a reviewed licence allowing commercial web use is required");
  if (m.bytes > LIMITS.bytes) out.push(`file over ${LIMITS.bytes / 1e6} MB`);
  if (m.triangles > LIMITS.triangles) out.push(`over ${LIMITS.triangles} triangles`);
  if (m.largestTexture > LIMITS.texture) out.push(`a texture over ${LIMITS.texture}px`);
  const missing = required.filter((r) => !m.morphs.includes(r));
  if (missing.length) out.push(`missing face shapes: ${missing.join(", ")}`);
  return out;
}
