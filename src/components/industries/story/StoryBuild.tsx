"use client";

import { useEffect, useState } from "react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import StoryScreen from "./StoryScreen";
import type { StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/**
 * What we build: a numbered list of fixes beside a large example screen.
 * The day timeline above links here with #build-N, which opens that fix.
 */
export default function StoryBuild({ section, industry, card = false }: { section: Extract<StorySection, { type: "build" }>; industry: string; card?: boolean }) {
  const modules = section.modules;
  const s = surface(card);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const fromHash = () => {
      const n = Number(window.location.hash.match(/^#build-(\d+)$/)?.[1]);
      if (n >= 1 && n <= modules.length) setAt(n - 1);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [modules.length]);

  const active = modules[at];
  const count = ["One", "Two", "Three", "Four", "Five", "Six"][modules.length - 1] ?? String(modules.length);

  return (
    <div className={s.outer}>
    <section id="build" aria-labelledby="build-heading" className={`theme-light scroll-mt-24 ${s.inner}`}>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
        <SectionEyebrow>What we build</SectionEyebrow>
        <SectionTitle id="build-heading" size="lg" className="max-w-2xl text-balance">
          {section.title || `${count} things we build for ${industry}.`}
        </SectionTitle>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <ol className="min-w-0 border-t border-[#0b0f19]/12 font-urbanist">
            {modules.map((m, i) => {
              const on = i === at;
              return (
                <li key={m.title} id={`build-${i + 1}`} className="scroll-mt-28 border-b border-[#0b0f19]/12">
                  <button type="button" aria-expanded={on} onClick={() => setAt(i)} className="group flex w-full items-baseline gap-5 py-6 text-left">
                    <span className={`text-[13px] font-bold tabular-nums transition-colors ${on ? "text-ink" : "text-ink-dim"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`font-display block text-[21px] font-bold leading-snug tracking-tight transition-colors sm:text-[24px] ${on ? "text-ink" : "text-ink/45 group-hover:text-ink/70"}`}>{m.title}</span>
                    </span>
                  </button>
                  {on && (
                    <div className="pb-7 sm:pl-[37px]">
                      <p className="text-[16px] leading-relaxed text-ink-dim">{m.fix}</p>
                      <p className="mt-4 text-[13px] text-ink-dim">
                        <span className="font-bold tabular-nums text-ink">{m.time}</span> · {m.moment}
                      </p>
                      <div className="mt-6 lg:hidden">
                        <StoryScreen key={i} screen={m.screen} label={m.title} />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className={`rounded-[28px] ${s.raised} p-8 xl:p-10`}>
                <StoryScreen key={at} screen={active.screen} label={active.title} />
              </div>
              <p className="mt-4 font-urbanist text-[12.5px] text-ink-dim">An example screen to show the idea. Yours is shaped around your own systems.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
