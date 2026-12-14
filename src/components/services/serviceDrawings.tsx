import type { CSSProperties, ReactNode } from "react";
import { P, pts, d, Box, Plate, G, build, type Pt } from "./illustrationParts";

/**
 * Drawings for every service card outside AI Agents & Automation (owner,
 * 14 Dec 2026: "icons like the AI page's, relevant to each service"). Same
 * isometric hairline style, soft tones and build loop as ServiceIllustration.tsx;
 * illustrations only, no logos, names or numbers.
 */

const Step = ({ n, children }: { n: number; children: ReactNode }) => <g className={build(n)}>{children}</g>;
const Dot = ({ p, r = 1.4, className = "si-fill-ink" }: { p: Pt; r?: number; className?: string }) => <circle cx={p[0]} cy={p[1]} r={r} className={className} />;
const Line = ({ a, b, className = "si-line" }: { a: Pt; b: Pt; className?: string }) => <path d={d(a, b)} className={className} />;
/** a circle lying flat at height z */
function Ring({ x, y, z, r, className = "si-top", style }: { x: number; y: number; z: number; r: number; className?: string; style?: CSSProperties }) {
  const c = P(x, y, z);
  return <ellipse cx={c[0]} cy={c[1]} rx={r * 1.2247} ry={r * 0.7071} className={className} style={style} />;
}
/** an upright cylinder (a database, a coin) */
function Cylinder({ x, y, z, r, h, accent = false }: { x: number; y: number; z: number; r: number; h: number; accent?: boolean }) {
  const lo = P(x, y, z);
  const hi = P(x, y, z + h);
  const rx = +(r * 1.2247).toFixed(2);
  const ry = +(r * 0.7071).toFixed(2);
  return (
    <g>
      <path className="si-l" d={`M${lo[0] - rx} ${hi[1]} L${lo[0] - rx} ${lo[1]} A${rx} ${ry} 0 0 0 ${lo[0] + rx} ${lo[1]} L${lo[0] + rx} ${hi[1]} Z`} />
      <ellipse cx={hi[0]} cy={hi[1]} rx={rx} ry={ry} className={accent ? "si-accent" : "si-top"} />
    </g>
  );
}
/** an upright board (a screen, a page) whose face looks to the lower left */
const Board = ({ x, y, z = G, w, h, accent }: { x: number; y: number; z?: number; w: number; h: number; accent?: boolean }) => <Box x={x} y={y} z={z} w={w} dp={2} h={h} accent={accent} />;
/** a point on that board's face: u across, v up */
const face = (x: number, y: number, z: number = G) => (u: number, v: number) => P(x + u, y + 2, z + v);
/** a filled rectangle on a board's face */
const Rect = ({ f, u0, v0, u1, v1, className = "si-top" }: { f: ReturnType<typeof face>; u0: number; v0: number; u1: number; v1: number; className?: string }) => (
  <polygon points={pts(f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1))} className={className} />
);
/** a four-point sparkle */
function Sparkle({ c, s = 4, className = "si-pulse si-fill-brand" }: { c: Pt; s?: number; className?: string }) {
  const k = s * 0.28;
  const [x, y] = c;
  return <polygon className={className} points={pts([x, y - s], [x + k, y - k], [x + s, y], [x + k, y + k], [x, y + s], [x - k, y + k], [x - s, y], [x - k, y - k])} />;
}
/** a mouse pointer with its tip at c */
const Cursor = ({ c }: { c: Pt }) => (
  <polygon className="si-top" points={pts(c, [c[0], c[1] + 6.5], [c[0] + 1.7, c[1] + 4.8], [c[0] + 3.1, c[1] + 7.4], [c[0] + 4.2, c[1] + 6.8], [c[0] + 2.8, c[1] + 4.3], [c[0] + 4.9, c[1] + 4])} />
);
/** a dot travelling along a path, forever */
const Packet = ({ path, dur = "3.2s" }: { path: string; dur?: string }) => (
  <circle r={1.8} className="si-packet si-fill-brand">
    <animateMotion dur={dur} repeatCount="indefinite" path={path} />
  </circle>
);
/** three dots that type */
const Typing = ({ at }: { at: (i: number) => Pt }) => (
  <>
    {[0, 1, 2].map((i) => (
      <Dot key={i} p={at(i)} r={1.1} className={`si-type si-type-${i} si-fill-ink`} />
    ))}
  </>
);
/** a bag's handle over a box top */
const Handle = ({ a, b, lift }: { a: Pt; b: Pt; lift: number }) => (
  <path d={`M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - lift} ${b[0]} ${b[1]}`} className="si-line" style={{ strokeWidth: 1.3 }} />
);

/* ── AI Software Development ─────────────────────────────────────────── */

