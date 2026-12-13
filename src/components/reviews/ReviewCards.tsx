"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play, X } from "lucide-react";
import Flag from "@/components/system/Flag";
import { isShort, youtubeId, type Review } from "@/data/reviews";

/** The review cards and video player shared by the homepage row and /reviews. */

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

function Tag({ r }: { r: Review }) {
  if (r.real) return null;
  return <span className="rounded-full bg-[#fdf2d8] dark:bg-[#fdf2d8]/12 px-2 py-0.5 font-urbanist text-[10px] font-semibold text-[#8a5a0b] dark:text-[#e3b66a]">Placeholder</span>;
}

function Company({ r, dark }: { r: Review; dark?: boolean }) {
  // nothing to name: an empty span keeps the placeholder tag on the right, with no empty pill
  if (!r.company && !r.market) return <span />;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-urbanist text-[11.5px] font-semibold backdrop-blur-md ${
        dark ? "border-white/25 bg-black/20 text-white" : "border-fg/[0.08] bg-card/70 text-ink"
      }`}
    >
      {r.company}
      {r.market && (
        <>
          {r.company && <span className={dark ? "text-white/50" : "text-ink-faint"}>·</span>}
          <Flag market={r.market} />
        </>
      )}
    </span>
  );
}

export function PhotoCard({ r, onPlay }: { r: Review & { photo: string }; onPlay: (r: Review, from: HTMLElement) => void }) {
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
        <Company r={r} dark />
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
          {r.video && (
            <span aria-hidden className="flex shrink-0 items-center gap-2">
              <span className="font-urbanist text-[11.5px] font-semibold tabular-nums text-white/80">{r.video.duration}</span>
              <span className="relative grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl transition-[transform,background-color,color] duration-300 group-hover/c:scale-110 group-hover/c:bg-card group-hover/c:text-ink">
                <span className="absolute inset-0 rounded-full bg-card/25 motion-safe:animate-ping [animation-duration:2.6s]" />
                <Play size={16} className="relative translate-x-[1.5px] fill-current" />
              </span>
            </span>
          )}
        </span>
      </span>
    </>
  );

  const cls =
    "group/c relative block h-full w-full overflow-hidden rounded-[24px] bg-[#0b0f19] text-left shadow-[0_1px_2px_rgba(11,15,25,0.06)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_30px_50px_-28px_rgba(11,15,25,0.55)]";
  return r.video ? (
    <button type="button" onClick={(e) => onPlay(r, e.currentTarget)} aria-label={`Play video review from ${r.name} (${r.video.duration})`} className={cls}>
      {inner}
    </button>
  ) : (
    <figure className={cls}>{inner}</figure>
  );
}

export function QuoteCard({ r }: { r: Review }) {
  return (
    <figure className="group/c relative flex h-full flex-col overflow-hidden rounded-[24px] border border-fg/[0.06] bg-[#f7f5f2] dark:bg-surface p-6 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_30px_50px_-30px_rgba(11,15,25,0.4)]">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 dark:opacity-30"
        style={{ background: "radial-gradient(90% 70% at 100% 100%, rgba(255,162,108,0.45) 0%, rgba(255,201,112,0.2) 40%, rgba(255,255,255,0) 75%)" }}
      />
      <span className="relative flex items-start justify-between gap-2">
        <Company r={r} />
        <Tag r={r} />
      </span>
      <svg viewBox="0 0 32 24" className="relative mt-8 h-6 w-8 text-[#f08a3e]" aria-hidden>
        <path fill="currentColor" d="M0 24V14.4C0 6.6 4.1 1.8 12.3 0l1.5 3.2C9.6 4.6 7.6 7.2 7.3 11H13v13H0zm18.6 0V14.4C18.6 6.6 22.7 1.8 30.9 0l1.1 3.2c-4.2 1.4-6.2 4-6.5 7.8h5.9v13H18.6z" />
      </svg>
      <blockquote className="relative mt-4 flex-1 font-urbanist text-[19px] font-medium leading-snug tracking-[-0.01em] text-ink">{r.quote}</blockquote>
      <figcaption className="relative mt-6 flex items-center justify-between gap-3 border-t border-fg/[0.08] pt-4">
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
        {r.caseSlug && (
          <Link
            href={`/case-studies/${r.caseSlug}`}
            aria-label={`Read the ${r.company} case study`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fg text-on-fg transition-transform duration-300 hover:rotate-45"
          >
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden />
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

/** `play` opens a video review in the player; render `player` once beside the cards. */
export function useVideoReview() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Review | null>(null);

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

  const play = (r: Review, from: HTMLElement) => {
    returnTo.current = from;
    setOpen(r);
  };

  const player = (
    <>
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
    </>
  );

  return { play, player };
}

/** /reviews: the reviews with a face or a case study, as the tall homepage cards. */
export function FeaturedReviews({ reviews }: { reviews: Review[] }) {
  const { play, player } = useVideoReview();
  return (
    <>
      <ul aria-label="Featured reviews" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.name} className="relative h-[460px] lg:h-[480px]">
            {r.photo ? <PhotoCard r={r as Review & { photo: string }} onPlay={play} /> : <QuoteCard r={r} />}
          </li>
        ))}
      </ul>
      {player}
    </>
  );
}
