import type { ReactNode } from "react";
import { P, pts, d, Box, type Pt } from "@/components/services/illustrationParts";

/**
 * "How do we do it?", the drawing beside the accordion (owner, 14 Dec 2026:
 * an artistic drawing that explains it, no card). An MVP construction site in
 * the service drawings' isometric hairline style (globals.css .svc-ill):
 *  · the blueprint of the whole product, dashed (MVP design);
 *  · the must-have blocks built first, a should-have one started (MVP design);
 *  · a crane placing the next block, week by week (product management);
 *  · a floating screen with the interface (UI/UX design);
 *  · a phone prototype with two users talking about it (prototyping & user testing);
 *  · a ticked badge over the build (product testing).
 * `active` is the accordion's open item: its part stays bright, the rest fades.
 */

type Part = 0 | 1 | 2 | 3 | 4; // the accordion's items, in order

const G = 3; // plate top
const CELL = 18;
const at = (i: number, j: number) => ({ x: 30 + i * (CELL + 2), y: 30 + j * (CELL + 2) });

/** the product's blocks: must-have built tall, should-have started, the rest only on the blueprint */
const BLOCKS: { i: number; j: number; h: number; tier: "must" | "should" | "later" }[] = [
  { i: 0, j: 0, h: 26, tier: "must" },
  { i: 1, j: 0, h: 16, tier: "must" },
  { i: 2, j: 0, h: 0, tier: "later" },
  { i: 0, j: 1, h: 12, tier: "must" },
  { i: 1, j: 1, h: 5, tier: "should" },
  { i: 2, j: 1, h: 0, tier: "later" },
  { i: 0, j: 2, h: 0, tier: "later" },
  { i: 1, j: 2, h: 0, tier: "later" },
  { i: 2, j: 2, h: 0, tier: "later" },
];

function Footprint({ x, y, w, dashed = true }: { x: number; y: number; w: number; dashed?: boolean }) {
  return <polygon points={pts(P(x, y, G), P(x + w, y, G), P(x + w, y + w, G), P(x, y + w, G))} className="si-line" strokeDasharray={dashed ? "2 2" : undefined} />;
}

function Person({ x, y }: { x: number; y: number }) {
  const r = 3.2;
  const lo = P(x, y, G);
  const hi = P(x, y, G + 9);
  const rx = r * 1.2247;
  const ry = r * 0.7071;
  const head = P(x, y, G + 13.5);
  return (
    <g>
      <path className="si-l" d={`M${lo[0] - rx} ${hi[1]} L${lo[0] - rx} ${lo[1]} A${rx} ${ry} 0 0 0 ${lo[0] + rx} ${lo[1]} L${lo[0] + rx} ${hi[1]} Z`} />
      <ellipse cx={hi[0]} cy={hi[1]} rx={rx} ry={ry} className="si-top" />
      <circle cx={head[0]} cy={head[1]} r={2.8} className="si-top" />
    </g>
  );
}

function Label({ p, children, on, anchor = "start" }: { p: Pt; children: ReactNode; on: boolean; anchor?: "start" | "end" | "middle" }) {
  return (
    <text
      x={p[0]}
      y={p[1]}
      textAnchor={anchor}
      className="font-urbanist transition-[fill] duration-300"
      style={{ fontSize: 5.4, fontWeight: 600, letterSpacing: 0.2, stroke: "none", fill: on ? "var(--color-brand)" : "var(--color-ink-faint)" }}
    >
      {children}
    </text>
  );
}

/** The five parts' captions, in accordion order (people, screen, blueprint, QA badge, crane). */
export const MVP_SCENE_LABELS = ["Prototype & user testing", "UI/UX design", "MVP design: must-haves first", "Product testing", "Product management"];