/** SaaS: the platform's layers stack up, then its users light up on top. */
function Saas() {
  return (
    <>
      <Plate />
      {[0, 1, 2].map((i) => (
        <Step key={i} n={i}>
          <Box x={7} y={7} z={G + 2 + i * 6} w={26} dp={26} h={2.5} accent={i === 2} />
        </Step>
      ))}
      <Step n={3}>
        {[
          [13, 13],
          [27, 13],
          [13, 27],
        ].map(([x, y]) => (
          <Dot key={`${x}-${y}`} p={P(x, y, G + 16.5)} r={1.3} />
        ))}
        <Dot p={P(20, 20, G + 16.5)} r={2} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** MVP: the first small piece is built, then the outline of the full product appears around it. */
function Mvp() {
  const [x, y, w, h, z] = [8, 8, 24, 20, G];
  const e = (a: Pt, b: Pt) => <path d={d(a, b)} className="si-line si-dash si-soft" />;
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={x} y={y + 12} z={z} w={12} dp={12} h={10} accent />
      </Step>
      <Step n={1}>
        {e(P(x, y, z + h), P(x + w, y, z + h))}
        {e(P(x + w, y, z + h), P(x + w, y + w, z + h))}
        {e(P(x + w, y + w, z + h), P(x, y + w, z + h))}
        {e(P(x, y + w, z + h), P(x, y, z + h))}
      </Step>
      <Step n={2}>
        {e(P(x + w, y, z), P(x + w, y, z + h))}
        {e(P(x + w, y + w, z), P(x + w, y + w, z + h))}
        {e(P(x + w, y, z), P(x + w, y + w, z))}
        {e(P(x + 12, y + w, z), P(x + w, y + w, z))}
      </Step>
      <Step n={3}>
        <Dot p={P(x + 6, y + 18, z + 13)} r={1.8} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Generative AI: a page appears, lines write themselves, then a sparkle. */
function GenerativeAi() {
  const f = face(4, 8);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={26} h={18} />
      </Step>
      {[13, 9, 5].map((v, i) => (
        <Step key={v} n={1 + i}>
          <Line a={f(4, v)} b={f(i === 2 ? 14 : 21, v)} className="si-line si-soft" />
        </Step>
      ))}
      <Step n={4}>
        <Sparkle c={P(33, 6, G + 25)} s={4.5} />
        <Sparkle c={P(36, 14, G + 17)} s={2.4} className="si-pulse si-delay si-fill-brand" />
      </Step>
    </>
  );
}

/** Web applications: the browser window, its bar, the content, then a scan across it. */
function WebApp() {
  const [w, h] = [30, 20];
  const f = face(4, 8);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={w} h={h} />
      </Step>
      <Step n={1}>
        <Line a={f(0, h - 4)} b={f(w, h - 4)} />
        {[2, 4.5, 7].map((u) => (
          <Dot key={u} p={f(u, h - 2)} r={0.8} />
        ))}
      </Step>
      <Step n={2}>
        <Rect f={f} u0={3} v0={3} u1={12} v1={12} className="si-accent" />
      </Step>
      <Step n={3}>
        {[12, 8, 4].map((v, i) => (
          <Line key={v} a={f(15, v)} b={f([27, 25, 21][i], v)} className="si-line si-soft" />
        ))}
      </Step>
      <Step n={4}>
        <path d={d(f(1.5, 1.5), f(1.5, h - 5.5))} className="si-scan si-line-brand" />
      </Step>
    </>
  );
}

/** Enterprise applications: the buildings of a large organisation rise one by one. */
function Enterprise() {
  const towers = [
    { x: 4, y: 4, w: 10, h: 22 },
    { x: 20, y: 5, w: 12, h: 14 },
    { x: 6, y: 21, w: 12, h: 9, accent: true },
    { x: 24, y: 24, w: 10, h: 6 },
  ];
  return (
    <>
      <Plate />
      {towers.map((t, i) => (
        <Step key={i} n={i}>
          <Box x={t.x} y={t.y} z={G} w={t.w} dp={t.w} h={t.h} accent={t.accent} />
        </Step>
      ))}
      <Step n={4}>
        <Dot p={P(9, 9, G + 25)} r={1.8} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Mobile apps: the phone, its app tiles, then a notification. */
function Mobile() {
  const [w, h] = [14, 26];
  const f = face(13, 12);
  return (
    <>
      <Plate />
      <Step n={0}>
        <g className="si-float">
          <Board x={13} y={12} w={w} h={h} />
          <Line a={f(5, h - 2)} b={f(9, h - 2)} />
        </g>
      </Step>
      <Step n={1}>
        <g className="si-float">
          <Rect f={f} u0={2} v0={15} u1={6} v1={19} className="si-accent" />
          <Rect f={f} u0={8} v0={15} u1={12} v1={19} />
        </g>
      </Step>
      <Step n={2}>
        <g className="si-float">
          <Rect f={f} u0={2} v0={9} u1={6} v1={13} />
          <Rect f={f} u0={8} v0={9} u1={12} v1={13} className="si-accent" />
          <Line a={f(4, 4)} b={f(10, 4)} className="si-line si-soft" />
        </g>
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Dot p={f(14, h + 0.5)} r={2} className="si-pulse si-fill-brand" />
        </g>
      </Step>
    </>
  );
}

/** QA & test automation: a checklist, ticked row by row. */
function Qa() {
  const f = face(6, 8);
  const rows = [15, 9, 3];
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={6} y={8} w={26} h={20} />
        {rows.map((v) => (
          <g key={v}>
            <Rect f={f} u0={3} v0={v} u1={7} v1={v + 4} />
            <Line a={f(10, v + 2)} b={f(22, v + 2)} className="si-line si-soft" />
          </g>
        ))}
      </Step>
      {rows.map((v, i) => (
        <Step key={v} n={1 + i}>
          <path d={d(f(3.8, v + 2.2), f(5, v + 0.9), f(7.6, v + 4.6))} className="si-line-brand" />
        </Step>
      ))}
    </>
  );
}

/* ── AI Integration & Infrastructure ─────────────────────────────────── */

/** AI integration: your system, the AI, then the connection and data flowing. */
function Integration() {
  const route = d(P(8, 28, G), P(20, 20, G), P(32, 12, G));
  return (
    <>
      <Plate />
      <Step n={2}>
        <path d={route} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={1}>
        <Box x={26} y={6} z={G} w={12} dp={12} h={12} accent />
        <Sparkle c={P(32, 12, G + 17)} s={2.6} />
      </Step>
      <Step n={0}>
        <Box x={2} y={22} z={G} w={12} dp={12} h={8} />
      </Step>
      <Step n={3}>
        <Packet path={route} />
      </Step>
    </>
  );
}

/** RAG: your documents stack up, then an answer appears, drawn from them. */
function Rag() {
  const route = d(P(9, 25, G + 8), P(30, 10, G + 14));
  return (
    <>
      <Plate />
      {[1, 4, 7].map((z, i) => (
        <Step key={z} n={i}>
          <Box x={2 + i} y={16 - i} z={G + z} w={14} dp={18} h={1.5} />
        </Step>
      ))}
      <Step n={3}>
        <path d={route} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={4}>
        <g className="si-float">
          <Box x={22} y={4} z={G + 14} w={16} dp={12} h={2.5} accent />
          <Typing at={(i) => P(26 + i * 4, 16, G + 16.5)} />
        </g>
      </Step>
    </>
  );
}

/** MCP servers: the server rack, its lights, then links out to the tools. */
function Mcp() {
  const right = d(P(28, 20, G), P(34, 6, G));
  const left = d(P(20, 28, G), P(6, 34, G));
  return (
    <>
      <Plate />
      <Step n={3}>
        <path d={right} className="si-line si-dash" fill="none" />
        <Box x={30} y={0} z={G} w={8} dp={8} h={5} />
      </Step>
      {[0, 6, 12].map((z, i) => (
        <Step key={z} n={i}>
          <Box x={12} y={12} z={G + z} w={16} dp={16} h={5} accent={i === 2} />
          <Dot p={P(15, 28, G + z + 2.5)} r={1} className="si-pulse si-fill-brand" />
        </Step>
      ))}
      <Step n={4}>
        <path d={left} className="si-line si-dash" fill="none" />
        <Box x={2} y={30} z={G} w={8} dp={8} h={5} />
      </Step>
    </>
  );
}

/** Data engineering: two stores, the pipeline between them, then data moving. */
function DataEngineering() {
  const route = d(P(9, 29, G + 9), P(20, 20, G + 9), P(29, 9, G + 9));
  return (
    <>
      <Plate />
      <Step n={0}>
        <Cylinder x={29} y={9} z={G} r={7} h={9} />
      </Step>
      <Step n={1}>
        <Box x={16} y={16} z={G} w={8} dp={8} h={6} />
      </Step>
      <Step n={2}>
        <Cylinder x={9} y={29} z={G} r={7} h={9} accent />
      </Step>
      <Step n={3}>
        <path d={route} className="si-line si-dash" fill="none" />
        <Packet path={route} dur="2.6s" />
      </Step>
    </>
  );
}

/** Legacy modernisation: the old system, the new one, then everything moves across. */
function Legacy() {
  const route = d(P(8, 26, G + 10), P(30, 10, G + 14));
  return (
    <>
      <Plate />
      <Step n={1}>
        <Box x={24} y={4} z={G} w={12} dp={12} h={14} accent />
      </Step>
      <Step n={0}>
        <Box x={2} y={20} z={G} w={12} dp={12} h={10} />
        <path d={d(P(4, 32, G + 7), P(7, 32, G + 4.5), P(9, 32, G + 6))} className="si-line si-soft" />
      </Step>
      <Step n={2}>
        <path d={route} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={3}>
        <Packet path={route} />
      </Step>
    </>
  );
}

/** Private LLMs: the walls go up, then the model sits safely inside. */
function PrivateLlm() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={3} y={3} z={G} w={34} dp={1.5} h={6} />
        <Box x={3} y={4.5} z={G} w={1.5} dp={32.5} h={6} />
      </Step>
      <Step n={1}>
        <Box x={13} y={13} z={G} w={14} dp={14} h={14} accent />
      </Step>
      <Step n={2}>
        <Dot p={P(20, 20, G + 17.5)} r={2} className="si-pulse si-fill-brand" />
      </Step>
      <Step n={3}>
        <Box x={35.5} y={4.5} z={G} w={1.5} dp={32.5} h={6} />
        <Box x={4.5} y={35.5} z={G} w={31} dp={1.5} h={6} />
      </Step>
    </>
  );
}

