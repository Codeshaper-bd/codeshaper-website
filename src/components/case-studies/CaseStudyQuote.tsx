import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * S9, the client's own words: their review word for word, large, beside
 * their photo, with who they are and where the review can be checked.
 */
export default function CaseStudyQuote({
  quote,
  name,
  role,
  company,
  market,
  photo,
  source,
  wash,
  accentText,
}: {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  market?: string;
  photo?: string;
  source?: { label: string; href: string };
  wash: string;
  accentText: string;
}) {
  const devNoSource = process.env.NODE_ENV === "development" && !source;
  return (
    <figure className="relative isolate overflow-hidden rounded-[28px] border border-hairline-light bg-light-raised">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-60 dark:opacity-20" style={{ background: wash }} />
      <div className={`grid items-stretch ${photo ? "sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]" : ""}`}>
        {photo && (
          <div className="relative p-3 pb-0 sm:p-3 sm:pr-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt={name}
              loading="lazy"
              className="aspect-[4/3] h-full w-full rounded-[20px] object-cover object-top sm:aspect-auto sm:min-h-[300px]"
            />
          </div>
        )}
        <div className="flex flex-col justify-between gap-8 p-7 sm:p-10">
          <div>
            <span aria-hidden className="block font-urbanist text-[64px] font-bold leading-[0.6]" style={{ color: accentText }}>
              &ldquo;
            </span>
            <blockquote className="mt-4 font-urbanist text-[21px] font-medium leading-[1.45] tracking-[-0.01em] text-ink sm:text-[24px]">
              {quote}
            </blockquote>
          </div>
          <figcaption className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-urbanist text-[15px] font-bold text-ink">{name}</p>
              <p className="font-urbanist text-[13px] text-ink-dim">
                {[role, company && !role?.includes(company) ? company : null].filter(Boolean).join(", ")}
                {market ? <span className="text-ink-faint"> · {market}</span> : null}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-urbanist text-[13px] font-semibold">
              {source && (
                <a href={source.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-dim transition-colors hover:text-ink">
                  Review on {source.label}
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
                </a>
              )}
              {devNoSource && (
                <span data-placeholder className="rounded-md border border-dashed border-hairline-light px-2 py-1 text-[11px] font-normal text-ink-faint">
                  [Dev only] Add where this review was posted
                </span>
              )}
              <Link href="/reviews" className="group inline-flex items-center gap-1 text-ink-dim transition-colors hover:text-ink">
                All client reviews
                <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
