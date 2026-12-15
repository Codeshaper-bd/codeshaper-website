import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import { getCaseStudyBySlug } from "@/lib/caseStudies";
import reviews from "@/content/reviews.json";
import type { Review } from "@/data/reviews";

/**
 * /industries proof: one case study with a real screenshot, and real client
 * reviews (CMS › Reviews). Case studies that only have stand-in pictures are
 * left to /case-studies.
 */
const NAMES = ["Sydney Liu", "Whitney Thompson", "Lavi Hendin"];
// shown until a client's own photo is added in CMS › Reviews: never a stand-in face
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/**
 * An industry can pick its own case study and reviews (CMS › Industries ›
 * Links); otherwise the shared ones show. Only real reviews are used.
 */
export default function IndustryProof({ card = true, caseSlug, picked, title }: { card?: boolean; caseSlug?: string; picked?: Review[]; title?: string }) {
  const story = (caseSlug && getCaseStudyBySlug(caseSlug)) || getCaseStudyBySlug("essentialist");
  const own = (picked ?? []).filter((r) => r.real).slice(0, 3);
  const quotes: Review[] = own.length ? own : NAMES.flatMap((n) => (reviews as Review[]).find((r) => r.real && r.name === n) ?? []);

  return (
    <div className={`bg-light-surface ${card ? "p-3 sm:p-4" : ""}`}>
      <section aria-labelledby="proof-heading" className={`theme-light relative overflow-hidden py-14 lg:py-20 ${card ? "rounded-section bg-canvas" : ""}`}>
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionEyebrow>Real work</SectionEyebrow>
                <SectionTitle id="proof-heading" className="max-w-lg text-balance">
                  {title || "Proof from clients, not promises from us."}
                </SectionTitle>
              </div>
              <Link href="/case-studies" className="inline-flex items-center gap-1.5 font-urbanist text-[14px] font-semibold text-ink">
                All case studies <ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </Reveal>

          {story && (
            <Reveal>
              <Link href={`/case-studies/${story.slug}`} className={`group mt-10 grid gap-2 overflow-hidden rounded-[16px] border border-fg/10 p-2 lg:grid-cols-[1.2fr_1fr] ${card ? "bg-light-surface" : "bg-card"}`}>
                {/* the real screen, inset with rounded corners */}
                <div className="relative min-h-[220px] overflow-hidden rounded-[12px] lg:min-h-[340px]">
                  <Image src={story.image} alt={story.imageAlt ?? `${story.project} screen`} fill sizes="(min-width: 1024px) 620px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <p className="font-urbanist text-[12.5px] font-semibold uppercase tracking-[0.12em] text-ink-dim">{[story.industry, story.market].filter(Boolean).join(" · ")}</p>
                  <h3 className="mt-3 font-urbanist text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[34px]">{story.project}</h3>
                  <p className="mt-3 max-w-[44ch] font-urbanist text-[16px] leading-relaxed text-ink-dim">{story.headline}</p>
                  <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-fg px-6 py-3 font-urbanist text-[14px] font-semibold text-on-fg">
                    Read the case study <ArrowRight size={15} aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {quotes.map((q) => (
              <figure key={q.name} className="flex h-full flex-col rounded-[16px] border border-fg/10 bg-card p-7">
                {/* who said it, first */}
                <figcaption className="flex items-center gap-3 font-urbanist">
                  <span aria-hidden className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-fg/10 bg-light-surface text-[14px] font-bold text-ink">
                    {"photo" in q && typeof q.photo === "string" ? <Image src={q.photo} alt="" fill sizes="48px" className="object-cover" /> : initials(q.name)}
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold text-ink">{q.name}</span>
                    <span className="block text-[13px] text-ink-dim">{[q.role, q.company].filter(Boolean).join(", ")}</span>
                  </span>
                </figcaption>
                <blockquote className="mt-5 flex-1 border-t border-fg/10 pt-5 font-urbanist text-[17px] leading-relaxed text-ink">&ldquo;{q.quote}&rdquo;</blockquote>
              </figure>
            ))}
          </div>
          <Link href="/reviews" className="mt-6 inline-flex items-center gap-1.5 font-urbanist text-[14px] font-semibold text-ink">
            Read all reviews <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
