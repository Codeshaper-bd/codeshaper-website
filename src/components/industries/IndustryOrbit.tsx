"use client";

import Link from "next/link";
import MarkSvg from "@/components/brand/MarkSvg";
import { Icon } from "@/lib/icons";
import type { IndustryLink } from "@/lib/navigation";
import { useCycle } from "./useCycle";

/**
 * /industries hero (owner, 10 Dec 2026): CodeShaper in the middle, every
 * industry around it on frosted glass tiles. Pulses run from the centre out;
 * one industry lights up at a time and each one opens its page. Lines and the
 * hub are SVG; the tiles are HTML because backdrop blur does not work inside SVG.
 */
const INK = "#1b2030";
const ACCENT = "#6557e8";
const RX = 218;
const RY = 150;
// the drawing's box, in its own units
const W = 486;
const H = 352;

const GLASS = "border border-card/80 bg-gradient-to-br from-card/75 to-card/25 text-[#1b2030] dark:text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-12px_rgba(58,48,140,0.45)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-md";
const GLASS_ON = "-translate-y-1.5 scale-110 border border-white/60 bg-gradient-to-br from-[#7d70f5]/95 to-[#5546d6]/90 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_16px_28px_-10px_rgba(85,70,214,0.75)] backdrop-blur-md";

/** An isometric slab centred on (0,0): half-width w, thickness h. */
function Slab({ w, h, top, side = "#e4e4f3", stroke = INK }: { w: number; h: number; top: string; side?: string; stroke?: string }) {
  const d = w * 0.577;
  return (
    <g stroke={stroke} strokeWidth={1.1} strokeLinejoin="round">
      <polygon fill={side} points={`${-w},0 0,${d} 0,${d + h} ${-w},${h}`} />
      <polygon fill={side} points={`0,${d} ${w},0 ${w},${h} 0,${d + h}`} />
      <polygon fill={top} points={`0,${-d} ${w},0 0,${d} ${-w},0`} />
    </g>
  );
}

export default function IndustryOrbit({ industries }: { industries: IndustryLink[] }) {
  const { active, setActive, hold } = useCycle(industries.length, 1900);
  const nodes = industries.map((ind, i) => {
    const a = (i / industries.length) * Math.PI * 2 - Math.PI / 2;
    return { ind, i, x: Math.round(Math.cos(a) * RX), y: Math.round(Math.sin(a) * RY) };
  });
  const current = industries[active];

  return (
    <div className="mx-auto w-full max-w-[450px]" {...hold}>
      <div role="group" aria-label="CodeShaper works across these industries" className="relative">
        <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} className="block w-full overflow-visible" aria-hidden>
          <style>{`
            @keyframes orbit-flow { to { stroke-dashoffset: -24 } }
            @keyframes orbit-float { from { transform: translateY(0) } to { transform: translateY(-7px) } }
            .orbit-flow { animation: orbit-flow 1.2s linear infinite }
            .orbit-float { animation: orbit-float 3s ease-in-out infinite alternate }
            @media (prefers-reduced-motion: reduce) { .orbit-flow, .orbit-float { animation: none } }
          `}</style>
          <ellipse rx={RX} ry={RY} fill="none" stroke="#fff" strokeWidth={1.4} />
          {nodes.map(({ ind, i, x, y }) => (
            <line key={ind.href} className="orbit-flow" x1={0} y1={0} x2={x} y2={y} stroke={i === active ? ACCENT : "#8b8fab"} strokeWidth={i === active ? 2.2 : 1} strokeDasharray={i === active ? "7 5" : "2 10"} strokeLinecap="round" opacity={i === active ? 1 : 0.6} />
          ))}
          <Slab w={78} h={14} top="#fff" />
          <g transform="translate(0 -8)">
            <Slab w={52} h={9} top="#efeefc" />
          </g>
          <g className="orbit-float">
            <foreignObject x={-38} y={-94} width={76} height={76} className="overflow-visible">
              <MarkSvg premium pearls id="orbit-mark" className="h-full w-full drop-shadow-[0_12px_18px_rgba(97,95,255,0.4)]" />
            </foreignObject>
          </g>
        </svg>

        {nodes.map(({ ind, i, x, y }) => (
          <Link
            key={ind.href}
            href={ind.href}
            aria-label={ind.label}
            title={ind.label}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl"
            style={{ left: `${50 + (x / W) * 100}%`, top: `${50 + (y / H) * 100}%` }}
          >
            <span className={`grid h-9 w-9 place-items-center rounded-xl transition-all duration-500 sm:h-11 sm:w-11 ${i === active ? GLASS_ON : GLASS}`}>
              <Icon name={ind.icon} size={19} />
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-6 flex justify-center">
        <Link href={current.href} className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-card px-4 py-2 font-urbanist text-[13px] text-ink-dim shadow-[0_10px_24px_-16px_rgba(11,15,25,0.4)]">
          CodeShaper <span aria-hidden>×</span> <span className="font-semibold text-ink">{current.label}</span>
        </Link>
      </p>
    </div>
  );
}
