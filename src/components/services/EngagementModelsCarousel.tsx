"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

/** art: the model's animated drawing, rendered on the server; hue: its soft colour, tinting the card */
export type EngagementCard = { href: string; label: string; art: ReactNode; hue: string; oneLiner: string; bestFor: string[]; startTime: string; ctaLabel: string };

/**
 * "How You Work With Us" on /services (owner, 14 Dec 2026, after a reference):
 * the ways of working as a row of cards that slides (arrows, drag or swipe),
 * with a progress line under it, and a "start your project" card beside it.
 */
export default function EngagementModelsCarousel({ models }: { models: EngagementCard[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ start: true, end: false, left: 0, width: 1 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const width = el.scrollWidth ? el.clientWidth / el.scrollWidth : 1;
    const progress = max > 0 ? el.scrollLeft / max : 0;
    setState({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2, left: progress * (1 - width), width });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: "smooth" });
  };

  return (
    <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <ul
          ref={track}
          onScroll={measure}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Ways to work with us"
        >
          {models.map((m) => (
            <li key={m.href} className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-20px)/2)] xl:w-[calc((100%-40px)/3)]">
              {/* smaller corners and a soft wash of the drawing's colour (owner, 14 Dec 2026) */}
              <div
                className="flex h-full flex-col rounded-lg border border-hairline-light p-5"
                style={{ background: `linear-gradient(165deg, color-mix(in srgb, ${m.hue} 13%, var(--color-light-raised)) 0%, var(--color-light-raised) 58%)` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <span aria-hidden className="-ml-1 -mt-1">{m.art}</span>
                  <span className="rounded-full border border-hairline-light px-2.5 py-1 font-urbanist text-[11.5px] text-ink-dim">Starts in {m.startTime}</span>
                </div>
                <h3 className="mt-4 font-urbanist text-[18px] font-bold leading-snug text-ink">{m.label}</h3>
                <p className="mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim">{m.oneLiner}</p>
                <Link href={m.href} aria-label={m.ctaLabel} className="group mt-3 inline-flex w-fit items-center gap-1.5 font-urbanist text-[14px] font-semibold text-brand-text">
                  Learn more
                  <ArrowUpRight size={15} strokeWidth={1.75} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <div className="mt-auto pt-5">
                  <div className="rounded-md bg-fg p-4 text-on-fg">
                    <p className="font-urbanist text-[14px] font-bold">Best for</p>
                    <ul className="mt-2 space-y-1">
                      {m.bestFor.map((b) => (
                        <li key={b} className="flex gap-2 font-urbanist text-[13.5px] leading-snug opacity-85">
                          <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-current" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* arrows, then the progress line; hidden when every card already fits */}
        <div className={`mt-5 justify-end gap-2 ${state.width >= 0.995 ? "hidden" : "flex"}`}>
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => go(dir)}
              disabled={dir === -1 ? state.start : state.end}
              aria-label={dir === -1 ? "Previous way of working" : "Next way of working"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline-light text-ink transition-colors hover:border-ink-faint disabled:cursor-default disabled:opacity-35 disabled:hover:border-hairline-light"
            >
              {dir === -1 ? <ArrowLeft size={16} strokeWidth={1.75} /> : <ArrowRight size={16} strokeWidth={1.75} />}
            </button>
          ))}
        </div>
        <div aria-hidden className={`relative mt-4 h-0.5 rounded-full bg-hairline-light ${state.width >= 0.995 ? "hidden" : ""}`}>
          <span className="absolute inset-y-0 rounded-full bg-ink transition-[left] duration-300" style={{ left: `${state.left * 100}%`, width: `${state.width * 100}%` }} />
        </div>
      </div>

      {/* the card beside the row: start a project */}
      <div className="flex flex-col rounded-lg bg-fg p-5 text-on-fg">
        {/* Codeshaper's own team photo */}
        <div className="relative aspect-[16/11] overflow-hidden rounded-md">
          <Image src="/media/studio/team-hoodies.webp" alt="The Codeshaper team" fill sizes="(min-width: 1024px) 280px, 100vw" className="object-cover" />
        </div>
        <h3 className="mt-5 font-urbanist text-[21px] font-bold leading-snug">Start your project with CodeShaper</h3>
        <p className="mt-2 flex-1 font-urbanist text-[14px] leading-relaxed opacity-80">Tell us about your project on a short call. No commitment, just clear next steps.</p>
        <Link
          href="/contact"
          className="group mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-5 py-3 font-urbanist text-[14px] font-semibold text-white transition-colors hover:bg-brand/90"
        >
          Book a free call
          <ArrowUpRight size={15} strokeWidth={1.75} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