/** Cloud & DevOps: the environments appear, the pipeline loops through them, releases go round. */
function CloudDevops() {
  const c = (x: number, y: number) => P(x + 4, y + 4, G);
  const loop = d(c(4, 4), c(28, 4), c(28, 28), c(4, 28), c(4, 4));
  const nodes = [
    { x: 4, y: 4 },
    { x: 28, y: 4 },
    { x: 4, y: 28 },
    { x: 28, y: 28, accent: true },
  ];
  return (
    <>
      <Plate />
      <Step n={4}>
        <path d={loop} className="si-line si-dash" fill="none" />
      </Step>
      {nodes.map((n, i) => (
        <Step key={i} n={i}>
          <Box x={n.x} y={n.y} z={G} w={8} dp={8} h={6} accent={n.accent} />
        </Step>
      ))}
      <Step n={4}>
        <Packet path={loop} dur="4.4s" />
      </Step>
    </>
  );
}

/** LLMOps: the dashboard, its chart, then a live reading moving along it. */
function LlmOps() {
  const f = face(4, 8);
  const chart = d(f(3, 4), f(9, 9), f(15, 7), f(21, 13), f(27, 15));
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={30} h={20} />
      </Step>
      <Step n={1}>
        {[3, 9, 15].map((v) => (
          <Line key={v} a={f(2, v)} b={f(28, v)} className="si-line si-soft" />
        ))}
      </Step>
      <Step n={2}>
        <path d={chart} className="si-line-brand" />
      </Step>
      <Step n={3}>
        <Packet path={chart} dur="2.8s" />
      </Step>
    </>
  );
}

