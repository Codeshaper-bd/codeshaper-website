"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import MorphViewer, { type MorphItem, type MorphViewerHandle } from "@/components/system/MorphViewer";
// the previous photo wall's background (warm card, cycling colour light, tour-map
// backdrop, grain), reused as is so the section keeps its look (owner, 9 Dec 2026)
import pc from "./PhotoCloud.module.css";

/** Colour light that fades in and out behind the photos (same as PhotoCloud). */
const PALETTES = [
  ["#f6c27a", "#a9cdfb"], ["#8b7dff", "#e6d6ff"], ["#ff9fb4", "#ffd08a"],
  ["#5b9cf0", "#c7defc"], ["#ffa47a", "#d9b8ff"],
];

/**
 * Homepage › Life at CodeShaper: a scroll-driven 3D photo gallery
 * (owner's reference: Downloads/animated-gallery.html, adapted).
 *
 *  · A 300vh scroll zone pins a full-screen stage (position: sticky).
 *  · 3 columns × 4 photos, taller than the screen. The grid starts leaning
 *    back TILT degrees and settles flat (eased) over the first half of the
 *    zone, while the columns scroll through their photos so new ones come
 *    in (the middle column on its own curve, for depth).
 *  · No photo ends cut (owner, 9 Dec 2026): each column starts with its top
 *    edge aligned and ends with its bottom edge aligned to the stage's
 *    padded box, so the first and last rows always rest whole. Travel is
 *    measured from layout on resize, never per frame. No edge fade.
 *  · The heading blurs in, line by line, when it comes into view.
 *  · A click on a photo opens it in MorphViewer (the photo morphs out of its
 *    tile; arrows/swipe step through all of them in reading order).
 *
 * One passive scroll listener + requestAnimationFrame that writes
 * transforms only (no GSAP download, no layout reads per frame).
 * Reduced motion: flat grid, columns at rest.
 */

/** title: what the photo shows, in a few words (from its alt), for the open-photo view */
type Photo = { file: string; alt: string; title: string };
// 12 tiles, 4 per column (owner, 9 Dec 2026): the Sajek tour photo took tile 12,
// which repeated tile 1. studio-lunch still appears twice (tiles 2 and 9) until
// another photo replaces one of them.
const COLUMNS: Photo[][] = [
  [
    { file: "team-hoodies", alt: "The team in matching CodeShaper hoodies", title: "Matching hoodies" },
    { file: "studio-lunch", alt: "Teammates sharing lunch at the studio", title: "Lunch at the studio" },
    { file: "airport", alt: "The team at the airport before the annual tour", title: "Off on the annual tour" },
    { file: "wall-duo", alt: "Two teammates beside the CodeShaper mural", title: "By the mural" },
  ],
  [
    { file: "beach-tour", alt: "The team on the beach during the annual tour", title: "Annual tour, on the beach" },
    { file: "new-year", alt: "New Year at the CodeShaper studio", title: "New Year at the studio" },
    { file: "studio-birthday", alt: "A birthday celebration around a cake at the studio", title: "A birthday at the studio" },
    { file: "desk", alt: "A developer at his desk", title: "At the desk" },
  ],
  [
    { file: "studio-gathering", alt: "CodeShaper teammates gathered indoors", title: "Together at the studio" },
    { file: "beach-sign", alt: "Holding the I love CodeShaper sign on the beach", title: "I love CodeShaper" },
    { file: "studio-lunch", alt: "Lunch together at the studio", title: "Lunch at the studio" },
    { file: "sajek-tour", alt: "The team with their jeep on the Sajek tour", title: "Sajek tour" },
  ],
];
const ROWS = Math.max(...COLUMNS.map((c) => c.length));
/**
 * These three files carry a white print frame baked in (made for the old
 * collage wall, which still uses them): zoom them a touch so the frame falls
 * outside the crop and every tile is photo edge to edge.
 */
const FRAMED = new Set(["studio-lunch", "beach-sign", "studio-birthday"]);
const FRAME_ZOOM = 1.09;

/** The open-photo view steps through the tiles in reading order: row by row, left to right. */
const ORDER = Array.from({ length: ROWS }, (_, r) => COLUMNS.map((_, c) => [c, r] as const))
  .flat()
  .filter(([c, r]) => COLUMNS[c][r]);
const ORDER_INDEX = new Map(ORDER.map(([c, r], k) => [`${c}-${r}`, k]));
const VIEWER_ITEMS: MorphItem[] = ORDER.map(([c, r]) => {
  const p = COLUMNS[c][r];
  return {
    src: `/media/studio/${p.file}.webp`,
    alt: p.alt,
    title: p.title,
    caption: "Life at CodeShaper",
    zoom: FRAMED.has(p.file) ? FRAME_ZOOM : 1,
  };
});

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Start pose: leaning back TILT degrees. */
const TILT = 32;

