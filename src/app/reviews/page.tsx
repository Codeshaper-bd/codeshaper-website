import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Play } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import Reveal from "@/components/system/Reveal";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { BookCallCta, breadcrumbJsonLd } from "@/components/services/ServicePageParts";
import JsonLd from "@/components/system/JsonLd";
import BlogFaqAccordion from "@/components/blog/BlogFaqAccordion";
import { reviewsFaq } from "@/lib/reviewsFaq";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { FeaturedReviews } from "@/components/reviews/ReviewCards";
import ProofCard from "@/components/reviews/ProofCard";
import { kindOf, type Badge } from "@/components/system/TrustBadge";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import { mainPage } from "@/lib/mainPages";
import { REAL_REVIEWS } from "@/data/reviews";
import { SITE } from "@/lib/siteSettings";
import { withShare } from "@/lib/share";

/**
 * All client reviews (owner, 25 Nov 2026: "a place to see every client review, linked from the footer").
 * Only reviews a client really gave (CMS › Work › Reviews, marked real), word for word, and the review
 * profiles on other sites (CMS › Settings › Footer › Reviews and partners). No placeholders, ever.
 */
const REVIEWS = REAL_REVIEWS.filter((r) => r.real);
// proof first: a face, a video or a case study gets a tall card; the rest are compact quotes
const FEATURED = REVIEWS.filter((r) => r.photo || r.caseSlug);
const QUOTES = REVIEWS.filter((r) => !r.photo && !r.caseSlug);
const VIDEOS = REVIEWS.filter((r) => r.video).length;
const FAQS = reviewsFaq(REVIEWS);

// the same badges as the homepage's "Our journey", only the places that hold reviews of us
const journey = (mainPage("home").sections as { key: string; copy?: CopyOf<"atAGlance"> }[] | undefined)?.find((x) => x.key === "atAGlance")?.copy;
const BADGES = (homeCopy("atAGlance", journey).badges as Badge[]).filter((b) => ["clutch", "google", "envato"].includes(kindOf(b)));

export const metadata: Metadata = withShare({
  title: "Client Reviews & Testimonials",
  description: `Read ${REVIEWS.length} client reviews of ${SITE_NAME}${VIDEOS ? `, including ${VIDEOS} on video` : ""}. Founders and business owners describe our work in their own words.`,
  alternates: { canonical: "/reviews" },
});

// no star ratings: Google shows none for reviews a company publishes about itself
const REVIEWS_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  review: REVIEWS.map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, reviewBody: r.quote })),
};
const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const PROFILES = (SITE.footer.badges ?? []).filter((b) => /^https:\/\//.test(b.href));
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export default function ReviewsPage() {
  if (!REVIEWS.length && !PROFILES.length) notFound();
  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Reviews", href: "/reviews" }])} />
      {REVIEWS.length > 0 && <JsonLd data={REVIEWS_LD} />}
      {FAQS.length > 0 && <JsonLd data={FAQ_LD} />}
      <div className="theme-light">
        <div className="bg-gradient-to-b from-white from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
          <section className="page-hero relative isolate overflow-hidden rounded-b-[28px] bg-canvas px-6 pb-16 pt-32 sm:rounded-b-[32px] lg:px-10 lg:pb-20 lg:pt-36">
            <HeroBackdrop />
            {/* inside the page container, like every other page hero */}
            <div className="relative mx-auto flex max-w-[1200px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reviews" }]} /></div>
                <SectionEyebrow className="mt-5 w-fit">Client reviews</SectionEyebrow>
                <SectionTitle as="h1" size="lg">In our clients&rsquo; own words.</SectionTitle>
                <SectionDescription className="mt-5 max-w-md text-balance">Every review here was written by a client, quoted word for word.</SectionDescription>
              </div>
              {BADGES.length > 0 && <ProofCard badges={BADGES} />}
            </div>
          </section>
        </div>

        <div className="bg-light-surface">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
            {FEATURED.length > 0 && <FeaturedReviews reviews={FEATURED} />}

            {QUOTES.length > 0 && (
              <ul aria-label="More client reviews" className="mt-4 columns-1 gap-4 md:columns-2 lg:columns-3">
                {QUOTES.map((r, i) => (
                  <li key={`${r.name}-${i}`} className="mb-4 break-inside-avoid">
                    <Reveal delay={(i % 3) * 70}>
                      <figure className="rounded-[24px] border border-hairline-light bg-white p-6">
                        <blockquote className="font-urbanist text-[17px] font-medium leading-snug tracking-[-0.01em] text-ink">&ldquo;{r.quote}&rdquo;</blockquote>
                        {r.video && (
                          <a href={r.video.src} target="_blank" rel="noopener" className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#0b0f19] px-4 py-2 font-urbanist text-[13px] font-semibold text-white transition-colors hover:bg-[#1f2433]">
                            <Play size={13} className="fill-current" aria-hidden />
                            Watch the video{r.video.duration ? ` (${r.video.duration})` : ""}
                          </a>
                        )}
                        <figcaption className="mt-6 flex items-center gap-3 border-t border-hairline-light pt-5">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-light-surface font-urbanist text-[13px] font-semibold text-ink">{initials(r.name)}</span>
                          <span className="min-w-0 flex-1 font-urbanist">
                            <span className="block text-[14.5px] font-semibold text-ink">{r.name}</span>
                            <span className="block text-[13px] text-ink-dim">{[r.role, r.company, r.market].filter(Boolean).join(", ")}</span>
                          </span>
                        </figcaption>
                      </figure>
                    </Reveal>
                  </li>
                ))}
              </ul>
            )}

            {FAQS.length > 0 && (
              <section aria-labelledby="review-faq-heading" className="mx-auto mt-16 max-w-3xl lg:mt-24">
                <SectionEyebrow className="w-fit">FAQ</SectionEyebrow>
                <SectionTitle id="review-faq-heading">Questions about our reviews.</SectionTitle>
                <div className="mt-8">
                  <BlogFaqAccordion faqs={FAQS} />
                </div>
              </section>
            )}

            {PROFILES.length > 0 && (
              <section aria-labelledby="profiles-heading" className="mt-16">
                <h2 id="profiles-heading" className="font-urbanist text-[22px] font-bold tracking-[-0.02em] text-ink">More reviews on</h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {PROFILES.map((b) => (
                    <li key={b.href}>
                      <a href={b.href} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 rounded-full border border-hairline-light bg-white px-5 py-3 font-urbanist text-[14px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4]">
                        {b.title}
                        {b.subtitle && <span className="font-medium text-ink-dim">{b.subtitle}</span>}
                        <ArrowUpRight size={14} aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
        <BookCallCta title="Want results like these?" description="Tell us what you are building and we will tell you honestly how we would approach it." secondary={{ label: "Case studies", href: "/case-studies" }} />
      </div>
    </SiteShell>
  );
}