/** AI security & governance: the shield rises, gets its tick, then holds steady. */
function Security() {
  const f = face(10, 18, G + 2);
  const shield = (o: number) => pts(f(0 + o, 21), f(10 + o, 24), f(20 + o, 21), f(20 + o, 11), f(10 + o, 0), f(0 + o, 11));
  return (
    <>
      <Plate />
      <Step n={0}>
        <Ring x={20} y={20} z={G} r={13} className="si-line si-dash" />
      </Step>
      <Step n={1}>
        <g className="si-float">
          <polygon points={shield(1.5)} className="si-r" />
          <polygon points={shield(0)} className="si-accent" />
        </g>
      </Step>
      <Step n={2}>
        <g className="si-float">
          <path d={d(f(5, 12), f(9, 7.5), f(15.5, 16))} className="si-line" style={{ strokeWidth: 1.5 }} />
        </g>
      </Step>
    </>
  );
}

/* ── UI/UX & Product Design ──────────────────────────────────────────── */

/** UI/UX design: two screens, the interface on the front one, then the pointer. */
function UiUx() {
  const f = face(4, 16);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={12} y={4} w={24} h={20} />
      </Step>
      <Step n={1}>
        <Board x={4} y={16} w={22} h={16} />
      </Step>
      <Step n={2}>
        <Line a={f(3, 12)} b={f(16, 12)} />
        <Line a={f(3, 8.5)} b={f(12, 8.5)} className="si-line si-soft" />
        <Rect f={f} u0={3} v0={2.5} u1={11} v1={5.5} className="si-accent" />
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Cursor c={f(10, 4.5)} />
        </g>
      </Step>
    </>
  );
}

/** Product discovery: ideas on the table, then the lens moves in on the right one. */
function Discovery() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={24} y={6} z={G} w={8} dp={8} h={6} />
      </Step>
      <Step n={1}>
        <Box x={14} y={14} z={G} w={10} dp={10} h={8} accent />
      </Step>
      <Step n={2}>
        <Box x={4} y={26} z={G} w={8} dp={8} h={5} />
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Ring x={19} y={19} z={G + 16} r={8} className="si-line" style={{ strokeWidth: 1.6 }} />
          <Line a={P(25, 25, G + 16)} b={P(32, 32, G + 11)} className="si-line" />
        </g>
      </Step>
    </>
  );
}

/** AI UX: a question, an AI answer that types, then a sparkle to show it is AI. */
function AiUx() {
  const f = face(4, 10);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={10} w={28} h={20} />
      </Step>
      <Step n={1}>
        <Rect f={f} u0={13} v0={13} u1={25} v1={17} />
      </Step>
      <Step n={2}>
        <Rect f={f} u0={3} v0={4} u1={17} v1={10} className="si-accent" />
        <Typing at={(i) => f(6 + i * 4, 7)} />
      </Step>
      <Step n={3}>
        <Sparkle c={P(36, 8, G + 24)} s={4} />
      </Step>
    </>
  );
}

