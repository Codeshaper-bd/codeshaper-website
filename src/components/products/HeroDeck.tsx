"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/motion";
import type { BrandEntry } from "@/lib/products";

type Screen = Pick<BrandEntry, "title" | "kind" | "site" | "image" | "mark" | "accent">;

const EVERY = 4000; // ms before the next product comes forward
const ARROW = "grid h-8 w-8 place-items-center rounded-full border border-[#0b0f19]/10 text-ink transition-colors hover:bg-[#0b0f19] hover:text-white";

/** Front, second, third; everything else waits, unseen, behind the third. */
const PLACES = [
  "translate-x-0 translate-y-[40px] scale-100 opacity-100 z-30",
  "translate-x-[22px] translate-y-[19px] scale-[0.93] opacity-100 z-20",
  "translate-x-[43px] translate-y-0 scale-[0.86] opacity-90 z-10",
];
const AWAY = "translate-x-[54px] -translate-y-[10px] scale-[0.81] opacity-0 z-0 pointer-events-none";

/**
 * /products hero, right side (wide screens only): every product as a deck of
 * real screens. The front one opens its site; clicking one behind, or the
 * arrows and dots below, brings another forward. It deals the next one by itself and
 * stops while the visitor is on it. With reduced motion it only moves when
 * clicked.
 */
export default function HeroDeck({ screens }: { screens: Screen[] }) {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const playing = !held && !reduced && screens.length > 1;
  const step = (by: number) => setActive((a) => (a + by + screens.length) % screens.length);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % screens.length), EVERY);
    return () => window.clearTimeout(t);
  }, [active, playing, screens.length]);

  return (
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      className="w-[363px]"
    >
      <div className="relative h-[276px]">
        {screens.map((s, i) => {
          const rank = (i - active + screens.length) % screens.length;
          const front = rank === 0;
          return (
            <div
              key={s.title}
              aria-hidden={!front}
              className={`group absolute left-0 top-0 w-[320px] origin-top-right transition-[translate,scale,opacity] duration-700 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none ${PLACES[rank] ?? AWAY}`}
            >
              <div className={`overflow-hidden rounded-xl border border-white bg-white shadow-[0_28px_50px_-26px_rgba(35,26,94,0.5)] transition-[translate] duration-300 ${front ? "group-hover:-translate-y-1.5" : rank < 3 ? "group-hover:-translate-y-2" : ""}`}>
                <div className="flex h-9 items-center gap-2 border-b border-[#0b0f19]/[0.07] px-3 font-urbanist">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {s.mark ? <img src={s.mark} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded object-contain" /> : <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: s.accent }} />}
                  <span className="text-[13px] font-bold text-ink">{s.title}</span>
                  <span className="truncate text-[12px] text-ink-dim">{s.kind}</span>
                  <ArrowUpRight size={15} aria-hidden className="ml-auto shrink-0 text-ink-dim transition-[translate,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
                <div className="relative aspect-[16/10]">
                  {s.image && <Image src={s.image} alt="" fill sizes="320px" priority={i === 0} className="object-cover object-left-top" />}
                </div>
              </div>
              {front ? (
                <a href={s.site} target="_blank" rel="noopener" aria-label={`Visit ${s.title} (opens in a new tab)`} className="absolute inset-0 rounded-xl" />
              ) : (
                <button type="button" tabIndex={-1} onClick={() => setActive(i)} aria-label={`Show ${s.title}`} className="absolute inset-0 rounded-xl" />
              )}
            </div>
          );
        })}
      </div>

      {/* arrows and dots, centred under the front screen; the current dot fills as the next one nears */}
      <div className="mt-5 flex w-[320px] items-center justify-center gap-3">
        <button type="button" onClick={() => step(-1)} aria-label="Previous product" className={ARROW}>
          <ArrowLeft size={14} aria-hidden />
        </button>
        <div className="flex items-center">
          {screens.map((s, i) => {
            const on = i === active;
            return (
              <button key={s.title} type="button" onClick={() => setActive(i)} aria-label={`Show ${s.title}`} aria-current={on} className="group/dot grid h-6 place-items-center px-[3px]">
                <span className={`relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 ${on ? "w-6 bg-[#0b0f19]/20" : "w-1.5 bg-[#0b0f19]/20 group-hover/dot:bg-[#0b0f19]/45"}`}>
                  {on && (
                    <span
                      key={`${active}-${playing}`}
                      ref={(el) => {
                        if (playing) el?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: EVERY, fill: "forwards" });
                      }}
                      className="absolute inset-0 origin-left rounded-full bg-[#0b0f19]"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => step(1)} aria-label="Next product" className={ARROW}>
          <ArrowRight size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}
