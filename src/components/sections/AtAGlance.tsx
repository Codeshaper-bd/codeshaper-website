"use client";

import { useEffect, useRef, useState } from "react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import GlassTen3D from "@/components/sections/glass/GlassTen3D";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import { BadgeCard, type Badge } from "@/components/system/TrustBadge";

/**
 * Homepage › Our journey (CMS key `atAGlance`, position 3, white card).
 * Right after the client logos, it answers "who are you, and are you
 * established?". Two calm columns: the story with one small row of figures on
 * the left; on the right an empty stage where a real-time glass "10" (three.js)
 * floats, refracting soft colour light. Below, the badges as a row of award
 * cards. Words, figures and badges come from the CMS (Pages › Home ›
 * Our journey); only real badges belong here.
 *
 * Semantic tokens; `theme-light` sits on the outer frame.
 */
type Stat = { value: string; label: string };

/** The section's background: a soft lavender / sky / peach wash on white. */
const WASH =
  "radial-gradient(60% 70% at 0% 0%, rgba(199,192,255,0.38), transparent 70%), radial-gradient(50% 60% at 100% 20%, rgba(186,214,255,0.32), transparent 70%), radial-gradient(60% 60% at 70% 110%, rgba(255,214,196,0.32), transparent 70%), #ffffff";

/** The title; its leading figure ("10+ years…") stays in the title ink (owner: no gradient). */
function Title({ text }: { text: string }) {
  const m = /^(\d[\d,.]*\+?)(\s.*)$/.exec(text.trim());
  if (!m) return <>{text}</>;
  return (
    <>
      <span className="tabular-nums">{m[1]}</span>
      {m[2]}
    </>
  );
}

export default function AtAGlance({ copy }: { copy?: CopyOf<"atAGlance"> }) {
  const c = homeCopy("atAGlance", copy);
  // "Business locations" is left out of the row (owner, 10 Dec 2026); the story already says it
  const stats = (c.stats as Stat[]).filter((s) => s.value && s.label && !/business location/i.test(s.label));
  const badges = ((c.badges ?? []) as Badge[]).filter((b) => b.title);
  const slot = useRef<HTMLDivElement>(null);
  // the glass "10" is desktop only (owner, 15 Dec 2026): below 1024px it is hidden and three.js never starts
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className="theme-light bg-page p-frame sm:p-frame-lg">
      <section aria-labelledby="journey-heading" className="night-surface relative isolate overflow-hidden rounded-section py-8 sm:pb-section sm:pt-10 lg:py-section-lg" style={{ background: WASH }}>
        {/* the real-time glass "10" (three.js) and its light, drawn across the whole section;
            it places itself on the empty stage slot below. The CSS wash is the fallback. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          {wide && <GlassTen3D value={c.years} slot={slot} />}
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
            {/* the story and the figures */}
            <Reveal className="order-2 lg:order-1">
              <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
              <SectionTitle id="journey-heading" className="max-w-[22ch] text-balance text-[28px]! sm:text-[48px]!">
                <Title text={c.title} />
              </SectionTitle>
              {c.story && <p className="mt-6 max-w-[50ch] text-pretty font-urbanist text-[16px] leading-relaxed text-content-muted sm:text-[17px]">{c.story}</p>}
              {/* the figures: one small plain row; no box, colour or motion (owner request) */}
              {stats.length > 0 && (
                <dl className="mt-7 grid max-w-[560px] grid-cols-4 divide-x divide-fg/[0.08] rounded-t-[12px] border border-fg/[0.08] sm:mt-9 sm:flex sm:justify-between sm:gap-3 sm:divide-x-0 sm:rounded-none sm:border-0">
                  {stats.map((s, i) => (
                    <div key={`${s.label}-${i}`} className="flex min-w-0 flex-col px-2.5 py-3 sm:p-0">
                      <dt className="order-2 mt-2 font-urbanist text-[12px] font-bold leading-snug text-content-muted sm:text-[13px]">{s.label}</dt>
                      <dd className="font-urbanist text-[24px] font-bold sm:text-[28px] leading-none tracking-[-0.03em] text-content tabular-nums">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Reveal>

            {/* the stage: kept empty; the glass "10" is drawn here by the layer above */}
            <div ref={slot} aria-hidden title="Drag to turn" className="order-1 hidden w-full select-none lg:order-2 lg:block lg:h-[400px]" />
          </div>

          {/* the recognition: one row of award cards across the section */}
          {badges.length > 0 && (
            <Reveal delay={120}>
              <ul aria-label="Recognition" className="grid grid-cols-4 divide-x divide-fg/[0.08] rounded-b-[12px] border border-t-0 border-fg/[0.08] sm:mt-12 sm:grid-cols-2 sm:gap-4 sm:divide-x-0 sm:rounded-none sm:border-0 lg:mt-12 lg:grid-cols-4">
                {badges.map((b) => (
                  <li key={b.title} className="min-w-0 px-1 py-3 sm:p-0">
                    <BadgeCard b={b} />
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
