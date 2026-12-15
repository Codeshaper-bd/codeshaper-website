"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Previous / next buttons for a phone swipe row (owner, 15 Dec 2026).
 * `target` is the id of the scrolling row; each press moves one card.
 */
export default function SliderArrows({ target, label, className = "", edges = false }: { target: string; label: string; className?: string; /** one button at each side, vertically centred over the row (its parent must be `relative`) */ edges?: boolean }) {
  const go = (dir: 1 | -1) => {
    const row = document.getElementById(target);
    const card = row?.firstElementChild as HTMLElement | null;
    if (!row || !card) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: "smooth" });
  };
  const btn =
    "grid size-8 place-items-center rounded-full border border-fg/10 bg-card text-ink shadow-[0_1px_2px_rgba(11,15,25,0.06)] transition-colors hover:bg-fg hover:text-on-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b4fd6]";
  if (edges)
    return (
      <>
        <button type="button" aria-controls={target} aria-label={`Previous ${label}`} className={`absolute -left-[18px] top-1/2 z-10 -translate-y-1/2 ${btn} ${className}`} onClick={() => go(-1)}>
          <ChevronLeft size={16} strokeWidth={2} aria-hidden />
        </button>
        <button type="button" aria-controls={target} aria-label={`Next ${label}`} className={`absolute -right-[18px] top-1/2 z-10 -translate-y-1/2 ${btn} ${className}`} onClick={() => go(1)}>
          <ChevronRight size={16} strokeWidth={2} aria-hidden />
        </button>
      </>
    );
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" aria-controls={target} aria-label={`Previous ${label}`} className={btn} onClick={() => go(-1)}>
        <ChevronLeft size={16} strokeWidth={2} aria-hidden />
      </button>
      <button type="button" aria-controls={target} aria-label={`Next ${label}`} className={btn} onClick={() => go(1)}>
        <ChevronRight size={16} strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}
