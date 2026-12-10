"use client";

import { REAL_REVIEWS, type Review } from "@/data/reviews";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { PhotoCard, QuoteCard, useVideoReview } from "@/components/reviews/ReviewCards";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";

/**
 * Client reviews: a row of tall portrait cards, face first (the
 * customer-video pattern big software companies use).
 *
 *  · Photo card: the client's portrait fills the card; company + country
 *    on a glass chip at the top; quote, name and role over a soft scrim at
 *    the bottom. With a video, a glass play button + duration appear and a
 *    click opens the full review in a player (native <dialog>; Esc or a
 *    click outside closes it; focus returns to the card).
 *  · Quote card: for a review without a photo yet (initials, soft wash).
 *  · Swipe / trackpad scroll; arrow buttons page the row and disable at
 *    the ends. Same white rounded panel as Industries.
 *
 * HONESTY: only reviews marked `real` render in production. Placeholders
 * (Unsplash portraits, invented names, existing site clips) exist only so
 * the layout can be judged in development and carry a "Placeholder" tag.
 * Replace them with real clients' photos/videos and permitted quotes.
 */
// the Review type and the real reviews live in data/reviews.ts (shared)

const ALL: Review[] = [
  // REAL (quoted word for word): data/reviews.ts
  ...REAL_REVIEWS,
  // PLACEHOLDERS (development only)
  {
    real: false,
    quote: "They turned a vague brief into a product we were genuinely proud to ship.",
    name: "Mia Chen",
    role: "Product Lead",
    company: "Northbridge",
    market: "Canada",
    photo: "/media/reviews/placeholder-1.jpg",
    video: { src: "/media/about-team.mp4", duration: "2:14" },
  },
  {
    real: false,
    quote: "Clear communication every single week. No surprises at handover.",
    name: "Daniel Novak",
    role: "CEO",
    company: "Halcyon",
    photo: "/media/reviews/placeholder-4.jpg",
    video: { src: "/media/case-fintech.mp4", duration: "1:32" },
  },
  {
    real: false,
    quote: "Fast, thoughtful and easy to work with from kickoff to launch.",
    name: "Sara Haddad",
    role: "Founder",
    company: "Driftwood",
    photo: "/media/reviews/placeholder-3.jpg",
  },
  {
    real: false,
    quote: "They caught issues in our process we hadn't even thought to ask about.",
    name: "Leo Marin",
    role: "COO",
    company: "Fieldstone",
    market: "Spain",
    photo: "/media/reviews/placeholder-5.jpg",
    video: { src: "/media/case-commerce.mp4", duration: "1:05" },
  },
  {
    real: false,
    quote: "Our team finally has one product everyone actually uses.",
    name: "Rafiq Ahmed",
    role: "Head of Operations",
    company: "Brightline",
    photo: "/media/reviews/placeholder-2.jpg",
  },
];

const REVIEWS = process.env.NODE_ENV === "production" ? ALL.filter((r) => r.real) : ALL;
const GAP = 16;

export default function Testimonials({ copy }: { copy?: CopyOf<"testimonials"> }) {
  const c = homeCopy("testimonials", copy);
  const railRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const { play, player } = useVideoReview();

  const syncEdges = () => {
    const el = railRef.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    syncEdges();
    const el = railRef.current;
    if (!el) return;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const page = (dir: 1 | -1) => {
    const el = railRef.current;
    const card = el?.querySelector<HTMLElement>("li");
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + GAP), behavior: "smooth" });
  };

  const scrolls = !(edge.start && edge.end);

  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <section className="theme-light relative overflow-hidden rounded-[32px] bg-canvas py-16 lg:py-24" aria-labelledby="testimonials-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
                <SectionTitle id="testimonials-heading" className="max-w-[16ch] text-balance">
                  {c.title}
                </SectionTitle>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/reviews" className="mr-1 inline-flex h-11 items-center rounded-full border border-[#0b0f19]/10 bg-white px-5 font-urbanist text-[14px] font-semibold text-ink transition-colors hover:bg-[#0b0f19] hover:text-white">
                  All reviews
                </Link>
              {scrolls && (
                <>
                  {[
                    { d: -1 as const, label: "Previous reviews", Icon: ArrowLeft, off: edge.start },
                    { d: 1 as const, label: "Next reviews", Icon: ArrowRight, off: edge.end },
                  ].map(({ d, label, Icon, off }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={label}
                      disabled={off}
                      onClick={() => page(d)}
                      className="group grid h-11 w-11 place-items-center rounded-full border border-[#0b0f19]/10 bg-white text-ink transition-[background-color,color,opacity,transform] duration-200 hover:bg-[#0b0f19] hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink"
                    >
                      <Icon size={16} strokeWidth={1.9} aria-hidden className={`transition-transform duration-200 ${d < 0 ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`} />
                    </button>
                  ))}
                </>
              )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <ul
              ref={railRef}
              onScroll={syncEdges}
              aria-label="Client reviews"
              className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-10 lg:mt-14 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden"
              style={{ gap: GAP }}
            >
              {REVIEWS.map((r) => (
                <li key={r.name} className="relative h-[460px] w-[280px] shrink-0 snap-start sm:w-[300px] lg:h-[480px] lg:w-[300px]">
                  {r.photo ? (
                    <PhotoCard r={r as Review & { photo: string }} onPlay={play} />
                  ) : (
                    <QuoteCard r={r} />
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {player}
    </div>
  );
}
