"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { SERVICE_GROUPS } from "@/data/services";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import JsonLd from "@/components/system/JsonLd";

/** "A, B, C, D, and E" — the five group names, in locked order. */
function listGroups(): string {
  const names = SERVICE_GROUPS.map((g) => g.name);
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * FAQ — round 2. Feedback: the plain divide-y list read as basic next to
 * references (Vivasoft, Musemind, Ontik, Qtec) that all pair the FAQ list
 * with a supporting left column (stat cards, a CTA card, or a photo) and
 * present each row as a numbered item with a proper circular toggle
 * rather than a bare chevron.
 *
 * Two-column split: left is eyebrow/heading/intro + two real stats (5
 * service groups, 6 global hubs — both structural counts already
 * established elsewhere: SERVICE_GROUPS.length in data/services.ts,
 * LOCATIONS.length in Locations.tsx) + a dark "still have questions"
 * card reusing the same /contact route as the Navbar's own "Book a
 * Call". Right is the accordion itself, now one bordered card with
 * numbered rows and a circular chevron button, instead of a bare list.
 *
 * SEO: answers stay in the DOM (not conditionally rendered) regardless
 * of open/closed state — the existing .faq-panel grid-rows trick only
 * hides them visually — and the same Q/A pairs are duplicated into a
 * FAQPage JSON-LD block so search engines can pick them up as rich
 * results. Added two more grounded questions (redesign/existing
 * products, industries) to widen topical coverage — both answers are
 * real service-line facts (the modernization/migration/maintenance
 * services in data/services.ts, the 10-entry INDUSTRIES list), not
 * invented claims.
 */
const faqJsonLd = (FAQS: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

/** `flat`: full width on the page's own surface, no rounded card (owner, 13 Dec 2026: the AI Agents & Automation page). */
export default function FAQ({
  copy,
  flat,
  className = "",
}: {
  copy?: CopyOf<"faq">;
  flat?: boolean;
  /** extra classes for the section, for pages that need a different height (defaults leave every other page unchanged) */
  className?: string;
}) {
  const c = homeCopy("faq", copy);
  const faqs = c.items.map((f) => ({
    ...f,
    a: f.a.replace("{groups}", listGroups()),
  }));
  const [open, setOpen] = useState<Set<number>>(new Set([0]));

  const toggle = (i: number) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div className={flat ? "" : "bg-light-surface sm:p-4"}>
    <section className={`theme-light relative overflow-clip py-8 sm:py-16 lg:py-24 ${flat ? "bg-light-surface" : "bg-light-surface sm:rounded-section sm:bg-canvas"} ${className}`} aria-labelledby="faq-heading">

      <div className="relative mx-auto max-w-7xl px-7 sm:px-6 lg:px-10">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-[360px_1fr] lg:gap-16">
          {/* the title at the top, the "still have questions" card always at the bottom, however many answers are open (owner, 14 Dec 2026) */}
          <div className="lg:flex lg:flex-col">
            <Reveal>
              <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
              <SectionTitle id="faq-heading" className="max-w-[13ch] text-balance">{c.title}</SectionTitle>
            </Reveal>

            <Reveal delay={120} className="lg:mt-auto">
              {/* the black card, with a rabbit running across its top edge */}
              <div className="relative mt-36">
                {/* the owner's artwork, from Dashcode */}
                <Image src="/media/rabbit-running.svg" alt="" width={156} height={167} unoptimized className="rabbit-run pointer-events-none absolute -top-[80px] left-0 z-10" />
                {/* selected text: white on the brand colour, readable on the black card and the white button (owner, 14 Dec 2026) */}
                <div className="rounded-[24px] bg-[#0b0f19] px-6 pb-7 pt-[116px] select-on-ink">
                  <p className="font-urbanist text-[17px] font-bold leading-snug text-white">{c.askTitle}</p>
                  <p className="mt-1.5 max-w-[34ch] font-urbanist text-[13.5px] leading-relaxed text-white/65">{c.askText}</p>
                  <Link
                    href="/contact"
                    className="group/cta mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-urbanist text-[13px] max-sm:py-2 max-sm:px-4 max-sm:text-[13px] font-semibold text-[#0b0f19] transition-transform duration-300 hover:scale-[1.03]"
                  >
                    {c.askButton}
                    <ArrowRight size={14} strokeWidth={2} aria-hidden className="transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <div className="overflow-hidden rounded-[28px] border border-hairline bg-[#fafafa] dark:bg-surface dark:shadow-none shadow-[0_20px_50px_rgba(9,9,11,0.06)]">
              {faqs.map((item, i) => {
                const isOpen = open.has(i);
                return (
                  <div key={item.q} className={i > 0 ? "border-t border-hairline" : ""}>
                    <button
                      type="button"
                      onClick={() => toggle(i)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-4 px-6 py-5 text-left transition-colors duration-200 hover:bg-black/[0.02] sm:px-8"
                    >
                      <span
                        className="shrink-0 font-urbanist text-[13px] font-semibold tabular-nums transition-colors duration-300"
                        style={{
                          color: isOpen ? "var(--color-aurora-violet)" : "var(--color-ink-faint)",
                        }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 font-urbanist text-[15px] font-semibold leading-snug text-ink sm:text-base">{item.q}</span>
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-300"
                        style={{
                          borderColor: isOpen ? "var(--color-aurora-violet)" : "var(--color-hairline)",
                          backgroundColor: isOpen ? "var(--color-aurora-violet)" : "transparent",
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      >
                        <ChevronDown size={15} strokeWidth={2} className={isOpen ? "text-white" : "text-ink-faint"} />
                      </span>
                    </button>
                    <div className="faq-panel" data-open={isOpen}>
                      <div>
                        <p className="max-w-2xl px-6 pb-6 pl-[46px] font-urbanist text-[14px] leading-relaxed text-ink-dim sm:px-8 sm:pl-[54px]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>

      <JsonLd data={faqJsonLd(faqs)} />
    </section>
    </div>
  );
}
