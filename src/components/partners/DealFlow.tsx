"use client";

import Image from "next/image";
import { Building2, Layers, UserRound } from "lucide-react";
import MarkSvg from "@/components/brand/MarkSvg";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * S2 illustration (owner, 14 Dec 2026: "illustration, animation, images"): how the money and
 * the work move in each program, as a loop of three parties. Switching programs moves the
 * parties to their new places; small dots travel each path (still under reduced motion).
 *  · Referral: you introduce the client → the client pays us → 10% comes back to you.
 *  · White-label: your client contracts you → you brief us at the partner rate → we build, under your name.
 *  · Team extension: you pay a monthly rate per engineer → our engineers build in your tools → the code is yours.
 * Faces on the Codeshaper node are the real team (public/media/team).
 */
export type FlowKind = "referral" | "white-label" | "team-extension";

const W = 400;
const H = 300;
const SPOT = { tl: [72, 62], tr: [328, 62], b: [200, 236] } as const;
type Spot = keyof typeof SPOT;

const PLACES: Record<FlowKind, { you: Spot; client: Spot; us: Spot }> = {
  referral: { you: "tl", client: "tr", us: "b" },
  "white-label": { client: "tl", you: "tr", us: "b" },
  "team-extension": { client: "tl", you: "tr", us: "b" },
};

/** the three sides of the loop, clockwise: top, right, left */
const TOP = `M${SPOT.tl[0] + 40},${SPOT.tl[1]} L${SPOT.tr[0] - 40},${SPOT.tr[1]}`;
const RIGHT = `M${SPOT.tr[0]},${SPOT.tr[1] + 30} C${SPOT.tr[0]},${SPOT.tr[1] + 130} ${SPOT.b[0] + 120},${SPOT.b[1]} ${SPOT.b[0] + 62},${SPOT.b[1]}`;
const LEFT = `M${SPOT.b[0] - 62},${SPOT.b[1]} C${SPOT.b[0] - 120},${SPOT.b[1]} ${SPOT.tl[0]},${SPOT.tl[1] + 130} ${SPOT.tl[0]},${SPOT.tl[1] + 30}`;

const EDGES: Record<FlowKind, { path: string; label: string; at: [number, number]; money?: boolean; dashed?: boolean }[]> = {
  referral: [
    { path: TOP, label: "You introduce the client", at: [200, 30] },
    { path: RIGHT, label: "The client pays us", at: [318, 176] },
    { path: LEFT, label: "10% comes back to you", at: [82, 176], money: true },
  ],
  "white-label": [
    { path: TOP, label: "Your contract", at: [200, 30] },
    { path: RIGHT, label: "You brief us at partner rate", at: [318, 176], money: true },
    { path: LEFT, label: "We build, under your name", at: [82, 176], dashed: true },
  ],
  "team-extension": [
    { path: TOP, label: "You own the code", at: [200, 30] },
    { path: RIGHT, label: "Monthly, per engineer", at: [318, 176], money: true },
    { path: LEFT, label: "We build in your tools", at: [82, 176] },
  ],
};

/** what each party is called in each program */
const TEXT: Record<FlowKind, { you: string; client: [string, string]; us: string }> = {
  referral: { you: "Partner", client: ["Your client", "Needs software"], us: "Builds and delivers" },
  "white-label": { you: "Your brand", client: ["Your client", "Sees only you"], us: "Your team, behind you" },
  "team-extension": { you: "Your tools, your process", client: ["Your product", "Shipped as one team"], us: "Joins your team" },
};

const TEAM = ["shuvo-sutradhar", "alok-paul", "romana-akter-eva", "subrata-paul"];
const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

function Node({ spot, children }: { spot: Spot; children: React.ReactNode }) {
  const [x, y] = SPOT[spot];
  return (
    <div
      className="absolute z-[2] -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      style={pct(x, y)}
    >
      <div className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-hairline-light bg-canvas/85 py-1.5 pl-1.5 pr-2.5 sm:gap-2.5 sm:rounded-2xl sm:py-2 sm:pl-2 sm:pr-3.5 shadow-[0_1px_2px_rgba(11,15,25,0.05),0_18px_36px_-22px_rgba(11,15,25,0.35)] backdrop-blur-md">
        {children}
      </div>
    </div>
  );
}

