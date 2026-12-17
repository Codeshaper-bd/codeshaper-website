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
 *  · The row is full screen width with fixed-size cards, so a wider screen
 *    shows more of them. No lift or shadow on hover.
 *  · A slow, endless marquee (the row is rendered twice to loop), which can
 *    also be swiped, dragged with the mouse or paged with the arrows. It
 *    holds still while hovered, focused, touched, off screen or playing a
 *    video, and never moves by itself under reduced motion.
 *  · Hover: a circle follows the mouse, reading "Play" on a video and
 *    "Drag" on the others. No dark overlay.
 *  · Same white rounded panel as Industries.
 *
 * HONESTY: only reviews marked `real` render in production. Placeholders
 * ("Example Review" by "John Doe") exist only so the layout can be judged
 * in development and carry a "Placeholder" tag. Replace them in the CMS
 * with each client's own permitted quote.
 */
// the Review type and the real reviews live in data/reviews.ts (shared)

/**
 * Four soft backgrounds, taken in turn along the row: peach, lavender, mint,
 * sky. `strong` and `soft` are the wash's two colours, `mark` the quote mark.
 */
const TONES = [
  { strong: "255,162,108", soft: "255,201,112", mark: "#f08a3e" },
  { strong: "167,139,250", soft: "196,181,253", mark: "#7c5cf0" },
  { strong: "94,214,170", soft: "167,235,200", mark: "#1f9d6f" },
  { strong: "110,180,250", soft: "165,214,255", mark: "#2f7fd6" },
];
type Tone = (typeof TONES)[number];

/** The wash behind a text card, from its bottom-right corner. */
const textWash = (t: Tone) => `radial-gradient(90% 70% at 100% 100%, rgba(${t.strong},0.45) 0%, rgba(${t.soft},0.2) 40%, rgba(255,255,255,0) 75%)`;
/** The same colours, raised and wider: behind a portrait the corner is covered by the person and the scrim. */
const cutoutWash = (t: Tone) => `radial-gradient(130% 85% at 100% 55%, rgba(${t.strong},0.75) 0%, rgba(${t.soft},0.45) 45%, rgba(255,255,255,0) 85%)`;
const CUTOUTS = "/media/reviews/cutouts/";

