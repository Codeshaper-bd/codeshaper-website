import type { ReactNode } from "react";

/**
 * Small animated line drawings for the AI Agents & Automation service cards
 * (owner, 13 Dec 2026: "like liniqo.com's icons, animated"). Our own isometric
 * hairline drawings in the style of the partner hero (PartnerIllustration.tsx),
 * not Liniqo's artwork. Each has its own soft colour, mixed with the theme's
 * card colour (globals.css .si-*), so they work in light and dark; motion is CSS only and stops under reduced motion.
 * Services without a drawing return null and the card keeps its icon.
 */

type Pt = [number, number];
const C = Math.cos(Math.PI / 6);
/** isometric projection: x runs down-right, y down-left, z up */
const P = (x: number, y: number, z: number): Pt => [+((x - y) * C).toFixed(2), +((x + y) * 0.5 - z).toFixed(2)];
const pts = (...p: Pt[]) => p.map((q) => q.join(",")).join(" ");
const d = (...p: Pt[]) => "M" + p.map((q) => q.join(" ")).join(" L");

/** A box with its three visible faces. */
function Box({ x, y, z, w, dp, h, accent = false }: { x: number; y: number; z: number; w: number; dp: number; h: number; accent?: boolean }) {
  const t = z + h;
  return (
    <g>
      <polygon className="si-r" points={pts(P(x + w, y, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x + w, y, t))} />
      <polygon className="si-l" points={pts(P(x, y + dp, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x, y + dp, t))} />
      <polygon className={accent ? "si-accent" : "si-top"} points={pts(P(x, y, t), P(x + w, y, t), P(x + w, y + dp, t), P(x, y + dp, t))} />
    </g>
  );
}

const Plate = () => <Box x={0} y={0} z={0} w={40} dp={40} h={3} />;
const G = 3; // plate top

/**
 * Build order: each piece drops into place one after another, the drawing
 * holds whole for a moment, then clears and builds again (owner, 13 Dec 2026:
 * "it should look like it is being built, one by one"). globals.css .si-b-*
 */
const build = (step: number) => `si-b si-b-${step}`;

/** Strategy & consulting: a roadmap of rising steps, then a flag at the top. */
function Consulting() {
  const pole = P(32, 8, G + 18);
  const top = P(32, 8, G + 32);
  return (
    <>
      <Plate />
      <g className={build(0)}>
        <Box x={2} y={26} z={G} w={12} dp={12} h={6} />
      </g>
      <g className={build(1)}>
        <Box x={14} y={14} z={G} w={12} dp={12} h={12} />
      </g>
      <g className={build(2)}>
        <Box x={26} y={2} z={G} w={12} dp={12} h={18} accent />
      </g>
      <g className={build(3)}>
        <path d={d(pole, top)} className="si-line" />
        <polygon className="si-flag si-fill-brand" points={pts(top, [top[0] + 11, top[1] + 3.5], [top[0], top[1] + 7])} />
      </g>
      <g className={build(4)}>
        <polygon className="si-float si-top" points={pts(P(6, 30, G + 13), P(9, 30, G + 16), P(6, 30, G + 19), P(3, 30, G + 16))} />
      </g>
    </>
  );
}

/** Custom agents: the robot's body, then its face, then its antenna lights up. */
function Agent() {
  const x = 9, y = 9, w = 22, h = 18, z = G + 2;
  const eye = (u: number) => P(x + u, y + w, z + 11);
  const a0 = P(x + w / 2, y + w / 2, z + h);
  const a1 = P(x + w / 2, y + w / 2, z + h + 7);
  return (
    <>
      <Plate />
      <g className="si-float">
        <g className={build(0)}>
          <Box x={x} y={y} z={z} w={w} dp={w} h={h} />
        </g>
        <g className={build(1)}>
          <g className="si-blink">
            <circle cx={eye(7)[0]} cy={eye(7)[1]} r={1.7} className="si-fill-ink" />
            <circle cx={eye(15)[0]} cy={eye(15)[1]} r={1.7} className="si-fill-ink" />
          </g>
          <path d={d(P(x + 6, y + w, z + 5), P(x + 16, y + w, z + 5))} className="si-line" />
        </g>
        <g className={build(2)}>
          <path d={d(a0, a1)} className="si-line" />
        </g>
        <g className={build(3)}>
          <circle cx={a1[0]} cy={a1[1]} r={2} className="si-pulse si-fill-brand" />
        </g>
      </g>
    </>
  );
}