/** Design systems: the components, one tile at a time. */
function DesignSystem() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={4} y={4} z={G} w={14} dp={14} h={2} />
        <Box x={8} y={8} z={G + 2} w={6} dp={6} h={5} />
      </Step>
      <Step n={1}>
        <Box x={22} y={4} z={G} w={14} dp={14} h={2} />
        <Ring x={29} y={11} z={G + 2} r={4} className="si-accent" />
      </Step>
      <Step n={2}>
        <Box x={4} y={22} z={G} w={14} dp={14} h={2} />
        <Box x={6} y={27} z={G + 2} w={10} dp={4} h={2} accent />
      </Step>
      <Step n={3}>
        <Box x={22} y={22} z={G} w={14} dp={14} h={2} />
        <Box x={25} y={25} z={G + 2} w={8} dp={8} h={1.5} />
        <Dot p={P(29, 29, G + 3.5)} r={1.6} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** UX research: a person, then what they say. */
function UxResearch() {
  const f = face(6, 12);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={6} y={12} w={20} h={20} />
      </Step>
      <Step n={1}>
        <polygon points={pts(f(4, 2), f(16, 2), f(14, 8), f(6, 8))} className="si-top" />
        <circle cx={f(10, 12)[0]} cy={f(10, 12)[1]} r={3.4} className="si-accent" />
      </Step>
      <Step n={2}>
        <g className="si-float">
          <Box x={30} y={0} z={G + 16} w={10} dp={10} h={2.5} accent />
        </g>
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Typing at={(i) => P(32 + i * 3, 9, G + 18.5)} />
        </g>
      </Step>
    </>
  );
}

/* ── Websites & Commerce ─────────────────────────────────────────────── */

/** Website development: the page, its menu, the big top block, then the three columns. */
function Website() {
  const [w, h] = [30, 22];
  const f = face(4, 8);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={w} h={h} />
      </Step>
      <Step n={1}>
        <Line a={f(0, h - 4)} b={f(w, h - 4)} />
        <Line a={f(16, h - 2)} b={f(27, h - 2)} className="si-line si-soft" />
        <Dot p={f(3, h - 2)} r={1} className="si-fill-brand" />
      </Step>
      <Step n={2}>
        <Rect f={f} u0={3} v0={9} u1={27} v1={15} className="si-accent" />
      </Step>
      <Step n={3}>
        {[3, 11.5, 20].map((u) => (
          <Rect key={u} f={f} u0={u} v0={2} u1={u + 7} v1={7} />
        ))}
      </Step>
    </>
  );
}

/** WordPress: a blog post, its title, its picture, then the text writing itself. */
function WordPress() {
  const [w, h] = [26, 22];
  const f = face(6, 8);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={6} y={8} w={w} h={h} />
      </Step>
      <Step n={1}>
        <Line a={f(3, h - 3)} b={f(18, h - 3)} className="si-line" />
      </Step>
      <Step n={2}>
        <Rect f={f} u0={3} v0={9} u1={23} v1={16} className="si-accent" />
      </Step>
      <Step n={3}>
        {[6, 3].map((v, i) => (
          <path key={v} d={d(f(3, v), f(i ? 15 : 22, v))} className={`si-line si-soft si-type si-type-${i}`} />
        ))}
      </Step>
    </>
  );
}

/** Webflow & Framer: a canvas, an element on it, the selection box, then the pointer. */
function NoCode() {
  const f = face(4, 8);
  const handles: [number, number][] = [
    [6, 5],
    [22, 5],
    [6, 15],
    [22, 15],
  ];
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={30} h={20} />
      </Step>
      <Step n={1}>
        <Rect f={f} u0={7} v0={6} u1={21} v1={14} className="si-accent" />
      </Step>
      <Step n={2}>
        <polygon points={pts(f(6, 5), f(22, 5), f(22, 15), f(6, 15))} className="si-line si-dash" fill="none" />
        {handles.map(([u, v]) => (
          <Dot key={`${u}-${v}`} p={f(u, v)} r={0.9} className="si-fill-brand" />
        ))}
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Cursor c={f(22, 5)} />
        </g>
      </Step>
    </>
  );
}

/** SEO & AEO: a search bar, the results, then yours lands on top. */
function Seo() {
  const f = face(4, 8);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={4} y={8} w={30} h={20} />
        <Rect f={f} u0={3} v0={14.5} u1={27} v1={18} />
        <circle cx={f(24.5, 16.25)[0]} cy={f(24.5, 16.25)[1]} r={1} className="si-line" />
      </Step>
      <Step n={2}>
        <Rect f={f} u0={3} v0={8.5} u1={27} v1={12.5} className="si-accent" />
        <Dot p={f(27.5, 12.5)} r={1.6} className="si-pulse si-fill-brand" />
      </Step>
      <Step n={1}>
        {[6, 3].map((v) => (
          <Line key={v} a={f(3, v)} b={f(22, v)} className="si-line si-soft" />
        ))}
      </Step>
    </>
  );
}

