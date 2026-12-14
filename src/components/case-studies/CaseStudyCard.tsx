import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/lib/caseStudies";
import { caseStudyWash } from "@/lib/caseStudyWash";
import { cardProof } from "@/lib/caseStudyProof";
import CaseStudyVideo from "./CaseStudyVideo";
import ExpandIcon from "@/components/system/ExpandIcon";

/** The client's own words behind a case study (a real review: name, role, photo). */
export type Reviewer = { name: string; role: string; photo?: string };

/** A picsum.photos picture is a stock stand-in, never the real project: it is replaced by a drawn tile. */
const isStock = (src: string) => src.startsWith("https://picsum.photos/");

/** Built and owned by Codeshaper, not a client project (said plainly on the card). */
const OWN_PRODUCTS = new Set(["acculance"]);

/** The product's own mark (public/media/products/marks), shown on its drawn tile. */
const MARKS: Record<string, string> = {
  acculance: "/media/products/marks/acculance.svg",
};

/**
 * The card's picture, like the homepage case study cards: a soft gradient wash
 * in the project's colours with the real film (or cover) in a browser frame.
 * A project with only a stock stand-in image gets a drawn tile (its mark and
 * name), never random stock photography.
 */
function Media({ story }: { story: CaseStudy }) {
  const stock = isStock(story.image);
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0 dark:opacity-30 motion-safe:transition-transform motion-safe:duration-[1200ms] motion-safe:ease-out-expo motion-safe:group-hover:scale-[1.05]"
        style={{ background: caseStudyWash(story.slug) }}
      />
      {story.video || !stock ? (
        // the film (or cover) fills the whole picture area; only the pause button takes clicks, the rest opens the case study
        <div className="pointer-events-none absolute inset-[1%] z-[2] overflow-hidden rounded-[16px] [&_button]:pointer-events-auto [&_img]:object-cover [&_img]:object-top [&_video]:object-cover">
          {story.video ? (
            <CaseStudyVideo
              src={story.video}
              poster={story.poster ?? story.image}
              project={story.project}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={story.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full"
            />
          )}
        </div>
      ) : (
        <div
          aria-hidden
          className="relative flex h-full w-full flex-col items-start justify-end gap-4 p-6"
        >
          {MARKS[story.slug] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={MARKS[story.slug]}
              alt=""
              width={52}
              height={52}
              className="h-[52px] w-[52px]"
            />
          )}
          <span className="font-display text-[clamp(34px,5vw,52px)] font-bold leading-none tracking-[-0.04em] text-ink">
            {story.project}
          </span>
        </div>
      )}
    </>
  );
}

/**
 * Case study card (grid, related lists). Reads in this order: the work, its
 * name and promise, the proof (real figures only, as the CMS holds them), who
 * said it (a real client with a photo, when there is one), and the way in.
 */
export default function CaseStudyCard({
  story,
  reviewer,
  featured = false,
  onQuickView,
}: {
  story: CaseStudy;
  reviewer?: Reviewer;
  /** the lead card: one wide row, picture left, words right (from lg) */
  featured?: boolean;
  /** opens the quick view (a pop-up with the whole story) */
  onQuickView?: () => void;
}) {
  const proof = cardProof(story, featured ? 3 : 2);
  const services = story.services.slice(0, 3).join(" · ");

  return (
    <article
      className={`group relative flex h-full flex-col rounded-[28px] border border-hairline-light bg-light-raised p-3 transition-[border-color,box-shadow] duration-300 hover:border-fg/[0.16] hover:shadow-[0_28px_60px_-28px_rgba(11,15,25,0.28)] focus-within:border-fg/[0.16] ${featured ? "lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-4" : ""}`}
    >
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-[20px] bg-light-surface ${featured ? "lg:aspect-auto lg:min-h-[440px]" : ""}`}
      >
        <Media story={story} />
        {onQuickView && (
          <button
            type="button"
            onClick={onQuickView}
            aria-haspopup="dialog"
            aria-label={`Quick view: ${story.project}`}
            title="Quick view"
            className="absolute right-3 top-3 z-[3] grid h-9 w-9 place-items-center rounded-[10px] bg-card/85 text-fg shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(11,15,25,0.08),0_0_0_1px_rgba(11,15,25,0.06)] backdrop-blur-sm transition-colors duration-200 hover:bg-fg hover:text-on-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b4fd6] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)]"
          >
            <ExpandIcon size={15} />
          </button>
        )}
      </div>

      <div
        className={`flex flex-1 flex-col px-3 pb-3 pt-6 sm:px-4 ${featured ? "lg:justify-center lg:px-8 lg:py-6" : ""}`}
      >
        <p className="font-urbanist text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
          <span className="text-ink">{story.project}</span>
          {OWN_PRODUCTS.has(story.slug) ? " · Our product" : ""} · {story.industry}
          {story.market && story.market !== "Global"
            ? ` · ${story.market}`
            : ""}
        </p>
        <h3
          className={`mt-2.5 font-urbanist font-bold tracking-[-0.02em] text-ink line-clamp-4 ${featured ? "text-[22px] leading-[1.2] sm:text-[24px] lg:text-[32px] lg:leading-[1.15]" : "text-[21px] leading-[1.22] line-clamp-3 sm:text-[22px]"}`}
        >
          <Link
            href={`/case-studies/${story.slug}`}
            className="after:absolute after:inset-0 after:z-[1] after:rounded-[28px] after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-aurora-violet"
          >
            {story.headline}
          </Link>
        </h3>

        {proof.length > 0 && (
          <dl
            className={`mt-5 grid gap-x-5 border-t border-hairline-light pt-4 ${featured ? "grid-cols-2 lg:mt-7 lg:grid-cols-3 lg:pt-5" : "grid-cols-2"}`}
          >
            {proof.map((s) => (
              <div key={s.label} className="min-w-0" data-placeholder={s.placeholder || undefined}>
                <dd className={`truncate font-urbanist text-[16px] font-bold tracking-[-0.01em] ${s.placeholder ? "text-ink-faint" : "text-ink"}`}>
                  {s.value}
                </dd>
                <dt className="mt-0.5 line-clamp-2 font-urbanist text-[13px] leading-snug text-ink-dim">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
        {services && (
          <p
            className={`font-urbanist text-[13.5px] leading-snug text-ink-dim ${proof.length ? "mt-4" : "mt-5"}`}
          >
            {services}
          </p>
        )}

        <div
          className={`flex min-h-9 items-center justify-between gap-4 pt-6 box-content ${featured ? "lg:pt-9" : "mt-auto"}`}
        >
          {reviewer ? (
            <span className="flex min-w-0 items-center gap-2.5">
              {reviewer.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={reviewer.photo}
                  alt=""
                  width={36}
                  height={36}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-light-raised"
                />
              )}
              <span className="min-w-0 leading-tight">
                <span className="block truncate font-urbanist text-[13.5px] font-semibold text-ink">
                  {reviewer.name}
                </span>
                <span className="block truncate font-urbanist text-[12.5px] text-ink-dim">
                  {reviewer.role}
                </span>
              </span>
            </span>
          ) : (
            <span />
          )}
          <span className="inline-flex shrink-0 items-center gap-1.5 font-urbanist text-[14px] font-semibold text-ink transition-colors duration-300 group-hover:text-aurora-violet">
            View case study
            <ArrowUpRight
              size={16}
              strokeWidth={1.9}
              aria-hidden
              className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