export default function MvpBuildScene({ active, labels = MVP_SCENE_LABELS }: { active: number; labels?: string[] }) {
  const show = (part: Part) => `transition-opacity duration-500 ${active === part ? "opacity-100" : "opacity-45"}`;

  // the crane: mast on the left, its jib running along x over the blocks, the hook over the second one
  const mastTop = 74;
  const MY = 39; // the jib's line
  const jibA = P(12, MY, mastTop);
  const jibB = P(76, MY, mastTop);
  const back = P(-6, MY, mastTop);
  const apex = P(12, MY, mastTop + 9);
  const hook: [number, number] = [59, MY];
  const cableTop = P(hook[0], hook[1], mastTop);
  const cableEnd = P(hook[0], hook[1], 46);

  // the floating screen (UI/UX), facing the lower left
  const sx = 70, sy = -8, sz = 42;
  const face = (u: number, v: number) => P(sx + u, sy + 2, sz + v);
  const rect = (u0: number, v0: number, u1: number, v1: number) => pts(face(u0, v0), face(u1, v0), face(u1, v1), face(u0, v1));

  // the phone prototype (front left)
  const px = 4, py = 58;
  const pface = (u: number, v: number) => P(px + u, py + 2, G + v);
  const prect = (u0: number, v0: number, u1: number, v1: number) => pts(pface(u0, v0), pface(u1, v0), pface(u1, v1), pface(u0, v1));

  const badge = P(100, 46, 38);
  const bubble = P(30, 78, 30);

  return (
    <div className="relative">
      {/* a soft light behind the drawing */}
      <div aria-hidden className="absolute inset-[12%] -z-10 rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(closest-side, var(--color-brand-soft), transparent)" }} />
      <svg
        viewBox="-100 -72 210 190"
        role="img"
        aria-label="An MVP being built like a building: the whole product drawn as a dashed blueprint, the must-have blocks built first, a crane placing the next block, a floating screen with the interface, two users testing a phone prototype, and a ticked quality badge"
        className="svc-ill si-tone-violet h-auto w-full overflow-visible"
        style={{ strokeWidth: 0.55 }}
      >
        {/* the site: a plate */}
        <Box x={0} y={0} z={0} w={100} dp={100} h={G} />

        {/* the crane's mast, at the back */}
        <g className={show(4)}>
          <Box x={10} y={MY - 2} z={G} w={4} dp={4} h={mastTop - G} />
          {[10, 22, 34, 46, 58].map((z) => (
            <path key={z} d={d(P(10, MY + 2, z), P(14, MY + 2, z + 6), P(10, MY + 2, z + 12))} className="si-line" />
          ))}
        </g>

        {/* MVP design: the blueprint of the whole product, then the blocks */}
        <g className={show(2)}>
          <polygon points={pts(P(26, 26, G), P(92, 26, G), P(92, 92, G), P(26, 92, G))} className="si-line-brand" strokeDasharray="3 2.5" />
          {BLOCKS.filter((b) => b.tier === "later").map((b) => {
            const { x, y } = at(b.i, b.j);
            return <Footprint key={`${b.i}${b.j}`} x={x} y={y} w={CELL} />;
          })}
          {BLOCKS.filter((b) => b.tier !== "later")
            .sort((a, b) => a.i + a.j - (b.i + b.j))
            .map((b) => {
              const { x, y } = at(b.i, b.j);
              return <Box key={`${b.i}${b.j}`} x={x} y={y} z={G} w={CELL} dp={CELL} h={b.h} accent={b.tier === "must" && b.i + b.j === 0} />;
            })}
        </g>

        {/* product management: the jib, the cable and the next block on its way down */}
        <g className={show(4)}>
          <path d={d(back, jibA, jibB)} className="si-line" style={{ strokeWidth: 1.1 }} />
          <path d={d(apex, jibB)} className="si-line" strokeDasharray="1.5 1.5" />
          <path d={d(apex, back)} className="si-line" />
          <path d={d(apex, jibA)} className="si-line" />
          <Box x={-8} y={MY - 3} z={mastTop - 6} w={6} dp={6} h={6} />
          <Box x={11} y={MY - 3} z={mastTop - 9} w={6} dp={6} h={6} accent />
          <path d={d(cableTop, cableEnd)} className="si-line" />
          <g className="si-float">
            <Box x={hook[0] - 7} y={hook[1] - 7} z={38} w={14} dp={14} h={8} accent />
          </g>
        </g>

        {/* UI/UX design: the floating screen */}
        <g className={show(1)}>
          <g className="si-float" style={{ animationDelay: "-1.2s" }}>
            <Box x={sx} y={sy} z={sz} w={34} dp={2} h={24} />
            <polygon points={rect(1.5, 19.5, 32.5, 22.5)} className="si-r" />
            <polygon points={rect(2.5, 4, 14, 16.5)} className="si-accent" />
            <path d={d(face(17, 15), face(31, 15))} className="si-line" />
            <path d={d(face(17, 11.5), face(28, 11.5))} className="si-line" />
            <path d={d(face(17, 8), face(25, 8))} className="si-line" />
            <polygon points={rect(17, 3, 24, 5.5)} className="si-accent" />
          </g>
        </g>

        {/* prototyping & user testing: the phone, two users, what they say */}
        <g className={show(0)}>
          <Box x={px} y={py} z={G} w={13} dp={2} h={24} />
          <polygon points={prect(1.5, 3, 11.5, 21)} className="si-top" />
          <polygon points={prect(2.5, 13, 10.5, 19)} className="si-accent" />
          <path d={d(pface(3, 10), pface(10, 10))} className="si-line" />
          <path d={d(pface(3, 7), pface(8, 7))} className="si-line" />
          <Person x={12} y={76} />
          <Person x={26} y={72} />
          <g className="si-float" style={{ animationDelay: "-0.6s" }}>
            <rect x={bubble[0] - 2} y={bubble[1] - 7} width={18} height={10} rx={4} className="si-top" />
            <path d={`M${bubble[0] + 2} ${bubble[1] + 3} l-2 4 l5 -4`} className="si-top" />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={bubble[0] + 3 + k * 4.5} cy={bubble[1] - 2} r={1.1} className="si-fill-brand" />
            ))}
          </g>
        </g>

        {/* product testing: the ticked badge over the build */}
        <g className={show(3)}>
          <path d={d(badge, P(72, 44, 18))} className="si-line" strokeDasharray="1.5 1.8" />
          <circle cx={badge[0]} cy={badge[1]} r={8.5} className="si-accent" />
          <path d={`M${badge[0] - 3.8} ${badge[1]} l2.8 2.8 l5 -5.6`} className="si-line" style={{ strokeWidth: 1.3 }} />
          <circle cx={badge[0]} cy={badge[1]} r={12} className="si-line si-pulse" strokeDasharray="1.5 2" />
        </g>

        {/* what each part is, outside the drawing */}
        <Label p={[apex[0], apex[1] - 6]} on={active === 4} anchor="middle">{labels[4]}</Label>
        <Label p={[82, -44]} on={active === 1} anchor="middle">{labels[1]}</Label>
        <Label p={[badge[0] + 19, badge[1] + 2]} on={active === 3}>{labels[3]}</Label>
        <Label p={[-58, 97]} on={active === 0} anchor="middle">{labels[0]}</Label>
        <Label p={[14, 113]} on={active === 2}>{labels[2]}</Label>
      </svg>
    </div>
  );
}
