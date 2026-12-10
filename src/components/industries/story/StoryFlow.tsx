"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/**
 * One request as a swimlane diagram: who does what, in order. It steps
 * through on its own while in view; tapping a step stops it there.
 */
export default function StoryFlow({ section: workflow, card = true }: { section: Extract<StorySection, { type: "flow" }>; card?: boolean }) {
  const sf = surface(card);
  const { steps, lanes } = workflow;
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !seen) return;
    const t = setTimeout(() => setAt((i) => (i + 1) % steps.length), 2400);
    return () => clearTimeout(t);
  }, [at, playing, seen, steps.length]);

  const pick = (i: number) => {
    setAt(i);
    setPlaying(false);
  };
  const cols = { gridTemplateColumns: `128px repeat(${steps.length}, minmax(0, 1fr))` };

  const stepCard = (i: number) => {
    const s = steps[i];
    const on = i === at;
    const done = i < at;
    return (
      <button
        key={i}
        type="button"
        onClick={() => pick(i)}
        aria-current={on ? "step" : undefined}
        className={`relative z-[1] w-full rounded-2xl border bg-white p-4 text-left transition-[border-color,box-shadow] duration-500 ${on ? "border-[#0b0f19] shadow-[0_16px_30px_-22px_rgba(11,15,25,0.5)]" : "border-[#0b0f19]/12"}`}
      >
        <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold tabular-nums transition-colors duration-500 ${on ? "bg-[#0b0f19] text-white" : done ? "bg-[#0b0f19]/10 text-ink" : "border border-[#0b0f19]/15 text-ink-dim"}`}>{i + 1}</span>
        <span className="mt-3 block text-[14.5px] font-bold leading-snug text-ink">{s.title}</span>
        <span className="mt-1 block text-[12.5px] leading-snug text-ink-dim">{s.text}</span>
      </button>
    );
  };

  return (
    <div className={sf.outer}>
      <section ref={ref} id="workflow" aria-labelledby="workflow-heading" className={`theme-light scroll-mt-24 ${sf.inner}`}>
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionEyebrow>How it works</SectionEyebrow>
              <SectionTitle id="workflow-heading" size="lg" className="max-w-xl text-balance">
                {workflow.title}
              </SectionTitle>
            </div>
            <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex items-center gap-2 rounded-full border border-[#0b0f19]/15 px-5 py-2.5 font-urbanist text-[13.5px] font-semibold text-ink">
              {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
              {playing ? "Pause" : "Play"}
            </button>
          </div>

          {/* desktop: lanes as rows, steps as columns */}
          <div className="mt-12 hidden font-urbanist lg:block">
            {lanes.map((lane, l) => (
              <div key={lane} className="relative grid border-t border-[#0b0f19]/10 last:border-b" style={cols}>
                <span aria-hidden className="absolute left-[128px] right-0 top-1/2 h-px border-t border-dashed border-[#0b0f19]/15" />
                <p className="flex items-center pr-4 text-[13px] font-bold text-ink">{lane}</p>
                {steps.map((s, i) => (
                  <div key={i} className={`relative flex min-h-[132px] items-center px-2 py-4 transition-colors duration-500 ${i === at ? sf.raised : ""}`}>
                    {s.lane === l && stepCard(i)}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* mobile: one column, lane named on each step */}
          <ol className="mt-10 space-y-3 font-urbanist lg:hidden">
            {steps.map((s, i) => (
              <li key={i}>
                <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink-dim">{lanes[s.lane]}</p>
                {stepCard(i)}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
