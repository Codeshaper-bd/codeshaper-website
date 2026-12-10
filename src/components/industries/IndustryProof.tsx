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
      <section aria-labelledby="proof-heading" className={`theme-light relative overflow-hidden py-14 lg:py-20 ${card ? "rounded-[32px] bg-canvas" : ""}`}>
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
              <Link href={`/case-studies/${story.slug}`} className={`group mt-10 grid overflow-hidden rounded-[22px] border border-[#0b0f19]/10 lg:grid-cols-[1.2fr_1fr] ${card ? "bg-light-surface" : "bg-white"}`}>
                <div className="relative min-h-[220px] lg:min-h-[340px]">
                  <Image src={story.image} alt={story.imageAlt ?? `${story.project} screen`} fill sizes="(min-width: 1024px) 620px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <p className="font-urbanist text-[12.5px] font-semibold text-ink-dim">{[story.industry, story.market].filter(Boolean).join(" · ")}</p>
                  <h3 className="mt-3 font-urbanist text-[26px] font-bold leading-tight tracking-tight text-ink">{story.project}</h3>
                  <p className="mt-3 font-urbanist text-[15px] leading-relaxed text-ink-dim">{story.headline}</p>
                  <span className="mt-7 inline-flex items-center gap-2 font-urbanist text-[14px] font-semibold text-ink">
                    Read the case study <ArrowRight size={15} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {quotes.map((q) => (
              <figure key={q.name} className="flex flex-col rounded-[22px] border border-[#0b0f19]/10 bg-white p-7">
                <blockquote className="flex-1 font-urbanist text-[15px] leading-relaxed text-ink">&ldquo;{q.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#0b0f19]/10 pt-4 font-urbanist">
                  <span aria-hidden className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-[#0b0f19]/10 bg-light-surface text-[13.5px] font-bold text-ink">
                    {"photo" in q && typeof q.photo === "string" ? <Image src={q.photo} alt="" fill sizes="44px" className="object-cover" /> : initials(q.name)}
                  </span>
                  <span>
                    <span className="block text-[14px] font-bold text-ink">{q.name}</span>
                    <span className="block text-[12.5px] text-ink-dim">{[q.role, q.company].filter(Boolean).join(", ")}</span>
                  </span>
                </figcaption>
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
