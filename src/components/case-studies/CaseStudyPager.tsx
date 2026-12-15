import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/lib/caseStudies";

function Side({ story, dir }: { story: CaseStudy; dir: "prev" | "next" }) {
  const next = dir === "next";
  const thumb = story.poster ?? (story.image.startsWith("https://picsum.photos/") ? null : story.image);
  return (
    <Link
      href={`/case-studies/${story.slug}`}
      rel={dir}
      className={`group flex min-w-0 flex-1 items-center gap-4 rounded-[20px] border border-hairline-light bg-light-raised p-3 transition-[border-color,box-shadow] duration-300 hover:border-fg/[0.16] hover:shadow-[0_12px_32px_-18px_rgba(16,15,26,0.25)] ${
        next ? "flex-row-reverse text-right" : ""
      }`}
    >
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" loading="lazy" className="hidden h-16 w-24 shrink-0 rounded-xl object-cover object-top sm:block" />
      )}
      <span className={`min-w-0 flex-1 ${thumb ? "" : "px-2"}`}>
        <span className={`flex items-center gap-1.5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint ${next ? "justify-end" : ""}`}>
          {!next && <ArrowLeft size={13} strokeWidth={2} className="transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />}
          {next ? "Next case study" : "Previous case study"}
          {next && <ArrowRight size={13} strokeWidth={2} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />}
        </span>
        <span className="mt-1 block font-urbanist text-[16px] font-bold leading-tight text-ink">{story.project}</span>
        <span className="mt-0.5 block truncate font-urbanist text-[12.5px] text-ink-dim">{story.industry}</span>
      </span>
    </Link>
  );
}

/** Previous / next case study, in the owner's order (wrapping round). */
export default function CaseStudyPager({ prev, next }: { prev?: CaseStudy; next?: CaseStudy }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="More case studies" className="flex flex-col gap-3 sm:flex-row">
      {prev && <Side story={prev} dir="prev" />}
      {next && <Side story={next} dir="next" />}
    </nav>
  );
}
