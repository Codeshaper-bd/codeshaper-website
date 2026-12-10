"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { Module, StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/**
 * The kinds of business inside an industry, as a large type list (hover or
 * tap to switch) beside the chosen one's photo, line and best first task.
 * Shown only when an industry has segments.
 */
export default function StorySegments({ section, modules, card = false }: { section: Extract<StorySection, { type: "segments" }>; modules: Module[]; card?: boolean }) {
  const segments = section.items;
  const s = surface(card);
  const [at, setAt] = useState(0);
  const seg = segments[at];

  return (
    <div className={s.outer}>
      <section aria-labelledby="segments-heading" className={`theme-light ${s.inner}`}>
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <SectionEyebrow>Who we build for</SectionEyebrow>
          <SectionTitle id="segments-heading" size="lg" className="text-balance">
            {section.title || "Segments we support."}
          </SectionTitle>

          <div className="mt-12 grid gap-10 font-urbanist lg:mt-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
            <ul role="tablist" aria-label="Segments" className="-ml-1">
              {segments.map((g, i) => {
                const on = i === at;
                return (
                  <li key={g.name} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      aria-controls="segment-panel"
                      onClick={() => setAt(i)}
                      onMouseEnter={() => setAt(i)}
                      onFocus={() => setAt(i)}
                      className="group relative flex w-full items-center py-1.5 pl-1 text-left sm:py-2"
                    >
                      <span aria-hidden className={`mr-4 h-2 w-2 shrink-0 bg-brand transition-[opacity,transform] duration-300 ${on ? "scale-100 opacity-100" : "scale-0 opacity-0"}`} />
                      <span className={`font-display text-[30px] font-bold leading-[1.15] tracking-[-0.02em] transition-[color,transform] duration-300 sm:text-[40px] lg:text-[44px] ${on ? "text-ink" : "-translate-x-6 text-ink/25 group-hover:text-ink/45"}`}>{g.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div id="segment-panel" role="tabpanel" aria-live="polite" className="min-w-0">
              <div key={seg.name} className="seg-in">
                <h3 className="text-[24px] font-bold leading-snug tracking-tight text-ink sm:text-[28px]">{seg.name}</h3>
                <p className="mt-3 text-[16.5px] leading-relaxed text-ink-dim">{seg.text}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-2 text-[14px]">
                  <span className="font-semibold text-ink-dim">Best first task</span>
                  <a href={`#build-${seg.start + 1}`} className="inline-flex items-center gap-1.5 font-bold text-ink underline decoration-[#0b0f19]/25 underline-offset-[3px] hover:decoration-ink">
                    {modules[seg.start]?.title}
                    <ArrowRight size={14} aria-hidden />
                  </a>
                </p>
                {seg.photo && (
                  <div className="relative mt-8 aspect-[9/7] overflow-hidden rounded-[22px] bg-light-surface">
                    <Image src={seg.photo} alt={seg.alt ?? ""} fill sizes="(min-width: 1024px) 460px, 92vw" className="object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <style>{`
          .seg-in { animation: seg-in .45s cubic-bezier(.16,1,.3,1) both; }
          @keyframes seg-in { from { opacity: 0; transform: translateY(10px); } }
          @media (prefers-reduced-motion: reduce) { .seg-in { animation: none; } }
        `}</style>
      </section>
    </div>
  );
}
