"use client";

import { REAL_REVIEWS, isShort, youtubeId, type Review } from "@/data/reviews";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Flag from "@/components/system/Flag";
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
 *  · Whole cards only: four across on wide screens, three on laptops,
 *    two on tablets. No lift or shadow on hover.
 *  · Slides one card at a time by itself, and can be swiped, dragged with
 *    the mouse or paged with the arrows. It holds still while hovered,
 *    focused, touched, off screen or playing a video, and never moves by
 *    itself under reduced motion.
 *  · Hover: a dark overlay and a circle that follows the mouse, reading
 *    "Play" on a video and "Drag" on the others.
 *  · Same white rounded panel as Industries.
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
const AUTO_MS = 4000;
const GLIDE_MS = 1300;
const easeInOut = (p: number) => (1 - Math.cos(Math.PI * p)) / 2; // sine: no sharp middle
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

function Tag({ r }: { r: Review }) {
  if (r.real) return null;
  return <span className="rounded-full bg-[#fdf2d8] px-2 py-0.5 font-urbanist text-[10px] font-semibold text-[#8a5a0b]">Placeholder</span>;
}

function Company({ r, dark }: { r: Review; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-urbanist text-[11.5px] font-semibold backdrop-blur-md ${
        dark ? "border-white/25 bg-black/20 text-white" : "border-[#0b0f19]/[0.08] bg-white/70 text-ink"
      }`}
    >
      {r.company}
      {r.market && (
        <>
          <span className={dark ? "text-white/50" : "text-ink-faint"}>·</span>
          <Flag market={r.market} />
        </>
      )}
    </span>
  );
}

/** Keeps the drag circle under the mouse (CSS variables, no re-render). */
function followMouse(e: ReactPointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
}

const OVERLAY = "pointer-events-none absolute inset-0 z-10 bg-[#0b0f19]/55 opacity-0 transition-opacity duration-300 group-hover/c:opacity-100";

/** Dark overlay plus a labelled circle that follows the mouse. */
function CursorHover({ label }: { label: "Play" | "Drag" }) {
  return (
    <>
      <span aria-hidden className={`${OVERLAY} group-focus-visible/c:opacity-100`} />
      <span
        aria-hidden
        className="pointer-events-none absolute left-[var(--x,50%)] top-[var(--y,50%)] z-20 grid h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 scale-50 place-items-center rounded-full bg-white font-urbanist text-[13px] font-semibold text-ink opacity-0 transition-[opacity,scale] duration-300 group-hover/c:scale-100 group-hover/c:opacity-100 group-focus-visible/c:scale-100 group-focus-visible/c:opacity-100"
      >
        {label}
      </span>
    </>
  );
}

function PhotoCard({ r, onPlay }: { r: Review & { photo: string }; onPlay: (r: Review, from: HTMLElement) => void }) {
  const inner = (
    <>
      <Image
        src={r.photo}
        alt={[r.name, r.role, r.company].filter(Boolean).join(", ")}
        fill
        sizes="320px"
        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/c:scale-[1.05]"
      />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,25,0.9)_0%,rgba(11,15,25,0.55)_32%,rgba(11,15,25,0)_60%)]" />
      <span className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        {r.company && <Company r={r} dark />}
        <Tag r={r} />
      </span>


      <span className="absolute inset-x-0 bottom-0 p-5">
        <span className="line-clamp-4 block font-urbanist text-[16px] font-medium leading-snug text-white">&ldquo;{r.quote}&rdquo;</span>
        <span className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-3.5">
          <span className="min-w-0 leading-tight">
            <span className="block font-urbanist text-[14px] font-semibold text-white">{r.name}</span>
            <span className="mt-0.5 block truncate font-urbanist text-[12.5px] text-white/70">
              {[r.role, r.company].filter(Boolean).join(", ")}
            </span>
          </span>
          {r.video && (
            <span aria-hidden className="flex shrink-0 items-center gap-2 transition-opacity duration-300 group-hover/c:opacity-0">
              <span className="font-urbanist text-[11.5px] font-semibold tabular-nums text-white/80">{r.video.duration}</span>
              <span className="relative grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl">
                <span className="absolute inset-0 rounded-full bg-white/25 motion-safe:animate-ping [animation-duration:2.6s]" />
                <Play size={16} className="relative translate-x-[1.5px] fill-current" />
              </span>
            </span>
          )}
        </span>
      </span>

      <CursorHover label={r.video ? "Play" : "Drag"} />
    </>
  );

  const cls =
    "group/c relative block h-full w-full overflow-hidden rounded-[24px] bg-[#0b0f19] text-left";
  return r.video ? (
    <button type="button" onPointerMove={followMouse} onClick={(e) => onPlay(r, e.currentTarget)} aria-label={`Play video review from ${r.name} (${r.video.duration})`} className={`${cls} cursor-none`}>
      {inner}
    </button>
  ) : (
    <figure onPointerMove={followMouse} className={`${cls} cursor-none`}>{inner}</figure>
  );
}

function QuoteCard({ r }: { r: Review }) {
  return (
    <figure onPointerMove={followMouse} className="group/c relative flex h-full cursor-none flex-col overflow-hidden rounded-[24px] border border-[#0b0f19]/[0.06] bg-[#f7f5f2] p-6">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(90% 70% at 100% 100%, rgba(255,162,108,0.45) 0%, rgba(255,201,112,0.2) 40%, rgba(255,255,255,0) 75%)" }}
      />
      <span className="relative flex items-start justify-between gap-2">
        {r.company && <Company r={r} />}
        <Tag r={r} />
      </span>
      <svg viewBox="0 0 32 24" className="relative mt-8 h-6 w-8 text-[#f08a3e]" aria-hidden>
        <path fill="currentColor" d="M0 24V14.4C0 6.6 4.1 1.8 12.3 0l1.5 3.2C9.6 4.6 7.6 7.2 7.3 11H13v13H0zm18.6 0V14.4C18.6 6.6 22.7 1.8 30.9 0l1.1 3.2c-4.2 1.4-6.2 4-6.5 7.8h5.9v13H18.6z" />
      </svg>
      <blockquote className="relative mt-4 flex-1 font-urbanist text-[17px] font-medium leading-snug tracking-[-0.01em] text-ink">{r.quote}</blockquote>
      <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-[#0b0f19]/[0.08] pt-4">
        <span className="flex items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-white font-urbanist text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgba(11,15,25,0.08)]">
            {initials(r.name)}
          </span>
          <span className="leading-tight">
            <span className="block font-urbanist text-[14px] font-semibold text-ink">{r.name}</span>
            <span className="mt-0.5 block font-urbanist text-[12.5px] text-ink-dim">
              {[r.role, r.company].filter(Boolean).join(", ")}
            </span>
          </span>
        </span>
        {r.caseSlug && (
          <Link
            href={`/case-studies/${r.caseSlug}`}
            aria-label={`Read the ${r.company} case study`}
            className="relative z-30 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-[#0b0f19] text-white transition-transform duration-300 hover:rotate-45"
          >
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden />
          </Link>
        )}
      </figcaption>
      <CursorHover label="Drag" />
    </figure>
  );
}

export default function Testimonials({ copy }: { copy?: CopyOf<"testimonials"> }) {
  const c = homeCopy("testimonials", copy);
  const railRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const [open, setOpen] = useState<Review | null>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [restart, setRestart] = useState(0);
  const frame = useRef(0);
  const heading = useRef<number | null>(null); // where the current glide ends
  const dragged = useRef(false);
  const endDrag = useRef<(() => void) | null>(null);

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
  /** Stops a glide where it is, handing the row back to the visitor. */
  const stop = () => {
    cancelAnimationFrame(frame.current);
    heading.current = null;
    if (railRef.current) railRef.current.style.scrollSnapType = "";
  };
  /** Our own eased scroll: the native "smooth" one is short and differs by browser. */
  const glide = (to: number, ms = GLIDE_MS) => {
    const el = railRef.current;
    if (!el) return;
    stop();
    const from = el.scrollLeft;
    const target = Math.max(0, Math.min(to, el.scrollWidth - el.clientWidth));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = target;
      return;
    }
    heading.current = target;
    el.style.scrollSnapType = "none"; // snapping would fight every frame
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now;
      const p = Math.min(1, (now - began) / ms);
      el.scrollLeft = from + (target - from) * easeInOut(p);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else stop();
    };
    frame.current = requestAnimationFrame(step);
  };
  const cardStep = () => (railRef.current?.querySelector<HTMLElement>("li")?.offsetWidth ?? 0) + GAP;
  const page = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const w = cardStep();
    glide((Math.round((heading.current ?? el.scrollLeft) / w) + dir) * w);
  };

  // drag with the mouse (touch and trackpads already scroll natively)
  const startDrag = (e: ReactPointerEvent<HTMLUListElement>) => {
    const el = railRef.current;
    dragged.current = false;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    stop();
    const x = e.clientX;
    const left = el.scrollLeft;
    let moved = 0;
    const move = (ev: PointerEvent) => {
      moved = ev.clientX - x;
      if (!dragged.current && Math.abs(moved) < 6) return;
      if (!dragged.current) {
        dragged.current = true;
        setDragging(true);
        el.style.scrollSnapType = "none";
      }
      el.scrollLeft = left - moved;
    };
    const up = () => {
      endDrag.current?.();
      if (!dragged.current) return;
      setDragging(false);
      // settle on a whole card, leaning the way it was dragged
      const w = cardStep();
      const at = el.scrollLeft / w;
      glide((moved < 0 ? Math.ceil(at - 0.15) : Math.floor(at + 0.15)) * w, 800);
    };
    endDrag.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      endDrag.current?.();
    },
    [],
  );

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // auto slide: one card at a time, back to the first after the last
  const paused = hovered || focused || dragging || !inView || open !== null;
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = railRef.current;
      if (!el || document.hidden) return;
      if (el.scrollLeft + el.clientWidth > el.scrollWidth - 8) glide(0, 2000);
      else page(1);
    }, AUTO_MS);
    return () => window.clearInterval(timer);
    // glide and page only read refs, so the timer need not restart for them
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, restart]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d || !open) return;
    if (!d.open) d.showModal();
    document.body.style.overflow = "hidden";
    d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    playerRef.current?.play().catch(() => {});
  }, [open]);
  const close = () => {
    playerRef.current?.pause();
    dialogRef.current?.close();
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
              {scrolls && (
                <div className="flex items-center gap-2">
                  {[
                    { d: -1 as const, label: "Previous reviews", Icon: ArrowLeft, off: edge.start },
                    { d: 1 as const, label: "Next reviews", Icon: ArrowRight, off: edge.end },
                  ].map(({ d, label, Icon, off }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={label}
                      disabled={off}
                      onClick={() => {
                        page(d);
                        setRestart((n) => n + 1);
                      }}
                      className="group grid h-11 w-11 place-items-center rounded-full border border-[#0b0f19]/10 bg-white text-ink transition-[background-color,color,opacity,transform] duration-200 hover:bg-[#0b0f19] hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink"
                    >
                      <Icon size={16} strokeWidth={1.9} aria-hidden className={`transition-transform duration-200 ${d < 0 ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={80}>
            <ul
              ref={railRef}
              onScroll={syncEdges}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              onPointerDown={startDrag}
              onClickCapture={(e) => {
                // letting go after a drag must not open a video or a link
                if (!dragged.current) return;
                dragged.current = false;
                e.preventDefault();
                e.stopPropagation();
              }}
              onDragStart={(e) => e.preventDefault()}
              onWheel={stop}
              onTouchStart={() => {
                stop();
                setHovered(true);
              }}
              onTouchEnd={() => setHovered(false)}
              onTouchCancel={() => setHovered(false)}
              onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
              onBlur={() => setFocused(false)}
              aria-label="Client reviews"
              className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 select-none overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:mt-14 [&::-webkit-scrollbar]:hidden"
              style={{ gap: GAP }}
            >
              {REVIEWS.map((r) => (
                <li key={r.name} className="relative h-[460px] w-[280px] shrink-0 snap-start sm:w-[calc((100%-16px)/2)] lg:h-[480px] lg:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)]">
                  {r.photo ? (
                    <PhotoCard
                      r={r as Review & { photo: string }}
                      onPlay={(v, from) => {
                        returnTo.current = from;
                        setOpen(v);
                      }}
                    />
                  ) : (
                    <QuoteCard r={r} />
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* full video player */}
      <dialog
        ref={dialogRef}
        onClose={() => {
          document.body.style.overflow = "";
          setOpen(null);
          returnTo.current?.focus();
        }}
        aria-label={open ? `Video review from ${open.name}` : "Video review"}
        className="svc-dialog fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0"
      >
        {open?.video && (
          <div className="flex h-full items-center justify-center p-4 sm:p-8" onClick={(e) => e.target === e.currentTarget && close()}>
            <div className="svc-dialog-panel w-full max-w-5xl overflow-hidden rounded-[24px] bg-[#0b0f19] shadow-[0_40px_100px_-30px_rgba(11,15,25,0.6)]">
              {youtubeId(open.video.src) ? (
                // a YouTube review plays in its privacy-friendly player; Shorts stay upright
                <div className={isShort(open.video.src) ? "mx-auto aspect-[9/16] max-h-[72dvh] bg-black" : "aspect-video w-full bg-black"}>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId(open.video.src)}?autoplay=1&rel=0&modestbranding=1`}
                    title={`Video review from ${open.name}`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <video ref={playerRef} src={open.video.src} poster={open.photo} controls playsInline className="aspect-video w-full bg-black" />
              )}
              <div className="flex items-center justify-between gap-4 p-5">
                <span className="flex items-center gap-3">
                  {open.photo && (
                    <span className="relative h-10 w-10 overflow-hidden rounded-full">
                      <Image src={open.photo} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                  )}
                  <span className="leading-tight">
                    <span className="flex items-center gap-2 font-urbanist text-[14px] font-semibold text-white">
                      {open.name}
                      <Tag r={open} />
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 font-urbanist text-[12.5px] text-white/70">
                      {[open.role, open.company].filter(Boolean).join(", ")}
                      {open.market && (
                        <>
                          <Flag market={open.market} />
                          {open.market}
                        </>
                      )}
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  data-autofocus
                  onClick={close}
                  aria-label="Close video"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X size={18} aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