/** CRO: more visitors take the next step; the bars rise to the goal, which lights up. */
function Cro() {
  const bars = [
    { x: 3, h: 6 },
    { x: 13, h: 11 },
    { x: 23, h: 17, accent: true },
  ];
  return (
    <>
      <Plate />
      {bars.map((b, i) => (
        <Step key={b.x} n={i}>
          <Box x={b.x} y={14} z={G} w={8} dp={12} h={b.h} accent={b.accent} />
        </Step>
      ))}
      <Step n={3}>
        <path d={d(P(7, 20, G + 9), P(17, 20, G + 14), P(27, 20, G + 20))} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={4}>
        <Dot p={P(27, 20, G + 22.5)} r={2} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Website maintenance: the site, then the gear turning beside it, then the all-clear. */
function Maintenance() {
  const f = face(6, 6);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={6} y={6} w={24} h={18} />
        {[12, 8, 4].map((v, i) => (
          <Line key={v} a={f(3, v)} b={f([20, 16, 12][i], v)} className="si-line si-soft" />
        ))}
      </Step>
      <Step n={1}>
        <Ring x={29} y={29} z={G + 1} r={6} className="si-accent si-dash" style={{ strokeWidth: 2.6 }} />
        <Ring x={29} y={29} z={G + 1} r={2} className="si-top" />
      </Step>
      <Step n={2}>
        <Dot p={f(24, 15)} r={2.6} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Shopify: a shopping bag, its handle, then the price tag. */
function Shopify() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={10} y={12} z={G} w={20} dp={12} h={18} accent />
      </Step>
      <Step n={1}>
        <Handle a={P(14, 18, G + 18)} b={P(26, 18, G + 18)} lift={14} />
      </Step>
      <Step n={2}>
        <g className="si-float">
          <Cylinder x={34} y={32} z={G + 2} r={3.5} h={1.5} />
          <Dot p={P(34, 32, G + 3.5)} r={1} className="si-fill-brand" />
        </g>
      </Step>
    </>
  );
}

/** WooCommerce: the cart, then items drop in. */
function Cart() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Line a={P(32, 12, G + 12)} b={P(37, 8, G + 16)} className="si-line" />
        <Box x={8} y={12} z={G + 4} w={24} dp={14} h={8} />
        <Dot p={P(12, 26, G + 2)} r={2} />
        <Dot p={P(28, 26, G + 2)} r={2} />
      </Step>
      <Step n={1}>
        <Box x={12} y={15} z={G + 12} w={7} dp={7} h={5} accent />
      </Step>
      <Step n={2}>
        <Box x={21} y={16} z={G + 12} w={6} dp={6} h={4} />
      </Step>
      <Step n={3}>
        <Dot p={P(16, 18, G + 21)} r={1.6} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Headless commerce: the store's engine, then the screens it serves, all connected. */
function Headless() {
  const top = P(20, 20, G + 10);
  return (
    <>
      <Plate />
      <Step n={1}>
        <Board x={2} y={2} w={10} h={12} />
        <Board x={28} y={2} w={10} h={12} />
      </Step>
      <Step n={2}>
        <path d={d(top, P(7, 4, G + 12))} className="si-line si-dash" />
        <path d={d(top, P(33, 4, G + 12))} className="si-line si-dash" />
        <path d={d(top, P(8, 32, G + 10))} className="si-line si-dash" />
      </Step>
      <Step n={0}>
        <Box x={14} y={14} z={G} w={12} dp={12} h={10} accent />
      </Step>
      <Step n={1}>
        <Board x={5} y={30} w={6} h={10} />
      </Step>
      <Step n={3}>
        <Dot p={top} r={1.8} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Marketplaces: the stalls open one by one around the hub that joins them. */
function Marketplace() {
  const hub = P(20, 20, G);
  const stalls = [
    { x: 3, y: 3 },
    { x: 27, y: 5 },
    { x: 5, y: 27 },
  ];
  return (
    <>
      <Plate />
      <Step n={3}>
        {stalls.map((s) => (
          <path key={`${s.x}-${s.y}`} d={d(hub, P(s.x + 5, s.y + 5, G))} className="si-line si-dash" />
        ))}
      </Step>
      {stalls.map((s, i) => (
        <Step key={`${s.x}-${s.y}`} n={i}>
          <Box x={s.x} y={s.y} z={G} w={10} dp={10} h={7} />
          <Box x={s.x - 1} y={s.y - 1} z={G + 7} w={12} dp={12} h={1.2} accent />
        </Step>
      ))}
      <Step n={3}>
        <Box x={17} y={17} z={G} w={6} dp={6} h={4} accent />
        <Dot p={P(20, 20, G + 6)} r={1.6} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** Agentic commerce: an agent, a bag, then the agent shops on its own. */
function AgenticCommerce() {
  const route = d(P(10, 26, G + 10), P(30, 8, G + 12));
  const eye = (u: number) => P(4 + u, 32, G + 7);
  return (
    <>
      <Plate />
      <Step n={1}>
        <Box x={24} y={4} z={G} w={12} dp={8} h={12} accent />
        <Handle a={P(27, 8, G + 12)} b={P(33, 8, G + 12)} lift={9} />
      </Step>
      <Step n={0}>
        <g className="si-float">
          <Box x={4} y={20} z={G} w={12} dp={12} h={10} />
          <g className="si-blink">
            <Dot p={eye(4)} r={1.2} />
            <Dot p={eye(8)} r={1.2} />
          </g>
          <Line a={P(10, 26, G + 10)} b={P(10, 26, G + 14)} />
          <Dot p={P(10, 26, G + 15)} r={1.4} className="si-pulse si-fill-brand" />
        </g>
      </Step>
      <Step n={2}>
        <path d={route} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={3}>
        <Packet path={route} dur="2.6s" />
      </Step>
    </>
  );
}

/** E-commerce migration: the old store, the new one, then the products move over. */
function Migration() {
  const a = P(9, 27, G + 6);
  const b = P(31, 9, G + 6);
  const arc = `M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - 16} ${b[0]} ${b[1]}`;
  return (
    <>
      <Plate />
      <Step n={1}>
        <Box x={24} y={2} z={G} w={14} dp={14} h={4} accent />
        <Box x={28} y={6} z={G + 4} w={6} dp={6} h={4} />
      </Step>
      <Step n={0}>
        <Box x={2} y={20} z={G} w={14} dp={14} h={4} />
        <Box x={6} y={24} z={G + 4} w={6} dp={6} h={4} />
      </Step>
      <Step n={2}>
        <path d={arc} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={3}>
        <Packet path={arc} dur="2.8s" />
      </Step>
    </>
  );
}

/* ── Engagement models (owner, 14 Dec 2026: the same kind of drawing on the /services engagement cards) ── */

/** a person: a round body and a head */
function Person({ x, y, z = G, accent = false }: { x: number; y: number; z?: number; accent?: boolean }) {
  const head = P(x, y, z + 9.6);
  return (
    <g>
      <Cylinder x={x} y={y} z={z} r={2.8} h={6} accent={accent} />
      <circle cx={head[0]} cy={head[1]} r={2.5} className={accent ? "si-accent" : "si-top"} />
    </g>
  );
}

/** a flag on a pole */
function Flag({ at, h = 12 }: { at: [number, number, number]; h?: number }) {
  const foot = P(at[0], at[1], at[2]);
  const top = P(at[0], at[1], at[2] + h);
  return (
    <>
      <path d={d(foot, top)} className="si-line" />
      <polygon className="si-flag si-fill-brand" points={pts(top, [top[0] + 9, top[1] + 3], [top[0], top[1] + 6])} />
    </>
  );
}

/** MVP Sprint: the launch pad, the rocket, then it lifts off. */
function Sprint() {
  const [x, y, w, h, z] = [16, 16, 8, 13, G + 6];
  const t = z + h;
  const apex = P(x + w / 2, y + w / 2, t + 7);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={11} y={11} z={G} w={18} dp={18} h={1.5} />
      </Step>
      <Step n={2}>
        <path d={d(P(20, 20, G + 1.5), P(20, 20, z))} className="si-line si-dash" />
      </Step>
      <Step n={1}>
        <g className="si-float">
          <Box x={x} y={y} z={z} w={w} dp={w} h={h} accent />
          <polygon className="si-r" points={pts(P(x + w, y, t), P(x + w, y + w, t), apex)} />
          <polygon className="si-l" points={pts(P(x, y + w, t), P(x + w, y + w, t), apex)} />
          <Dot p={P(x + 3, y + w, z + 8.5)} r={1.3} className="si-fill-brand" />
        </g>
      </Step>
      <Step n={3}>
        <Sparkle c={P(34, 8, G + 20)} s={3} />
      </Step>
    </>
  );
}

/** End-to-End Delivery: the start, the finish with its flag, then the work travels the whole route. */
function EndToEnd() {
  const route = d(P(8, 30, G + 4), P(14, 14, G + 4), P(30, 10, G + 6));
  return (
    <>
      <Plate />
      <Step n={1}>
        <Box x={24} y={4} z={G} w={12} dp={12} h={6} accent />
        <Flag at={[33, 7, G + 6]} />
      </Step>
      <Step n={0}>
        <Box x={3} y={25} z={G} w={10} dp={10} h={4} />
      </Step>
      <Step n={2}>
        <path d={route} className="si-line si-dash" fill="none" />
      </Step>
      <Step n={3}>
        <Packet path={route} dur="3s" />
      </Step>
    </>
  );
}

/** Dedicated Product Team: the team's board, then the people who work on it, one by one. */
function DedicatedTeam() {
  const f = face(6, 2);
  return (
    <>
      <Plate />
      <Step n={0}>
        <Board x={6} y={2} w={28} h={16} />
        <path d={d(f(4, 4), f(10, 8), f(16, 6), f(24, 12))} className="si-line-brand" />
      </Step>
      {[
        { x: 10, y: 22 },
        { x: 20, y: 24, accent: true },
        { x: 30, y: 22 },
      ].map((pp, i) => (
        <Step key={i} n={1 + i}>
          <Person x={pp.x} y={pp.y} accent={pp.accent} />
        </Step>
      ))}
    </>
  );
}

/** IT Staff Augmentation: your team, then one more person drops in to join them. */
function Augmentation() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Box x={6} y={6} z={G} w={28} dp={28} h={1.5} />
      </Step>
      <Step n={1}>
        <Person x={13} y={15} z={G + 1.5} />
      </Step>
      <Step n={2}>
        <Person x={15} y={27} z={G + 1.5} />
      </Step>
      <Step n={3}>
        <g className="si-float">
          <Person x={27} y={21} z={G + 1.5} accent />
          <Sparkle c={P(31, 17, G + 16)} s={2.6} />
        </g>
      </Step>
    </>
  );
}

/** Offshore Development Center: your own office, then the world turning around it. */
function Offshore() {
  return (
    <>
      <Plate />
      <Step n={0}>
        <Ring x={20} y={20} z={G} r={16} className="si-line si-dash" />
      </Step>
      <Step n={1}>
        <Box x={13} y={13} z={G} w={14} dp={14} h={16} accent />
      </Step>
      <Step n={2}>
        {[4, 9, 14].map((u) => (
          <g key={u}>
            {[4, 9].map((v) => (
              <polygon key={v} className="si-top" points={pts(P(13 + u - 1.5, 27, G + v), P(13 + u + 1.5, 27, G + v), P(13 + u + 1.5, 27, G + v + 3), P(13 + u - 1.5, 27, G + v + 3))} />
            ))}
          </g>
        ))}
      </Step>
      <Step n={3}>
        <Dot p={P(20, 20, G + 19)} r={2} className="si-pulse si-fill-brand" />
      </Step>
    </>
  );
}

/** The engagement models' drawings, keyed by their page link. */
export const ENGAGEMENT_DRAWINGS: Record<string, { Drawing: () => ReactNode; tone: string }> = {
  "/engagement/mvp-sprint": { Drawing: Sprint, tone: "rose" },
  "/engagement/end-to-end-delivery": { Drawing: EndToEnd, tone: "sky" },
  "/hire-dedicated-developers": { Drawing: DedicatedTeam, tone: "violet" },
  "/staff-augmentation": { Drawing: Augmentation, tone: "mint" },
  "/offshore-development-center": { Drawing: Offshore, tone: "amber" },
};

/** Each service's drawing and soft colour (the hues live in globals.css .si-tone-*). */
export const MORE_DRAWINGS: Record<string, { Drawing: () => ReactNode; tone: string }> = {
  // AI Software Development
  "saas-development": { Drawing: Saas, tone: "violet" },
  "mvp-development": { Drawing: Mvp, tone: "sky" },
  "generative-ai-development": { Drawing: GenerativeAi, tone: "rose" },
  "web-application-development": { Drawing: WebApp, tone: "mint" },
  "enterprise-applications": { Drawing: Enterprise, tone: "amber" },
  "mobile-app-development": { Drawing: Mobile, tone: "teal" },
  "qa-test-automation": { Drawing: Qa, tone: "violet" },
  // AI Integration & Infrastructure
  "ai-integration": { Drawing: Integration, tone: "violet" },
  "rag-development": { Drawing: Rag, tone: "sky" },
  "mcp-server-development": { Drawing: Mcp, tone: "mint" },
  "data-engineering": { Drawing: DataEngineering, tone: "teal" },
  "legacy-modernization": { Drawing: Legacy, tone: "amber" },
  "private-llm": { Drawing: PrivateLlm, tone: "rose" },
  "cloud-devops": { Drawing: CloudDevops, tone: "sky" },
  llmops: { Drawing: LlmOps, tone: "mint" },
  "ai-security-governance": { Drawing: Security, tone: "violet" },
  // UI/UX & Product Design
  "ui-ux-design": { Drawing: UiUx, tone: "violet" },
  "product-discovery": { Drawing: Discovery, tone: "amber" },
  "ai-ux-design": { Drawing: AiUx, tone: "rose" },
  "design-systems": { Drawing: DesignSystem, tone: "mint" },
  "ux-research": { Drawing: UxResearch, tone: "sky" },
  // Websites & Commerce
  "website-development": { Drawing: Website, tone: "violet" },
  "wordpress-development": { Drawing: WordPress, tone: "sky" },
  "webflow-framer-development": { Drawing: NoCode, tone: "rose" },
  "seo-aeo": { Drawing: Seo, tone: "mint" },
  cro: { Drawing: Cro, tone: "amber" },
  "website-maintenance": { Drawing: Maintenance, tone: "teal" },
  "shopify-development": { Drawing: Shopify, tone: "mint" },
  "woocommerce-development": { Drawing: Cart, tone: "violet" },
  "headless-commerce": { Drawing: Headless, tone: "sky" },
  "marketplace-development": { Drawing: Marketplace, tone: "amber" },
  "agentic-commerce": { Drawing: AgenticCommerce, tone: "rose" },
  "ecommerce-migration": { Drawing: Migration, tone: "teal" },
};
