"use client";

import { useEffect, useRef, useState } from "react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import GlassTen3D from "@/components/sections/glass/GlassTen3D";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import TrustBadge, { type Badge } from "@/components/system/TrustBadge";

/**
 * Homepage › Our journey (CMS key `atAGlance`, position 3, white card).
 * Right after the client logos, it answers "who are you, and are you
 * established?". Two calm columns: the story and recognition pills on the
 * left; on the right an empty stage where a real-time glass "10" (three.js)
 * floats, refracting soft colour light. Below, the figures in one frosted
 * strip. Words, figures and badges come from the CMS (Pages › Home ›
 * Our journey); only real badges belong here.
 *
 * Semantic tokens; `theme-light` sits on the outer frame.
 */
type Stat = { value: string; label: string };

/** The section's background: a soft lavender / sky / peach wash on white. */
const WASH =
  "radial-gradient(60% 70% at 0% 0%, rgba(199,192,255,0.38), transparent 70%), radial-gradient(50% 60% at 100% 20%, rgba(186,214,255,0.32), transparent 70%), radial-gradient(60% 60% at 70% 110%, rgba(255,214,196,0.32), transparent 70%), #ffffff";

const parse = (v: string) => {
  const m = /^(\d+)(.*)$/.exec(v.trim());
  return m ? { n: Number(m[1]), pad: m[1].length, suffix: m[2] } : null;
};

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
  const stats = (c.stats as Stat[]).filter((s) => s.value && s.label);
  const badges = ((c.badges ?? []) as Badge[]).filter((b) => b.title);
  const ref = useRef<HTMLDListElement>(null);
  // Each figure bounces on its own random rhythm (cycle length, height, where in the
  // cycle it starts), so they never move one after another. Picked after mount only,
  // so the server HTML and the first client render match.
  const [bounce, setBounce] = useState<{ dur: number; amp: number; delay: number }[] | null>(null);
  useEffect(() => {
    setBounce(stats.map(() => { const dur = 3.2 + Math.random() * 3; return { dur, amp: 0.65 + Math.random() * 0.7, delay: -Math.random() * dur }; }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.length]);
  const slot = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(1);

  // count the figures up once, when they come into view
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setT(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - start) / 1300);
          setT(1 - Math.pow(1 - k, 3));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="theme-light bg-page p-frame sm:p-frame-lg">
      <section aria-labelledby="journey-heading" className="relative isolate overflow-hidden rounded-section py-section lg:py-section-lg" style={{ background: WASH }}>
        {/* the real-time glass "10" (three.js) and its light, drawn across the whole section;
            it places itself on the empty stage slot below. The CSS wash is the fallback. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          <GlassTen3D value={c.years} slot={slot} />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
            {/* the story and the recognition */}
            <Reveal className="order-2 lg:order-1">
              <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
              <SectionTitle id="journey-heading" className="max-w-[22ch] text-balance text-[36px]! sm:text-[48px]!">
                <Title text={c.title} />
              </SectionTitle>
              {c.story && <p className="mt-6 max-w-[50ch] text-pretty font-urbanist text-[16px] leading-relaxed text-content-muted sm:text-[17px]">{c.story}</p>}
              {badges.length > 0 && (
                <ul className="mt-9 flex max-w-[560px] flex-wrap gap-2.5" aria-label="Recognition">
                  {badges.map((b) => (
                    <li key={b.title}>
                      <TrustBadge b={b} />
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>

            {/* the stage: kept empty; the glass "10" is drawn here by the layer above */}
            <div ref={slot} aria-hidden title="Drag to turn" className="order-1 aspect-[16/11] w-full select-none lg:order-2 lg:aspect-[1/1] lg:max-h-[540px]" />
          </div>

          {/* the figures: one open strip (no card, border, icon or divider: owner request); figure and label centred per column */}
          {stats.length > 0 && (
            <Reveal delay={120}>
              <dl
                ref={ref}
                className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:mt-14 lg:flex lg:justify-between"
              >
                {stats.map((s, i) => {
                  const p = parse(s.value);
                  const shown = p ? `${String(Math.round(p.n * t)).padStart(p.pad, "0")}${p.suffix}` : s.value;
                  return (
                    <div key={`${s.label}-${i}`} className="flex flex-col items-center px-4 py-7 text-center lg:px-0 lg:py-9">
                      <dt className="sr-only">{s.label}</dt>
                      <dd className="font-urbanist text-[44px] font-bold leading-none tracking-[-0.04em] text-content tabular-nums lg:text-[60px]">
                        <span aria-hidden className={`${bounce ? "pingpong " : ""}bg-gradient-to-br from-[#3a2fd0] from-10% via-[#7c5cf5] via-45% to-[#ff7a9c] to-95% bg-clip-text pb-1 text-transparent [-webkit-background-clip:text]`} style={bounce?.[i] ? ({ "--pp-delay": `${bounce[i].delay}s`, "--pp-dur": `${bounce[i].dur}s`, "--pp-amp": bounce[i].amp } as React.CSSProperties) : undefined}>{shown}</span>
                        <span className="sr-only">{s.value}</span>
                      </dd>
                      <p aria-hidden className="mt-3 font-urbanist text-[14px] font-bold leading-snug text-content-muted">
                        {s.label}
                      </p>
                    </div>
                  );
                })}
              </dl>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