function Who({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-light-surface text-ink sm:h-9 sm:w-9 sm:rounded-xl">{icon}</span>
      <span className="leading-tight">
        <span className="block font-urbanist text-[13.5px] font-bold text-ink">{title}</span>
        <span className="hidden font-urbanist text-[11.5px] text-ink-dim sm:block">{sub}</span>
      </span>
    </>
  );
}

export default function DealFlow({ kind }: { kind: FlowKind }) {
  const reduced = usePrefersReducedMotion();
  const place = PLACES[kind];
  const edges = EDGES[kind];

  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-[520px]" role="img" aria-label={edges.map((e) => e.label).join(", then ")}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        {edges.map((e) => (
          <path
            key={e.path}
            d={e.path}
            fill="none"
            strokeWidth={e.money ? 1.6 : 1}
            strokeDasharray={e.dashed ? "4 5" : undefined}
            strokeLinecap="round"
            className={e.money ? "stroke-brand" : "stroke-ink-faint/60"}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {!reduced &&
          edges.map((e, i) => (
            <g key={`${kind}-${i}`}>
              <circle r={e.money ? 5 : 2.6} className={e.money ? "fill-brand" : "fill-ink"} opacity={e.money ? 1 : 0.55}>
                <animateMotion dur={e.money ? "2.8s" : "3.4s"} begin={`${i * 0.9}s`} repeatCount="indefinite" path={e.path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.25 1" />
              </circle>
              {e.money && (
                <circle r={11} className="fill-brand" opacity={0.15}>
                  <animateMotion dur="2.8s" begin={`${i * 0.9}s`} repeatCount="indefinite" path={e.path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.25 1" />
                </circle>
              )}
            </g>
          ))}
      </svg>

      {/* path labels */}
      {edges.map((e) => (
        <span
          key={e.label}
          className={`absolute z-[1] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-urbanist text-[10px] font-semibold sm:px-2.5 sm:py-1 sm:text-[11.5px] motion-safe:animate-[svc-fade-in_500ms_ease-out_both] ${e.money ? "bg-brand text-white shadow-[0_8px_20px_-8px_rgba(97,95,255,0.7)]" : "bg-canvas/85 text-ink-dim ring-1 ring-hairline-light backdrop-blur"}`}
          style={pct(e.at[0], e.at[1])}
        >
          {e.label}
        </span>
      ))}

      <Node spot={place.you}>
        <Who icon={<UserRound size={17} strokeWidth={1.75} />} title={kind === "team-extension" ? "Your team" : "You"} sub={TEXT[kind].you} />
      </Node>
      <Node spot={place.client}>
        <Who icon={kind === "team-extension" ? <Layers size={17} strokeWidth={1.75} /> : <Building2 size={17} strokeWidth={1.75} />} title={TEXT[kind].client[0]} sub={TEXT[kind].client[1]} />
      </Node>
      <Node spot={place.us}>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-light-surface sm:h-9 sm:w-9 sm:rounded-xl">
          <MarkSvg className="h-5 w-5 sm:h-6 sm:w-6" id="deal-flow-mark" premium />
        </span>
        <span className="leading-tight">
          <span className="block font-urbanist text-[13.5px] font-bold text-ink">CodeShaper</span>
          <span className="hidden font-urbanist text-[11.5px] text-ink-dim sm:block">{TEXT[kind].us}</span>
        </span>
        <span className="ml-1 hidden -space-x-2 sm:flex">
          {TEAM.map((t) => (
            <Image key={t} src={`/media/team/${t}.webp`} alt="" width={56} height={56} className="h-7 w-7 rounded-full object-cover ring-2 ring-canvas" />
          ))}
        </span>
      </Node>
    </div>
  );
}