export default function LifeGallery({ heading }: { heading: ReactNode[] }) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<MorphViewerHandle>(null);
  const tileRefs = useRef<(HTMLElement | null)[]>([]);

  // heading blur-in: visible in the server HTML; hidden on mount only if it is
  // still below the fold, then revealed when it scrolls in (never stuck hidden)
  useEffect(() => {
    const head = headRef.current;
    if (!head) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (head.getBoundingClientRect().top < innerHeight * 0.9) return;
    head.dataset.state = "hidden";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        head.dataset.state = "shown";
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(head);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const zone = zoneRef.current;
    const gallery = galleryRef.current;
    if (!zone || !gallery) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let near = false;
    let last = -1;
    // how far each column travels: its height past the gallery box (layout, not per frame).
    // A column shorter than the box gets a negative value and drifts down instead, so every
    // column starts top-aligned and ends bottom-aligned, whatever its photo count.
    let travel = [0, 0, 0];
    const measure = () => {
      travel = colRefs.current.map((col) => (col ? col.offsetHeight - gallery.clientHeight : 0));
    };

    const apply = (p: number) => {
      // a gentle lean (not the reference's 75deg table top), eased so it settles softly
      const t = easeOut(clamp(p / 0.5));
      const tilt = TILT * (1 - t);
      gallery.style.transform = `rotateX(${tilt.toFixed(2)}deg)`;
      // the tour map is stronger while the photos lean back, then settles (PhotoCloud's --loose)
      stageRef.current?.style.setProperty("--loose", (1 - t).toFixed(3));
      // top-aligned at the start, bottom-aligned at the end; the middle column
      // lags then catches up, so the columns pass each other mid-scroll
      colRefs.current.forEach((col, i) => {
        const k = i === 1 ? smooth(p) : p;
        if (col) col.style.transform = `translate3d(0, ${(-travel[i] * k).toFixed(1)}px, 0)`;
      });
    };
    const update = () => {
      frame = 0;
      if (!motion.matches) {
        if (last !== 0) apply((last = 0));
        gallery.style.transform = "none";
        return;
      }
      const rect = zone.getBoundingClientRect();
      const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      apply(p);
    };
    const schedule = () => {
      if (near && !frame) frame = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near) schedule();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(zone);
    const onChange = () => {
      measure();
      last = -1;
      update();
    };
    const ro = new ResizeObserver(onChange);
    ro.observe(gallery);
    colRefs.current.forEach((col) => col && ro.observe(col));
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", onChange);
    measure();
    update();
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", onChange);
    };
  }, []);

  return (
    <section
      className="night-surface theme-light relative isolate overflow-clip rounded-section"
      style={{ background: "linear-gradient(180deg, #fff 0%, #fdfcfb 45%, #f5f3f1 100%)" }}
      aria-labelledby="impact-heading"
    >
      <div ref={headRef} className="group/head relative z-20 px-6 pt-16 text-center lg:pt-24">
        {heading.map((line, i) => (
          <div
            key={i}
            className="transition-[opacity,filter] duration-700 ease-out group-data-[state=hidden]/head:opacity-0 group-data-[state=hidden]/head:blur-[10px] group-data-[state=hidden]/head:duration-0"
            style={{ transitionDelay: `${i * 200}ms` }}
          >
            {line}
          </div>
        ))}
      </div>

      {/* the scroll zone that drives the whole move */}
      <div ref={zoneRef} className="relative h-[300vh]">
        {/* same content edges as every other section (they use max-w-7xl + px-6 lg:px-10; this one sits in a p-3 sm:p-4 wrapper, hence the smaller padding); pt clears the floating navbar, pb the mobile tab bar: the columns rest whole inside them */}
        <div
          className="sticky left-0 top-0 h-svh min-h-120 w-full overflow-hidden px-1 pb-24 pt-20 sm:px-2 lg:px-6 lg:pb-10 lg:pt-28"
          ref={stageRef}
          style={{ perspective: "1400px", perspectiveOrigin: "50% 0%", isolation: "isolate", "--loose": 1 } as CSSProperties}
        >
          <div className={pc.light} aria-hidden="true">
            {PALETTES.map(([core, outer], i) => (
              <div
                key={core}
                style={{
                  backgroundImage: `radial-gradient(ellipse 70% 85% at 50% 100%, ${core}, ${outer}99 52%, transparent 86%)`,
                  animationDelay: `${i * 6 - 3}s`,
                }}
              />
            ))}
          </div>
          <div className={pc.backdrop} aria-hidden="true" />
          <div className={pc.grain} aria-hidden="true" />
          <div
            ref={galleryRef}
            role="group"
            aria-label="Life at CodeShaper"
            className="relative mx-auto grid size-full max-w-[1200px] origin-top grid-cols-3 items-start gap-2 will-change-transform sm:gap-3 lg:gap-4"
            style={{ transform: `rotateX(${TILT}deg)` }}
          >
            {COLUMNS.map((photos, i) => (
              <div
                key={i}
                ref={(el) => {
                  colRefs.current[i] = el;
                }}
                className="flex w-full flex-col gap-2 will-change-transform sm:gap-3 lg:gap-4"
              >
                {photos.map((photo, j) => {
                  const k = ORDER_INDEX.get(`${i}-${j}`)!;
                  return (
                    <button
                      key={j}
                      type="button"
                      ref={(el) => {
                        tileRefs.current[k] = el;
                      }}
                      onClick={() => viewerRef.current?.open(k)}
                      aria-label={`Open photo: ${photo.title}`}
                      className="relative block aspect-[3/5] w-full cursor-zoom-in overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-aurora-violet/60 sm:aspect-[4/5] sm:rounded-xl lg:aspect-video"
                    >
                      <Image
                        src={`/media/studio/${photo.file}.webp`}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1280px) 440px, 34vw"
                        className={`object-cover ${FRAMED.has(photo.file) ? "scale-[1.09]" : ""}`}
                      />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <MorphViewer ref={viewerRef} items={VIEWER_ITEMS} slot={(k) => tileRefs.current[k] ?? null} />
    </section>
  );
}
