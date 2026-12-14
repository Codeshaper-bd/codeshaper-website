import Image from "next/image";

/**
 * About › Life at CodeShaper gallery (owner, 14 Dec 2026), right under the
 * hero, after a reference the owner shared: two rows of photos drifting
 * slowly in opposite directions, tiles running edge to edge. Rows are real
 * studio photos (media/studio/, the same set the homepage Life at
 * CodeShaper gallery uses; the photos the neighbouring Who We Are / Our
 * Story / Mission & Vision sections already show are left out). Sliding
 * uses the shared `.marquee-track` (globals.css, as in ReviewMarquee):
 * hover holds a row still, reduced motion stops it.
 */
type Photo = { file: string; alt: string };

const ROWS: Photo[][] = [
  [
    { file: "studio-gathering", alt: "CodeShaper teammates gathered indoors" },
    { file: "sajek-tour", alt: "The team with their jeep on the Sajek tour" },
    { file: "desk", alt: "A developer at his desk" },
    { file: "beach-sign", alt: "Holding the I love CodeShaper sign on the beach" },
    { file: "airport", alt: "The team at the airport before the annual tour" },
    { file: "studio-birthday", alt: "A birthday celebration around a cake at the studio" },
  ],
  [
    { file: "beach-tour", alt: "The team on the beach during the annual tour" },
    { file: "new-year", alt: "New Year at the CodeShaper studio" },
    { file: "studio-lunch", alt: "Teammates sharing lunch at the studio" },
    { file: "tour-route", alt: "The team on the annual tour at Cox's Bazar" },
    { file: "desk-portrait", alt: "A designer at her workstation" },
  ],
];

/** These files carry a white print frame baked in; zoom a touch to crop it out (as in LifeGallery). */
const FRAMED = new Set(["studio-lunch", "beach-sign", "studio-birthday"]);

const FADE = "linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)";

function Tile({ photo, hidden }: { photo: Photo; hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden || undefined}
      className="relative aspect-[4/3] w-[300px] shrink-0 overflow-hidden rounded-2xl border border-hairline-light bg-light-surface sm:w-[360px]"
    >
      <Image
        src={`/media/studio/${photo.file}.webp`}
        alt={hidden ? "" : photo.alt}
        fill
        sizes="(min-width: 640px) 360px, 300px"
        className={`object-cover ${FRAMED.has(photo.file) ? "scale-[1.09]" : ""}`}
      />
    </div>
  );
}

export default function AboutGallery() {
  return (
    <section
      className="theme-light flex min-h-[80vh] flex-col justify-center overflow-hidden bg-light-surface py-20 lg:py-28"
      aria-label="Life at CodeShaper"
    >
      <div className="flex flex-col gap-3 sm:gap-4" style={{ maskImage: FADE, WebkitMaskImage: FADE }}>
        {ROWS.map((row, i) => (
          <div key={i} className="flex">
            <div
              className={`marquee-track flex w-max gap-3 pr-3 sm:gap-4 sm:pr-4 ${i ? "marquee-reverse" : ""}`}
              style={{ animationDuration: `${row.length * 12}s` }}
            >
              {[...row, ...row].map((photo, j) => (
                <Tile key={j} photo={photo} hidden={j >= row.length} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
