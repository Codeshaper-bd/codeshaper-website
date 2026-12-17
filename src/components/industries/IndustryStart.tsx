"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow } from "@/components/system/SectionHeading";
import { usePrefersReducedMotion } from "@/lib/motion";

/** /industries "how we start": answers the buyer's worry that AI is a big, risky project. */
const STEPS = [
  { title: "Pick one task", text: "We look at your week together and choose the one job that eats the most time. That is the first build, with a clear scope." },
  { title: "Run it beside your team", text: "The new tool works next to the old way. Your people check its work, so nothing breaks while everyone learns to trust it." },
  { title: "Keep what works, then grow", text: "Once it earns its place we add the next job. The code is yours at every step." },
];

/**
 * Words on the left, the three steps as a vertical timeline on the right
 * (owner's reference, 13 Dec 2026). On desktop the section holds the screen
 * while the visitor scrolls (CSS sticky, no scroll hijacking): the line fills
 * and step 1, then 2, then 3 lights up; then the page moves on. Phones and
 * reduced motion: no hold, every step shown lit.
 */
/** How long the section holds, in screen heights of scrolling, and where it holds (px from the top). */
const HOLD = 1.2;
const PIN_TOP = 96;

export default function IndustryStart({ card = false }: { card?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const outer = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [track, setTrack] = useState({ top: 0, height: 0, stops: [] as number[] });
  const [progress, setProgress] = useState(0); // 0..1 along the line

  const pinned = desktop && !reduced;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // where the line runs: from the first number's centre to the last's
  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const measure = () => {
      const base = ol.getBoundingClientRect().top;
      const centres = dots.current.map((d) => (d ? d.getBoundingClientRect().top + d.offsetHeight / 2 - base : 0));
      const top = centres[0] ?? 0;
      setTrack({ top, height: (centres[centres.length - 1] ?? 0) - top, stops: centres.map((c) => c - top) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, []);

  // how far the visitor has scrolled through the held section
  useEffect(() => {
    if (!pinned) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = outer.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // the section holds 96px from the top (under the navbar) for the extra scroll room below it
      const room = window.innerHeight * HOLD;
      // the last stretch keeps step 3 lit for a moment before the page moves on
      const p = (PIN_TOP - r.top) / (room * 0.85);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pinned]);

  // nothing is lit at first: step 1 lights once the visitor has scrolled a little (START),
  // then the line grows from 1 to 3 over the rest of the scroll
  const START = 0.1;
  const started = progress >= START;
  const line = started ? Math.min(1, (progress - START) / (1 - START)) : 0;
  const filled = line * track.height;
  const dotBg = card ? "bg-canvas" : "bg-light-surface";

  return (
    <div className={`bg-light-surface ${card ? "p-3 sm:p-4" : ""}`}>
      {/* desktop: extra scroll room under the section (a spacer, not padding: sticky ignores padding), so it can hold while the steps light up */}
      <div ref={outer} data-hold={pinned ? "" : undefined}>
        <section
          aria-labelledby="start-heading"
          className={`theme-light ${pinned ? "sticky top-24" : ""} py-14 lg:py-20 ${card ? "rounded-section bg-canvas" : ""}`}
        >
          <div className="mx-auto grid w-full max-w-[1200px] items-start gap-14 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:px-10">
            <div>
              <SectionEyebrow>How we start</SectionEyebrow>
              <h2 id="start-heading" className="max-w-xl text-balance font-urbanist text-[28px] font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[52px] lg:text-[60px]">
                Start with one task. Build from there.
              </h2>
              <p className="mt-6 max-w-lg text-pretty font-urbanist text-[18px] leading-relaxed text-ink-dim sm:text-[20px]">
                Small steps create real momentum. Pick a single, specific task, get value quickly, and build from there.
              </p>
              <Link
                href="/contact"
                data-booking="message"
                className="mt-9 inline-flex items-center gap-2 rounded-full bg-fg px-8 py-4 font-urbanist text-[15px] font-semibold text-on-fg transition-colors hover:bg-fg-hover"
              >
                Choose your first task
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>

            <ol ref={list} className="relative">
              {/* the line: a faint track, and the part already reached in the brand colour */}
              <span aria-hidden className="absolute left-[29px] w-[2px] -translate-x-1/2 rounded-full bg-fg/10" style={{ top: track.top, height: track.height }} />
              <span
                aria-hidden
                className="absolute left-[29px] w-[2px] origin-top rounded-full bg-brand-text"
                style={{ top: track.top, height: track.height, transform: `translateX(-50%) scaleY(${line})` }}
              />

              {STEPS.map((s, i) => {
                const on = !pinned || (started && track.height > 0 && filled >= (track.stops[i] ?? 0) - 1);
                return (
                  <li key={s.title} className="relative flex gap-7 pb-14 last:pb-0">
                    <span
                      ref={(el) => { dots.current[i] = el; }}
                      aria-hidden
                      className={`relative z-10 grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border-2 ${dotBg} font-urbanist text-[19px] font-bold tabular-nums transition-colors duration-500 ${on ? "border-brand-text !bg-brand-text text-white dark:text-[#100f1a]" : "border-fg/15 text-ink-faint"}`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {/* only the words dim: the ring stays solid so the line never shows through it */}
                    <div className={`pt-2.5 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-45"}`}>
                      <h3 className="font-urbanist text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">{s.title}</h3>
                      <p className="mt-2.5 max-w-[40ch] font-urbanist text-[16px] leading-relaxed text-ink-dim sm:text-[17px]">{s.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
        {pinned && <div aria-hidden style={{ height: `${HOLD * 100}vh` }} />}
      </div>
    </div>
  );
}
