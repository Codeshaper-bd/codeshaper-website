import Image from "next/image";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";
import { REAL_REVIEWS, type Review } from "@/data/reviews";

/**
 * Client reviews as two slow marquee rows of plain text cards: the top row
 * drifts left, the bottom row right; the edges fade out. Hovering a row holds
 * it still; reduced motion stops it (globals.css `.marquee-track`).
 * Only real reviews (data/reviews.ts), quoted word for word. A review photo
 * shows only when the client gave one (no video frames as faces).
 */
const people = REAL_REVIEWS.map((r) => ({ ...r, photo: r.photo?.startsWith("/") ? r.photo : undefined }));
const half = Math.ceil(people.length / 2);
const ROWS = [people.slice(0, half), people.slice(half)];

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const FADE = "linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%)";

function Card({ r, hidden }: { r: Review; hidden?: boolean }) {
  return (
    <figure
      aria-hidden={hidden || undefined}
      className="flex w-[340px] shrink-0 flex-col justify-between gap-7 rounded-2xl border border-hairline-light bg-canvas p-6 sm:w-[400px]"
    >
      <blockquote className="font-urbanist text-[15px] leading-relaxed text-ink-dim">{r.quote}</blockquote>
      <figcaption className="flex items-center gap-3">
        {r.photo ? (
          <Image src={r.photo} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft font-urbanist text-sm font-semibold text-brand">
            {initials(r.name)}
          </span>
        )}
        <span>
          <span className="block font-urbanist text-[17px] font-semibold text-ink">{r.name}</span>
          <span className="block font-urbanist text-[13px] text-ink-faint">
            {r.role}
            {r.company ? ` @ ${r.company}` : ""}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function ReviewMarquee({
  eyebrow = "Client reviews",
  title = "Hear it from the people we build with.",
  className = "",
}: {
  eyebrow?: string;
  title?: string;
  /** extra classes for the section, for pages that need a different height (defaults leave every other page unchanged) */
  className?: string;
}) {
  return (
    <section className={`overflow-hidden bg-light-surface py-14 lg:py-20 ${className}`} aria-labelledby="reviews-heading">
      <Reveal className="mx-auto max-w-[1200px] px-9 sm:px-10">
        <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">{eyebrow}</p>
        <SectionTitle as="h2" id="reviews-heading" className="max-w-xl">
          {title}
        </SectionTitle>
      </Reveal>

      <div className="mt-10 flex flex-col gap-4 lg:mt-12" style={{ maskImage: FADE, WebkitMaskImage: FADE }}>
        {ROWS.map((row, i) => (
          <div key={i} className="flex">
            <div
              className={`marquee-track flex w-max gap-4 pr-4 ${i ? "marquee-reverse" : ""}`}
              style={{ animationDuration: `${row.length * 14}s` }}
            >
              {[...row, ...row].map((r, j) => (
                <Card key={j} r={r} hidden={j >= row.length} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
