"use client";

import { useEffect, useRef, useState } from "react";

type Step = { title: string; description: string };

/** ring circumference for r = 26 */
const RING = 2 * Math.PI * 26;
/** the stack's layers, bottom first (one per step) */
const LAYER_Y = (i: number) => 500 - i * 58;

/**
 * "Our Process" as a scroll story (owner, 13 Dec 2026, after a reference):
 * the steps on the left, each with a ring that fills as it is read, on a line
 * that fills down the list; the step in reach is full strength, the rest faded.
 * On wide screens a sticky stack on the right gains one layer per step and
 * lights the current one. Phones: the line and rings sit left, no stack.
 * Reduced motion: everything shown at once, nothing animates.
 */
export default function ProcessScroll({ steps }: { steps: Step[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(-1);
  const [fill, setFill] = useState(0);
  const [rings, setRings] = useState<number[]>(() => steps.map(() => 0));
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setStill(true);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const list = listRef.current;
      if (!list) return;
      const mark = window.innerHeight * 0.55;
      const box = list.getBoundingClientRect();
      setFill(Math.min(1, Math.max(0, (mark - box.top) / box.height)));
      let current = -1;
      const next = itemRefs.current.map((el, i) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        if (r.top <= mark) current = i;
        return Math.min(1, Math.max(0, (mark - r.top) / r.height));
      });
      setActive(current);
      setRings(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // the box hugs the full stack (top layer to bottom layer), so centring the
  // box centres the layers themselves; 400px wide column → height in px
  const vbTop = LAYER_Y(steps.length - 1) - 64;
  const vbHeight = 580 - vbTop;
  const boxHeight = Math.round((400 * vbHeight) / 460);

  const on = (i: number) => still || i === active;
  const placed = (i: number) => still || i <= active;

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
      <ol ref={listRef} className="relative">
        {/* the line through the rings, filling as the list is read */}
        <span aria-hidden className="absolute bottom-0 left-[21px] top-0 w-0.5 bg-hairline-light md:left-auto md:right-[31px]">
          <span className="absolute inset-x-0 top-0 bg-brand" style={{ height: `${(still ? 1 : fill) * 100}%` }} />
        </span>

        {steps.map((step, i) => (
          <li
            key={step.title}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className={`relative grid grid-cols-[44px_minmax(0,1fr)] gap-4 pb-8 last:pb-0 md:min-h-[220px] md:grid-cols-[minmax(0,1fr)_64px] md:gap-12 md:pb-0 md:pt-2 motion-safe:transition-opacity motion-safe:duration-500 ${on(i) ? "opacity-100" : "opacity-45"}`}
          >
            <div className="md:order-1">
              <span className="font-urbanist text-[13px] font-bold text-brand-text">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-1 font-urbanist text-[19px] font-bold leading-snug text-ink md:text-[22px]">{step.title}</h3>
              <p className="mt-2 max-w-xl font-urbanist text-[15px] leading-relaxed text-ink-dim md:mt-3 md:text-[16px]">{step.description}</p>
            </div>

            <div aria-hidden className="relative z-[1] -order-1 h-11 w-11 md:order-2 md:h-16 md:w-16">
              <svg viewBox="0 0 64 64" className="block h-full w-full">
                <circle cx="32" cy="32" r="26" className="fill-card stroke-hairline-light" strokeWidth="2" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  className="stroke-brand"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - (still ? 1 : rings[i] ?? 0))}
                  transform="rotate(-90 32 32)"
                />
              </svg>
              <span className={`absolute inset-0 grid place-items-center font-urbanist text-[14px] font-bold md:text-[16px] motion-safe:transition-colors motion-safe:duration-300 ${on(i) ? "text-brand-text" : "text-ink-faint"}`}>
                {i + 1}
              </span>
            </div>
          </li>
        ))}
      </ol>

      {/* the stack: one layer per step, the current one lit */}
      <div aria-hidden className="relative hidden lg:block">
        {/* held at the viewport's vertical centre while the section is in view
            (owner, 14 Dec 2026); never above 8rem so it clears the header */}
        <div className="sticky" style={{ top: `max(8rem, calc(50vh - ${boxHeight / 2}px))` }}>
          <svg viewBox={`0 ${vbTop} 460 ${vbHeight}`} className="block h-auto w-full overflow-visible">
            {[60, 230, 400].map((x) => (
              <line key={x} x1={x} y1={vbTop + 10} x2={x} y2="570" className="stroke-hairline-light" strokeWidth="1" strokeDasharray="4 5" />
            ))}
            {steps.map((step, i) => {
              const y = LAYER_Y(i);
              const lit = !still && i === active;
              return (
                <g
                  key={step.title}
                  className="motion-safe:transition-[transform,opacity] motion-safe:duration-500 motion-safe:ease-out"
                  style={{ transform: placed(i) ? "none" : "translateY(-18px)", opacity: placed(i) ? 1 : 0 }}
                >
                  <path
                    d={`M60,${y} A170,44 0 0 0 400,${y} L400,${y + 10} A170,44 0 0 1 60,${y + 10} Z`}
                    className={lit ? "fill-brand-text stroke-brand-text" : "fill-brand/25 stroke-brand/40"}
                    strokeWidth="1"
                  />
                  <ellipse cx="230" cy={y} rx="170" ry="44" className={lit ? "fill-brand stroke-brand" : "fill-card stroke-brand/40"} strokeWidth="1" />
                  <text
                    x="230"
                    y={y + 20}
                    textAnchor="middle"
                    className={`font-urbanist text-[14px] font-semibold ${lit ? "fill-white" : "fill-ink-dim"}`}
                  >
                    {step.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