/** PLACEHOLDERS (development only): owner-supplied cut-out portraits with made-up details. */
const DUMMY: Review[] = (
  [
    ["alcir-santos-neto", "Alex Sample", "Founder", "Example Co", "They turned a rough idea into a product we were proud to ship."],
    ["asive-chowdhury", "Sam Sample", "CEO", "Sample Labs", "They spotted problems in our process before we even asked."],
    ["blake-rice", "Jordan Sample", "Product Lead", "Demo Studio", "They understood what we needed and kept things simple."],
    ["brandon-rogers", "Taylor Sample", "COO", "Acme Inc", "We would happily work with this team again."],
    ["daan-debie-venis", "Casey Sample", "Head of Operations", "Placeholder Ltd", "Fast, thoughtful and easy to work with from kickoff to launch."],
    ["dante-alvarez", "Morgan Sample", "Marketing Manager", "Example Co", "The work was delivered on time and the quality was excellent."],
    ["dr-saiful-khandaker", "Riley Sample", "Founder", "Sample Labs", "The new site is quicker, cleaner and much easier to update."],
    ["godwin-temisa", "Jamie Sample", "CEO", "Demo Studio", "Clear communication every week and no surprises at handover."],
    ["harpreet-singh", "Avery Sample", "Product Lead", "Acme Inc", "Our whole team finally uses one tool, and they actually like it."],
    ["jason-carayanniotis", "Quinn Sample", "COO", "Placeholder Ltd", "A reliable partner who treats our product like their own."],
    ["jasraz-khan", "Alex Example", "Head of Operations", "Example Co", "They turned a rough idea into a product we were proud to ship."],
    ["jesper-ekmann", "Sam Example", "Marketing Manager", "Sample Labs", "They spotted problems in our process before we even asked."],
    ["joan-roca", "Jordan Example", "Founder", "Demo Studio", "They understood what we needed and kept things simple."],
    ["john-einarson", "Taylor Example", "CEO", "Acme Inc", "We would happily work with this team again."],
    ["laurent-minguez", "Casey Example", "Product Lead", "Placeholder Ltd", "Fast, thoughtful and easy to work with from kickoff to launch."],
    ["lavi-hendin", "Morgan Example", "COO", "Example Co", "The work was delivered on time and the quality was excellent."],
    ["ludovic-pierrat", "Riley Example", "Head of Operations", "Sample Labs", "The new site is quicker, cleaner and much easier to update."],
    ["md-shohidul-islam-robin", "Jamie Example", "Marketing Manager", "Demo Studio", "Clear communication every week and no surprises at handover."],
    ["nishant-manocha", "Avery Example", "Founder", "Acme Inc", "Our whole team finally uses one tool, and they actually like it."],
    ["noella-carvalho", "Quinn Example", "CEO", "Placeholder Ltd", "A reliable partner who treats our product like their own."],
    ["orgito-baraj", "Alex Placeholder", "Product Lead", "Example Co", "They turned a rough idea into a product we were proud to ship."],
    ["roderick-frizzelle", "Sam Placeholder", "COO", "Sample Labs", "They spotted problems in our process before we even asked."],
    ["remi-corson", "Jordan Placeholder", "Head of Operations", "Demo Studio", "They understood what we needed and kept things simple."],
    ["saleh-shahen", "Taylor Placeholder", "Marketing Manager", "Acme Inc", "We would happily work with this team again."],
    ["sefat-chowdhury", "Casey Placeholder", "Founder", "Placeholder Ltd", "Fast, thoughtful and easy to work with from kickoff to launch."],
    ["stijn-heida", "Morgan Placeholder", "CEO", "Example Co", "The work was delivered on time and the quality was excellent."],
    ["sydney-liu", "Riley Placeholder", "Product Lead", "Sample Labs", "The new site is quicker, cleaner and much easier to update."],
    ["vishal-desh", "Jamie Placeholder", "COO", "Demo Studio", "Clear communication every week and no surprises at handover."],
    ["yvonne-kuchta", "Avery Placeholder", "Head of Operations", "Acme Inc", "Our whole team finally uses one tool, and they actually like it."],
    ["zunayed-evan", "Quinn Placeholder", "Marketing Manager", "Placeholder Ltd", "A reliable partner who treats our product like their own."],
  ] as const
).map(([file, name, role, company, quote]) => ({ real: false, name, role, company, quote, photo: `${CUTOUTS}${file}.png` }));

/** Real reviews (data/reviews.ts). A client's own uploaded photo shows; video frames never stand in as faces. */
const REAL: Review[] = REAL_REVIEWS.map((r) => ({ ...r, photo: r.photo?.startsWith("/") ? r.photo : undefined }));

/** Three portraits, then a real review. */
const ALL: Review[] = [
  ...DUMMY.flatMap((d, i) => (i % 3 === 2 && REAL[(i - 2) / 3] ? [d, REAL[(i - 2) / 3]] : [d])),
  ...REAL.slice(Math.floor(DUMMY.length / 3)),
];

const REVIEWS = process.env.NODE_ENV === "production" ? ALL.filter((r) => r.real) : ALL;
const GAP = 16;
const SPEED = 30; // marquee, px per second
/** phones: one whole review at a time, swiped or stepped with the arrows; no marquee (owner, 15 Dec 2026) */
const PHONE = "(max-width: 639.98px)";
const AUTO_MS = 4500; // phones: time on each review before the next slides in
const GLIDE_MS = 900;
const easeInOut = (p: number) => (1 - Math.cos(Math.PI * p)) / 2; // sine: no sharp middle
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

function Tag({ r }: { r: Review }) {
  if (r.real) return null;
  return <span className="rounded-full bg-[#fdf2d8] dark:bg-[#fdf2d8]/12 px-2 py-0.5 font-urbanist text-[10px] font-semibold text-[#8a5a0b] dark:text-[#e3b66a]">Placeholder</span>;
}

