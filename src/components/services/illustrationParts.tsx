/** Shared isometric pieces for the service card drawings (ServiceIllustration.tsx, serviceDrawings.tsx). */

export type Pt = [number, number];
export const C = Math.cos(Math.PI / 6);
/** isometric projection: x runs down-right, y down-left, z up */
export const P = (x: number, y: number, z: number): Pt => [+((x - y) * C).toFixed(2), +((x + y) * 0.5 - z).toFixed(2)];
export const pts = (...p: Pt[]) => p.map((q) => q.join(",")).join(" ");
export const d = (...p: Pt[]) => "M" + p.map((q) => q.join(" ")).join(" L");

/** A box with its three visible faces. */
export function Box({ x, y, z, w, dp, h, accent = false }: { x: number; y: number; z: number; w: number; dp: number; h: number; accent?: boolean }) {
  const t = z + h;
  return (
    <g>
      <polygon className="si-r" points={pts(P(x + w, y, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x + w, y, t))} />
      <polygon className="si-l" points={pts(P(x, y + dp, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x, y + dp, t))} />
      <polygon className={accent ? "si-accent" : "si-top"} points={pts(P(x, y, t), P(x + w, y, t), P(x + w, y + dp, t), P(x, y + dp, t))} />
    </g>
  );
}

export const Plate = () => <Box x={0} y={0} z={0} w={40} dp={40} h={3} />;
export const G = 3; // plate top

/**
 * Build order: each piece drops into place one after another, the drawing
 * holds whole for a moment, then clears and builds again (owner, 13 Dec 2026:
 * "it should look like it is being built, one by one"). globals.css .si-b-*
 */
export const build = (step: number) => `si-b si-b-${step}`;

