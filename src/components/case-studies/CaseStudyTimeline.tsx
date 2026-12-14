"use client";

import { useEffect, useRef, useState } from "react";

/**
 * S5, how the work ran: the steps on one line that fills as the reader
 * scrolls; each step lights up as the line reaches it. The real start and
 * end (from the project's timeline, when it has one) sit at the two ends,
 * and the working rhythm closes it as chips. Reduced motion: drawn in full.
 */
export default function CaseStudyTimeline({
  steps,
  timeline,
  cadence,
  accent,
  accentText,
}: {
  steps: string[];
  timeline?: string;
  cadence?: string;
  accent: string;
  accentText: string;
}) {
  const box = useRef<HTMLOListElement>(null);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const [fill, setFill] = useState(1); // 0..1 of the line
  const [reached, setReached] = useState(steps.length);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const line = window.innerHeight * 0.62; // the reading line
      const f = Math.min(1, Math.max(0, (line - r.top) / r.height));
      setFill(f);
      const y = r.top + f * r.height;
      setReached(marks.current.filter((m) => m && m.getBoundingClientRect().top + 8 <= y).length);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // "Nov 2020 → Jan 2021 (~8–10 weeks)" → start, end, length
  const m = timeline?.match(/^\s*(.+?)\s*(?:→|->|–|—)\s*(.+?)\s*(?:\((.+)\))?\s*$/);
  const start = m?.[1];
  const end = m?.[2];
  const length = m?.[3];
  const rhythm = cadence?.split(/\s*·\s*/).filter(Boolean) ?? [];

  return (
    <div>
      {start && (
        <p className="mb-4 flex items-center gap-2 font-urbanist text-[12.5px] text-ink-faint">
          <span className="font-semibold text-ink">Kickoff</span> {start}
          {length && <span className="ml-auto rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold" style={{ backgroundColor: `${accent}18`, color: accentText }}>{length}</span>}
        </p>
      )}
      <ol ref={box} className="relative">
        {/* the line: a quiet track and the part already read */}
        <span aria-hidden className="absolute bottom-5 left-[15px] top-5 w-[2px] rounded-full bg-hairline-light" />
        <span
          aria-hidden
          className="absolute left-[15px] top-5 w-[2px] origin-top rounded-full"
          style={{ height: "calc(100% - 40px)", transform: `scaleY(${fill})`, backgroundColor: accent }}
        />
        {steps.map((step, i) => {
          const on = i < reached;
          return (
            <li key={step} className="relative flex items-start gap-5 py-3">
              <span
                ref={(el) => { marks.current[i] = el; }}
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-urbanist text-[12px] font-bold tabular-nums transition-[background-color,border-color,color] duration-300 ${on ? "" : "border-fg/[0.14] bg-light-surface"}`}
                style={on ? { backgroundColor: accent, borderColor: accent, color: "#fff" } : undefined}
              >
                <span className={on ? "" : "text-ink-faint"}>{i + 1}</span>
              </span>
              <span className={`pt-1 font-urbanist text-[15.5px] leading-relaxed transition-colors duration-300 ${on ? "text-ink" : "text-ink-faint"}`}>
                {step}
              </span>
            </li>
          );
        })}
      </ol>
      {end && (
        <p className="mt-4 font-urbanist text-[12.5px] text-ink-faint">
          <span className="font-semibold text-ink">Launch</span> {end}
        </p>
      )}
      {rhythm.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-hairline-light pt-5">
          <span className="mr-1 font-urbanist text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">Working rhythm</span>
          {rhythm.map((r) => (
            <span key={r} className="rounded-full border border-hairline-light bg-light-raised px-3 py-1 font-urbanist text-[12.5px] text-ink-dim">
              {r}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
