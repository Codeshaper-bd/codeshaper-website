"use client";

import { useEffect, useRef, useState } from "react";
import { Award, Building2, Flag, Globe, Package, Rocket, Sparkles, Users } from "lucide-react";
import { SectionTitle } from "@/components/system/SectionHeading";
import { JOURNEY, type JourneyCard } from "@/lib/aboutJourney";

/**
 * About › Our journey (owner, 14 Dec 2026): one card per year on a line,
 * moving from right to left as the page scrolls. The section is as tall as
 * the line is wide; its inside sticks to the screen while the line slides.
 * Under reduced motion the line is a plain horizontal scroller instead.
 * Placeholder years show only in development (see lib/aboutJourney.ts).
 * White background (owner, 14 Dec 2026): the page alternates default / white.
 */
const CARDS = process.env.NODE_ENV === "production" ? JOURNEY.filter((c) => c.real) : JOURNEY;
const ICONS = { flag: Flag, rocket: Rocket, users: Users, globe: Globe, package: Package, award: Award, sparkles: Sparkles, building: Building2 };
// a gentle up and down rhythm along the line, as in the reference
const OFFSETS = [-14, 10, 0, -6, 14, -10, 6, -2, 12, -8];

function Card({ c, i }: { c: JourneyCard; i: number }) {
  const Icon = ICONS[c.icon];
  return (
    <div className="relative flex shrink-0 flex-col items-center" style={{ transform: `translateY(${OFFSETS[i % OFFSETS.length]}px)` }}>
      {/* the pin above the card */}
      <span aria-hidden className={`h-3 w-3 rounded-full ring-4 ring-canvas ${i % 3 === 1 ? "bg-ink" : "bg-brand"}`} />
      <span aria-hidden className="h-14 w-px bg-hairline-light" />
      <article className="w-[320px] rounded-2xl border border-hairline-light bg-canvas p-6 shadow-[0_18px_40px_-30px_rgba(11,15,25,0.35)] sm:w-[360px]">
        <p className="flex items-center gap-2 font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
          <Icon size={14} strokeWidth={1.75} aria-hidden />
          {c.kind}
          {!c.real && (
            <span className="ml-auto rounded-full bg-[#fdf2d8] px-2 py-0.5 text-[10px] tracking-normal text-[#8a5a0b] normal-case dark:bg-[#fdf2d8]/12 dark:text-[#e3b66a]">
              Placeholder
            </span>
          )}
        </p>
        <h3 className="mt-3 font-urbanist text-[20px] font-bold leading-snug tracking-tight text-ink">{c.title}</h3>
        <p className="mt-2.5 font-urbanist text-[14px] leading-relaxed text-ink-dim">{c.body}</p>
        {c.chips && c.chips.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {c.chips.map((chip, j) => (
              <li
                key={chip}
                className={`rounded-full px-3 py-1 font-urbanist text-[12.5px] font-semibold ${j % 2 ? "bg-light-surface text-ink" : "bg-brand-soft text-brand"}`}
              >
                {chip}
              </li>
            ))}
          </ul>
        )}
        {c.note && (
          <p className="mt-4 font-mono text-[11.5px] tracking-wide text-ink-faint">
            {c.year} · {c.note}
          </p>
        )}
      </article>
    </div>
  );
}

function Year({ year }: { year: number }) {
  return (
    <div className="relative flex shrink-0 flex-col items-center">
      <span className="rounded-xl border border-hairline-light bg-canvas px-5 py-2 font-urbanist text-[22px] font-bold tracking-[0.06em] text-ink">{year}</span>
      <span aria-hidden className="absolute top-full h-6 w-px bg-hairline-light" />
    </div>
  );
}

function Line() {
  return (
    <ol className="relative flex w-max items-center gap-10 px-[8vw]">
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-hairline-light" />
      {CARDS.map((c, i) => (
        <li key={c.year} className="relative flex items-center gap-10">
          <Year year={c.year} />
          <Card c={c} i={i} />
        </li>
      ))}
    </ol>
  );
}

export default function AboutJourney() {
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (still) return;
    const el = outer.current;
    const line = track.current;
    if (!el || !line) return;
    let travel = 0;
    let frame = 0;

    const measure = () => {
      travel = Math.max(0, line.scrollWidth - window.innerWidth);
      setHeight(window.innerHeight + travel);
    };
    const update = () => {
      frame = 0;
      const top = el.getBoundingClientRect().top;
      const p = travel ? Math.min(1, Math.max(0, -top / travel)) : 0;
      line.style.transform = `translate3d(${-p * travel}px,0,0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    update();
    const ro = new ResizeObserver(() => {
      measure();
      update();
    });
    ro.observe(line);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [still]);

  const first = CARDS[0]?.year ?? 2017;
  const head = (
    <div className="mx-auto w-full max-w-[1200px] px-9 sm:px-10">
      <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Our Journey</p>
      <SectionTitle as="h2" id="journey-heading" className="max-w-2xl text-balance">
        From a small team in {first} to where we are today.
      </SectionTitle>
    </div>
  );

  if (still) {
    return (
      <section className="theme-light flex min-h-[80vh] flex-col justify-center bg-canvas py-20 lg:py-28" aria-labelledby="journey-heading">
        {head}
        <div className="mt-10 overflow-x-auto pb-6 pt-8">
          <Line />
        </div>
      </section>
    );
  }

  return (
    <section ref={outer} className="theme-light relative bg-canvas" style={{ height: height ?? undefined }} aria-labelledby="journey-heading">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden py-16">
        {head}
        <div className="mt-10 lg:mt-14">
          <div ref={track} className="w-max will-change-transform">
            <Line />
          </div>
        </div>
      </div>
    </section>
  );
}
