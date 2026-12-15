"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Users } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import type { BrandEntry } from "@/lib/products";

/**
 * Homepage › our products: ONE card in the case-study style (owner, 10 Dec 2026:
 * "not separate cards; the products stay on the left, become active on scroll and
 * their picture shows on the right"). On desktop the title and card hold still
 * while the page scrolls and each product takes its turn; clicking a name scrolls
 * to it. Phones and tablets show one card per product.
 */
export type ProductCardEntry = BrandEntry & { points: string[] };

/** how much scrolling each product gets, as a share of the screen height */
const STEP = 55;
/** the block only pins where it fits whole */
const PIN = "(min-width: 1024px) and (min-height: 740px)";
const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
const CARD = "overflow-hidden rounded-[16px] border border-card/80 bg-card p-3 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(11,15,25,0.06),0_12px_28px_-22px_rgba(11,15,25,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)]";
const wash = (c: string) =>
  `radial-gradient(90% 100% at 100% 100%, color-mix(in srgb, ${c} 78%, transparent) 0%, color-mix(in srgb, ${c} 42%, transparent) 26%, color-mix(in srgb, ${c} 14%, transparent) 52%, transparent 80%)`;

/** The product's own mark; without one, a glyph in its colour (no letter tiles). */
function Mark({ p }: { p: BrandEntry }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-fg/[0.08] bg-card">
      {p.mark ? (
        <Image src={p.mark} alt="" width={48} height={48} className="h-[22px] w-[22px] object-contain" />
      ) : (
        <Users size={18} strokeWidth={1.8} aria-hidden style={{ color: p.accent }} />
      )}
    </span>
  );
}