/** Workflow automation: the steps appear, the route joins them, then work flows along it. */
function Workflow() {
  const nodes = [
    { x: 2, y: 22 },
    { x: 22, y: 2 },
    { x: 29, y: 29 },
  ];
  const c = (n: { x: number; y: number }) => P(n.x + 4, n.y + 4, G);
  const route = d(c(nodes[0]), c(nodes[1]), c(nodes[2]));
  return (
    <>
      <Plate />
      <g className={build(3)}>
        <path d={route} className="si-line si-dash" fill="none" />
      </g>
      <g className={build(1)}>
        <Box x={nodes[1].x} y={nodes[1].y} z={G} w={8} dp={8} h={7} />
      </g>
      <g className={build(0)}>
        <Box x={nodes[0].x} y={nodes[0].y} z={G} w={8} dp={8} h={7} />
      </g>
      <g className={build(2)}>
        <Box x={nodes[2].x} y={nodes[2].y} z={G} w={8} dp={8} h={7} accent />
      </g>
      <g className={build(4)}>
        <circle r={2} className="si-packet si-fill-brand">
          <animateMotion dur="3.2s" repeatCount="indefinite" path={route} />
        </circle>
      </g>
    </>
  );
}

/** Chatbots: a message arrives, the reply appears, then it starts typing. */
function Chatbot() {
  const dot = (u: number) => P(20 + u, 24, G + 12 + 2);
  return (
    <>
      <Plate />
      <g className={build(0)}>
        <g className="si-float si-delay">
          <Box x={4} y={4} z={G + 16} w={22} dp={15} h={2.5} />
        </g>
      </g>
      <g className="si-float">
        <g className={build(1)}>
          <Box x={14} y={17} z={G + 9} w={22} dp={15} h={2.5} accent />
        </g>
        {[0, 5, 10].map((u, i) => (
          <g key={u} className={build(2 + i)}>
            <circle cx={dot(u)[0]} cy={dot(u)[1]} r={1.4} className={`si-type si-type-${i} si-fill-ink`} />
          </g>
        ))}
      </g>
    </>
  );
}

/** Voice agents: the bars rise one by one, then move like a voice. */
function Voice() {
  return (
    <>
      <Plate />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className={build(i)}>
          <g className={`si-bar si-bar-${i}`}>
            <Box x={3 + 7 * i} y={31 - 7 * i} z={G} w={4} dp={4} h={8 + [4, 12, 18, 10, 6][i]} accent={i === 2} />
          </g>
        </g>
      ))}
    </>
  );
}

/** Document processing: pages stack up, the text appears, then the scan passes over it. */
function Document() {
  const x = 8, y = 8, w = 22, dp = 26;
  const top = G + 10;
  return (
    <>
      <Plate />
      <g className={build(0)}>
        <Box x={x + 4} y={y - 3} z={G + 1} w={w} dp={dp} h={1.5} />
      </g>
      <g className={build(1)}>
        <Box x={x + 2} y={y - 1.5} z={G + 5.5} w={w} dp={dp} h={1.5} />
      </g>
      <g className={build(2)}>
        <Box x={x} y={y} z={top - 1.5} w={w} dp={dp} h={1.5} />
      </g>
      <g className={build(3)}>
        {[6, 11, 16].map((v) => (
          <path key={v} d={d(P(x + 4, y + v, top), P(x + (v === 16 ? 12 : 18), y + v, top))} className="si-line si-soft" />
        ))}
      </g>
      <g className={build(4)}>
        <path d={d(P(x + 1, y + 1, top + 0.5), P(x + 1, y + dp - 1, top + 0.5))} className="si-scan si-line-brand" />
      </g>
    </>
  );
}

/** Each drawing has its own soft colour (owner, 13 Dec 2026); the hues live in globals.css (.si-tone-*). */
const DRAWINGS: Record<string, { Drawing: () => ReactNode; tone: string }> = {
  "ai-consulting": { Drawing: Consulting, tone: "violet" },
  "ai-agent-development": { Drawing: Agent, tone: "sky" },
  "ai-workflow-automation": { Drawing: Workflow, tone: "mint" },
  "ai-chatbot-development": { Drawing: Chatbot, tone: "rose" },
  "voice-ai-agents": { Drawing: Voice, tone: "amber" },
  "intelligent-document-processing": { Drawing: Document, tone: "teal" },
};

export function hasServiceIllustration(slug: string): boolean {
  return slug in DRAWINGS;
}

export default function ServiceIllustration({ slug, className = "" }: { slug: string; className?: string }) {
  const entry = DRAWINGS[slug];
  if (!entry) return null;
  const { Drawing, tone } = entry;
  return (
    <svg viewBox="-37 -20 74 62" aria-hidden focusable="false" className={`svc-ill si-tone-${tone} overflow-visible ${className}`}>
      <Drawing />
    </svg>
  );
}