function Company({ r, dark }: { r: Review; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-urbanist text-[11.5px] font-semibold backdrop-blur-md ${
        dark ? "border-white/25 bg-black/45 text-white" : "border-fg/[0.08] bg-card/70 text-ink"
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

/** A labelled circle that follows the mouse. */
function CursorHover({ label }: { label: "Play" | "Drag" }) {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute left-[var(--x,50%)] top-[var(--y,50%)] z-20 grid h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 scale-50 place-items-center rounded-full bg-card font-urbanist text-[13px] font-semibold text-ink opacity-0 transition-[opacity,scale] duration-300 group-hover/c:scale-100 group-hover/c:opacity-100 group-focus-visible/c:scale-100 group-focus-visible/c:opacity-100"
      >
        {label}
      </span>
    </>
  );
}

function PhotoCard({ r, tone, onPlay, drag = true }: { r: Review & { photo: string }; tone: Tone; onPlay: (r: Review, from: HTMLElement) => void; drag?: boolean }) {
  const cutout = r.photo.startsWith(CUTOUTS); // transparent: needs a backdrop
  const inner = (
    <>
      {cutout && <span aria-hidden className="absolute inset-0 bg-[#f7f5f2] dark:opacity-40" style={{ backgroundImage: cutoutWash(tone) }} />}
      <Image
        src={r.photo}
        alt={[r.name, r.role, r.company].filter(Boolean).join(", ")}
        fill
        sizes="340px"
        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/c:scale-[1.05]"
      />
      <span aria-hidden className={`absolute inset-0 ${cutout ? "bg-[linear-gradient(to_top,rgba(11,15,25,0.9)_0%,rgba(11,15,25,0.55)_20%,rgba(11,15,25,0)_40%)]" : "bg-[linear-gradient(to_top,rgba(11,15,25,0.9)_0%,rgba(11,15,25,0.55)_32%,rgba(11,15,25,0)_60%)]"}`} />
      {/* a soft blur behind the words, fading in so it has no edge */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] backdrop-blur-md [mask-image:linear-gradient(to_top,black_50%,transparent)]" />
      <span className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        {r.company && <Company r={r} dark />}
        <Tag r={r} />
      </span>


      <span className="absolute inset-x-0 bottom-0 p-5">
        <span className="line-clamp-4 block font-urbanist text-[16px] font-medium leading-snug text-white">&ldquo;{r.quote}&rdquo;</span>
        <span className="mt-4 flex items-center justify-between gap-3 border-t border-card/15 pt-3.5">
          <span className="min-w-0 leading-tight">
            <span className="block font-urbanist text-[14px] font-semibold text-white">{r.name}</span>
            <span className="mt-0.5 block truncate font-urbanist text-[12.5px] text-white/70">
              {[r.role, r.company].filter(Boolean).join(", ")}
            </span>
          </span>
          {!r.video && r.caseSlug && (
            <Link
              href={`/case-studies/${r.caseSlug}`}
              aria-label={`Read the ${r.company} case study`}
              className="relative z-30 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-card text-ink transition-transform duration-300 hover:rotate-45"
            >
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden />
            </Link>
          )}
          {r.video && (
            <span aria-hidden className="flex shrink-0 items-center gap-2 transition-opacity duration-300 group-hover/c:opacity-0">
              <span className="font-urbanist text-[11.5px] font-semibold tabular-nums text-white/80">{r.video.duration}</span>
              <span className="relative grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl">
                <span className="absolute inset-0 rounded-full bg-card/25 motion-safe:animate-ping [animation-duration:2.6s]" />
                <Play size={16} className="relative translate-x-[1.5px] fill-current" />
              </span>
            </span>
          )}
        </span>
      </span>

      {(r.video || drag) && <CursorHover label={r.video ? "Play" : "Drag"} />}
    </>
  );

  const cls =
    "group/c relative block h-full w-full isolate overflow-hidden rounded-[16px] text-left";
  return r.video ? (
    <button type="button" onPointerMove={followMouse} onClick={(e) => onPlay(r, e.currentTarget)} aria-label={`Play video review from ${r.name} (${r.video.duration})`} className={`${cls} cursor-none`}>
      {inner}
    </button>
  ) : (
    <figure onPointerMove={followMouse} className={`${cls} ${drag ? "cursor-none" : ""}`}>{inner}</figure>
  );
}

function QuoteCard({ r, tone, onPlay, drag = true }: { r: Review; tone: Tone; onPlay: (r: Review, from: HTMLElement) => void; drag?: boolean }) {
  return (
    <figure onPointerMove={followMouse} className={`group/c relative flex h-full ${drag ? "cursor-none" : ""} flex-col isolate overflow-hidden rounded-[16px] bg-[#f7f5f2] dark:bg-surface p-5 sm:p-6`}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 dark:opacity-30"
        style={{ background: textWash(tone) }}
      />
      <span className="relative flex items-start justify-between gap-2">
        {r.company && <Company r={r} />}
        <Tag r={r} />
      </span>
      <svg viewBox="0 0 32 24" className="relative mt-5 h-6 w-8 sm:mt-8" style={{ color: tone.mark }} aria-hidden>
        <path fill="currentColor" d="M0 24V14.4C0 6.6 4.1 1.8 12.3 0l1.5 3.2C9.6 4.6 7.6 7.2 7.3 11H13v13H0zm18.6 0V14.4C18.6 6.6 22.7 1.8 30.9 0l1.1 3.2c-4.2 1.4-6.2 4-6.5 7.8h5.9v13H18.6z" />
      </svg>
      <blockquote className="relative mt-3 flex-1 font-urbanist text-[15px] font-medium sm:mt-4 sm:text-[17px] leading-snug tracking-[-0.01em] text-ink">{r.quote}</blockquote>
      <figcaption className="mt-4 flex items-center sm:mt-6 justify-between gap-3 border-t border-fg/[0.08] pt-4">
        <span className="flex items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-card font-urbanist text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgba(11,15,25,0.08)]">
            {initials(r.name)}
          </span>
          <span className="leading-tight">
            <span className="block font-urbanist text-[14px] font-semibold text-ink">{r.name}</span>
            <span className="mt-0.5 block font-urbanist text-[12.5px] text-ink-dim">
              {[r.role, r.company].filter(Boolean).join(", ")}
            </span>
          </span>
        </span>
        {r.video && (
          <button
            type="button"
            onClick={(e) => onPlay(r, e.currentTarget)}
            aria-label={`Play video review from ${r.name} (${r.video.duration})`}
            className="relative z-30 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-fg text-on-fg transition-transform duration-300 hover:scale-110"
          >
            <Play size={14} className="translate-x-[1px] fill-current" aria-hidden />
          </button>
        )}
        {r.caseSlug && (
          <Link
            href={`/case-studies/${r.caseSlug}`}
            aria-label={`Read the ${r.company} case study`}
            className="relative z-30 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-fg text-on-fg transition-transform duration-300 hover:rotate-45"
          >
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden />
          </Link>
        )}
      </figcaption>
      {drag && <CursorHover label="Drag" />}
    </figure>
  );
}

/** The full video review, in a pop-up. */
function VideoDialog({ open, onClosed }: { open: Review | null; onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);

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

  return (
    <dialog
      ref={dialogRef}
      onClose={() => {
        document.body.style.overflow = "";
        onClosed();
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
  );
}

/** Every testimonial at once, with the homepage cards: the /reviews page. */
export function TestimonialsGrid() {
  const returnTo = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Review | null>(null);
  const play = (r: Review, from: HTMLElement) => {
    returnTo.current = from;
    setOpen(r);
  };
  return (
    <>
      <ul aria-label="Client reviews" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {REVIEWS.map((r, i) => {
          // shifted by one each row of four, so a column is not all one colour
          const tone = TONES[(i + Math.floor(i / TONES.length)) % TONES.length];
          return (
            <li key={`${r.photo ?? r.name}-${i}`} className="relative h-[480px]">
              {r.photo ? (
                <PhotoCard r={r as Review & { photo: string }} tone={tone} onPlay={play} drag={false} />
              ) : (
                <QuoteCard r={r} tone={tone} onPlay={play} drag={false} />
              )}
            </li>
          );
        })}
      </ul>
      <VideoDialog
        open={open}
        onClosed={() => {
          setOpen(null);
          returnTo.current?.focus();
        }}
      />
    </>
  );
}

/** `flat`: full width on white, no rounded card (owner, 13 Dec 2026: the AI Agents & Automation page). */
export default function Testimonials({ copy, flat }: { copy?: CopyOf<"testimonials">; flat?: boolean }) {
  const c = homeCopy("testimonials", copy);
  const railRef = useRef<HTMLUListElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Review | null>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const frame = useRef(0);
  const heading = useRef<number | null>(null); // where the current glide ends
  const dragged = useRef(false);
  const endDrag = useRef<(() => void) | null>(null);

  /** Width of one full set of cards: scrolling by it looks identical. */
  const loopWidth = () => {
    const cards = railRef.current?.children;
    const first = cards?.[0] as HTMLElement | undefined;
    const copy = cards?.[REVIEWS.length] as HTMLElement | undefined;
    return first && copy ? copy.offsetLeft - first.offsetLeft : 0;
  };
  /** Past the first set, jump back by one set (invisible). */
  const wrap = () => {
    const el = railRef.current;
    const loop = loopWidth();
    if (el && loop && heading.current === null && el.scrollLeft >= loop) el.scrollLeft -= loop;
  };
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
    el.style.scrollSnapType = "none"; // snapping would fight the eased steps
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
    stop();
    const w = cardStep();
    // step into the other copy first, so there is always room to move
    if (dir < 0 && el.scrollLeft < w) el.scrollLeft += loopWidth();
    if (dir > 0 && el.scrollLeft >= loopWidth()) el.scrollLeft -= loopWidth();
    const at = el.scrollLeft / w;
    glide((dir > 0 ? Math.floor(at + 0.05) + 1 : Math.ceil(at - 0.05) - 1) * w);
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
      }
      const loop = loopWidth();
      el.scrollLeft = loop ? (((left - moved) % loop) + loop) % loop : left - moved;
    };
    const up = () => {
      endDrag.current?.();
      if (dragged.current) setDragging(false);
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

  // the marquee: a slow, steady scroll
  const paused = hovered || focused || dragging || !inView || open !== null;
  useEffect(() => {
    const el = railRef.current;
    if (!el || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia(PHONE).matches) return;
    let raf = 0;
    let before: number | undefined;
    let x = el.scrollLeft; // kept here: the browser rounds scrollLeft
    const loop = loopWidth(); // measured once, not on every frame
    const tick = (now: number) => {
      const dt = Math.min(now - (before ?? now), 50) / 1000;
      before = now;
      if (heading.current !== null) {
        x = heading.current; // an arrow glide is running
      } else {
        if (Math.abs(el.scrollLeft - x) > 2) x = el.scrollLeft; // moved by the visitor
        x += SPEED * dt;
        if (loop && x >= loop) x -= loop;
        el.scrollLeft = Math.floor(x);
        // scrolling moves in whole pixels, which stutters at this speed:
        // the transform carries the fraction in between
        el.style.transform = `translate3d(${el.scrollLeft - x}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  // phones: no marquee; one whole review at a time, moving on by itself every few seconds
  // (owner, 15 Dec 2026). A touch, focus, the video or leaving the screen pauses it.
  // phones: always rest on a whole card, also after a resize or rotation (and never keep the
  // marquee's sub-pixel shift from a wider screen), so no review is left half off the row
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const phone = window.matchMedia(PHONE);
    const align = () => {
      if (!phone.matches || heading.current !== null) return;
      el.style.transform = "";
      const w = (el.querySelector<HTMLElement>("li")?.offsetWidth ?? 0) + GAP;
      if (w > GAP) el.scrollLeft = Math.round(el.scrollLeft / w) * w;
    };
    align();
    window.addEventListener("resize", align);
    phone.addEventListener("change", align);
    return () => {
      window.removeEventListener("resize", align);
      phone.removeEventListener("change", align);
    };
  }, []);

  const pageRef = useRef(page);
  pageRef.current = page;
  useEffect(() => {
    if (paused || !window.matchMedia(PHONE).matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => pageRef.current(1), AUTO_MS);
    return () => window.clearInterval(t);
  }, [paused]);


  return (
    <div className={flat ? "" : "bg-light-surface p-3 sm:p-4"}>
      <section className={`theme-light relative overflow-hidden py-8 sm:py-16 lg:py-24 ${flat ? "bg-card" : "rounded-section bg-canvas"}`} aria-labelledby="testimonials-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
                <SectionTitle id="testimonials-heading" className="max-w-[16ch] text-balance">
                  {c.title}
                </SectionTitle>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                {/* same pill as "All case studies" */}
                <Link
                  href="/reviews"
                  className="mr-2 hidden h-11 items-center gap-2 rounded-full border sm:inline-flex border-fg/10 bg-card px-4 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4]"
                >
                  All reviews
                  <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
                </Link>
                {[
                  { d: -1 as const, label: "Previous reviews", Icon: ArrowLeft },
                  { d: 1 as const, label: "Next reviews", Icon: ArrowRight },
                ].map(({ d, label, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    onClick={() => page(d)}
                    className="group grid h-11 w-11 place-items-center rounded-full border border-fg/10 bg-card text-ink transition-[background-color,color,transform] duration-200 hover:bg-fg hover:text-on-fg active:scale-95"
                  >
                    <Icon size={16} strokeWidth={1.9} aria-hidden className={`transition-transform duration-200 ${d < 0 ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`} />
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* outside the container: the row runs the full width of the screen */}
        <Reveal delay={80} className="relative px-4 sm:px-0">
          {/* phones: the arrows sit on the row's left and right edges, centred on the cards */}
          {[
            { d: -1 as const, label: "Previous reviews", Icon: ArrowLeft, pos: "left-2" },
            { d: 1 as const, label: "Next reviews", Icon: ArrowRight, pos: "right-2" },
          ].map(({ d, label, Icon, pos }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => page(d)}
              className={`absolute ${pos} top-[calc(50%-1.5px)] z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-fg/10 bg-card text-ink shadow-[0_4px_14px_-6px_rgba(11,15,25,0.3)] transition-[background-color,color] duration-200 hover:bg-fg hover:text-on-fg active:scale-95 sm:hidden`}
            >
              <Icon size={16} strokeWidth={1.9} aria-hidden />
            </button>
          ))}
          <ul
            ref={railRef}
            onScroll={wrap}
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
            className="mt-6 flex snap-x snap-mandatory select-none will-change-transform [--fade:0px] sm:snap-none [mask-image:linear-gradient(to_right,rgb(0_0_0/0.35),rgb(0_0_0/0.68)_calc(var(--fade)*0.3),rgb(0_0_0/0.9)_calc(var(--fade)*0.6),black_var(--fade),black_calc(100%_-_var(--fade)),rgb(0_0_0/0.9)_calc(100%_-_var(--fade)*0.6),rgb(0_0_0/0.68)_calc(100%_-_var(--fade)*0.3),rgb(0_0_0/0.35))] sm:[--fade:130px] overflow-x-auto pb-4 pt-1 [scrollbar-width:none] sm:mt-10 lg:mt-14 [&::-webkit-scrollbar]:hidden"
            style={{ gap: GAP }}
          >
            {[...REVIEWS, ...REVIEWS].map((r, i) => {
              const copy = i >= REVIEWS.length; // the second set only makes the loop seamless
              const tone = TONES[(i % REVIEWS.length) % TONES.length]; // both sets match
              return (
                <li
                  key={`${r.photo ?? r.name}-${i}`}
                  aria-hidden={copy || undefined}
                  inert={copy || undefined}
                  ref={copy ? (li) => li?.querySelectorAll<HTMLElement>("a, button").forEach((x) => (x.tabIndex = -1)) : undefined}
                  className="relative h-[420px] w-full shrink-0 snap-start sm:h-[480px] sm:w-[290px] lg:h-[540px] lg:w-[340px]"
                >
                  {r.photo ? (
                    <PhotoCard
                      tone={tone}
                      r={r as Review & { photo: string }}
                      onPlay={(v, from) => {
                        returnTo.current = from;
                        setOpen(v);
                      }}
                    />
                  ) : (
                    <QuoteCard
                      r={r}
                      tone={tone}
                      onPlay={(v, from) => {
                        returnTo.current = from;
                        setOpen(v);
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* phones: the way to every review sits under the row */}
        <div className="mt-4 flex justify-center px-4 sm:hidden">
          <Link
            href="/reviews"
            className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-card px-4 py-2 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
          >
            All reviews
            <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
          </Link>
        </div>
      </section>

      <VideoDialog
        open={open}
        onClosed={() => {
          setOpen(null);
          returnTo.current?.focus();
        }}
      />
    </div>
  );
}