/** The real screen in a browser frame on a wash of the product's colour. Several items cross-fade. */
function Media({ items, active }: { items: ProductCardEntry[]; active: number }) {
  const a = items[active];
  const fade = (on: boolean) => `transition-opacity duration-700 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0"}`;
  return (
    <div className="relative h-full overflow-hidden rounded-[12px] bg-[#f6f4f1] dark:bg-surface-soft">
      {items.map((p, i) => (
        <div key={p.title} aria-hidden className={`absolute inset-0 ${fade(i === active)}`} style={{ background: wash(p.accent) }} />
      ))}
      <a
        href={a.site}
        target="_blank"
        rel="noopener"
        aria-label={`${a.title}: open ${host(a.site)} (new tab)`}
        className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-[9px] sm:h-10 sm:w-10 sm:rounded-[10px] bg-card/85 text-fg shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(11,15,25,0.08),0_0_0_1px_rgba(11,15,25,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-sm transition-colors duration-200 hover:bg-fg hover:text-on-fg sm:right-5 sm:top-5"
      >
        <ArrowUpRight size={16} strokeWidth={2} aria-hidden className="size-3.5 sm:size-4" />
      </a>

      <div className="relative flex h-full flex-col p-3 sm:px-[7%] sm:pb-6 sm:pt-7">
        <p className="flex min-h-8 items-center pr-10 font-urbanist text-[17px] sm:block sm:min-h-0 font-semibold leading-tight tracking-tight text-ink sm:text-2xl">{a.title}</p>
        <div className="mt-3 flex flex-1 items-center sm:mt-5">
          <div className="w-full overflow-hidden rounded-[12px] border border-fg/[0.08] bg-card shadow-[0_1px_2px_rgba(11,15,25,0.05),0_16px_32px_-24px_rgba(11,15,25,0.25)]">
            <div aria-hidden className="flex items-center gap-1.5 border-b border-fg/[0.06] bg-[#fafaf9] dark:bg-surface-soft px-3 py-2">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-2 w-2 rounded-full bg-fg/15" />
              ))}
              <span className="mx-auto rounded-md bg-fg/[0.04] px-3 py-0.5 font-urbanist text-[10.5px] text-ink-dim">{host(a.site)}</span>
            </div>
            <div className="relative aspect-video">
              {items.map((p, i) =>
                p.image ? <Image key={p.title} src={p.image} alt={i === active ? `The ${p.title} website` : ""} fill sizes="(min-width: 1024px) 620px, 92vw" className={`object-cover object-top ${fade(i === active)}`} /> : null,
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Headline, highlights and the way to the product's site. */
function Story({ p }: { p: ProductCardEntry }) {
  return (
    <>
      <p className="text-balance font-urbanist text-[18px] font-bold leading-[1.25] tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.15] sm:tracking-[-0.025em]">{p.line ?? p.title}</p>
      {p.points.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {p.points.map((r) => (
            <li key={r} className="flex items-start gap-2.5 font-urbanist text-[14px] leading-snug text-ink">
              <Check size={15} strokeWidth={2.4} className="mt-[2px] shrink-0" style={{ color: p.accent }} aria-hidden />
              {r}
            </li>
          ))}
        </ul>
      )}
      <a
        href={p.site}
        target="_blank"
        rel="noopener"
        className="group/cta mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-fg py-1.5 pl-4 pr-1.5 font-urbanist text-[13px] sm:mt-4 sm:pl-5 sm:text-[13.5px] font-semibold text-on-fg transition-colors hover:bg-fg-hover"
      >
        Visit {p.title}
        <span className="grid h-6 w-6 place-items-center rounded-full bg-card/15 transition-transform duration-300 group-hover/cta:rotate-45 sm:h-7 sm:w-7">
          <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
        </span>
      </a>
    </>
  );
}

export default function ProductIndex({ items, header }: { items: ProductCardEntry[]; header: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  /** where the pinned block starts and how far it travels, in page pixels */
  const span = () => {
    const t = track.current;
    const s = stage.current;
    if (!t || !s || !window.matchMedia(PIN).matches) return null;
    const top = parseFloat(getComputedStyle(s).top) || 0;
    return { start: t.getBoundingClientRect().top + window.scrollY - top, length: t.offsetHeight - s.offsetHeight };
  };

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = span();
      if (!r || r.length <= 0) return;
      const at = Math.min(1, Math.max(0, (window.scrollY - r.start) / r.length)) * items.length;
      setActive(Math.min(items.length - 1, Math.floor(at)));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items.length]);

  /** Scroll to a product's turn; where nothing pins, just show it. */
  const pick = (i: number) => {
    const r = span();
    if (!r) return setActive(i);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: r.start + (r.length * (i + 0.5)) / items.length, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    /* the tall track is the scrolling room; the stage inside it (title and card) stays put */
    <div ref={track} className="[@media(min-width:1024px)_and_(min-height:740px)]:h-[var(--track)]" style={{ "--track": `calc(640px + ${items.length * STEP}vh)` } as CSSProperties}>
      <div ref={stage} className="[@media(min-width:1024px)_and_(min-height:740px)]:sticky [@media(min-width:1024px)_and_(min-height:740px)]:top-[max(96px,calc(50vh-320px))]">
        {/* its own wrapper: the header comes from the server and would otherwise ask for a key */}
        <div>{header}</div>

        {/* phones and tablets: one card each */}
        <ul className="mt-6 space-y-4 sm:mt-10 sm:space-y-5 lg:hidden">
          {items.map((p, i) => (
            <li key={p.title}>
              <Reveal className={CARD}>
                <div className="sm:h-[420px]">
                  <Media items={[items[i]]} active={0} />
                </div>
                <div className="flex flex-col p-3 pt-4 sm:p-6">
                  <h3 className="mb-3 flex items-center gap-3 sm:mb-4">
                    <Mark p={p} />
                    <span className="font-urbanist text-[17px] font-semibold text-ink">{p.title}</span>
                    <span className="ml-auto font-urbanist text-[12px] text-ink-dim">{p.stage ?? p.kind}</span>
                  </h3>
                  <Story p={p} />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        {/* desktop: one card, the products on the left, the active one's screen on the right */}
        <div className={`mt-6 hidden lg:block ${CARD}`}>
          <div className="grid h-[530px] grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-3">
            <ul className="flex flex-col justify-center px-3">
              {items.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.title} className="border-b border-fg/[0.07] px-2 last:border-b-0">
                    <h3>
                      <button type="button" aria-expanded={on} onClick={() => pick(i)} className="group flex w-full items-center gap-3 py-3 text-left">
                        <Mark p={p} />
                        <span className={`font-urbanist text-[17px] font-semibold transition-colors group-hover:text-ink ${on ? "text-ink" : "text-ink-dim"}`}>{p.title}</span>
                        <span className="ml-auto font-urbanist text-[12px] text-ink-dim">{p.stage ?? p.kind}</span>
                      </button>
                    </h3>
                    <div className={`grid transition-[grid-template-rows,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${on ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <div className="flex flex-col pb-4 pt-1">
                          <Story p={p} />
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Media items={items} active={active} />
          </div>
        </div>
      </div>
    </div>
  );
}
