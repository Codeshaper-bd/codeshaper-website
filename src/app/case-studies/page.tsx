import type { Metadata } from "next";
import { mainMeta } from "@/lib/mainPages";
import SiteShell from "@/components/system/SiteShell";
import CaseStudyHero from "@/components/case-studies/CaseStudyHero";
import CaseStudyBrowser from "@/components/case-studies/CaseStudyBrowser";
import { CASE_STUDIES } from "@/lib/caseStudies";

import { SITE_URL } from "@/lib/site";
import JsonLd from "@/components/system/JsonLd";
import { BookCallCta } from "@/components/services/ServicePageParts";
import { REAL_REVIEWS } from "@/data/reviews";
import { homeCopy } from "@/lib/homeCopy";
import type { Proof } from "@/components/case-studies/CaseStudyBrowser";
import type { Reviewer } from "@/components/case-studies/CaseStudyCard";

/** Browse order (owner's choice); any other case study follows in CMS order. */
const ORDER = ["essentialist", "toi-coin", "fennec", "acculance"];
const rank = (slug: string) => {
  const i = ORDER.indexOf(slug);
  return i === -1 ? ORDER.length : i;
};
const BROWSE_ORDER = [...CASE_STUDIES].sort((a, b) => rank(a.slug) - rank(b.slug));

export const metadata: Metadata = mainMeta("case-studies", {
  title: "Case Studies — Real Delivery, Measurable Outcomes",
  description:
    "See how CodeShaper designs, engineers, and automates digital products — with measurable outcomes, clean handover, and a predictable delivery cadence.",
  alternates: { canonical: "/case-studies" },
});

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Case Studies",
      item: `${SITE_URL}/case-studies`,
    },
  ],
};

/**
 * Real data only: each case study's own client review (by caseSlug); the faces are real clients who gave a review
 * with a photo; the line is the owner-supplied "five-star reviews" badge from CMS › Home › Our journey. No average
 * is shown because no rating is stored per review.
 */
const REVIEWERS: Record<string, Reviewer> = {};
for (const r of REAL_REVIEWS)
  if (r.real && r.caseSlug && !REVIEWERS[r.caseSlug])
    REVIEWERS[r.caseSlug] = {
      name: r.name,
      role: [r.role, r.company].filter(Boolean).join(", "),
      photo: r.photo,
    };

const FACES = REAL_REVIEWS.filter(
  (r) => r.real && r.photo && !r.photo.startsWith("https://i.ytimg.com/"),
)
  .slice(0, 5)
  .map((r) => ({ name: r.name, photo: r.photo as string }));
const FIVE_STAR = (homeCopy("atAGlance").badges ?? []).find((b) =>
  /five-star/i.test(b.title),
);
const PROOF: Proof | undefined =
  FACES.length >= 3 && FIVE_STAR
    ? { faces: FACES, line: FIVE_STAR.title, note: "Read what our clients say" }
    : undefined;

export default function CaseStudiesPage() {
  return (
    <SiteShell>
      <div className="theme-light">
        <JsonLd data={BREADCRUMB_JSON_LD} />

        <CaseStudyHero />
        <CaseStudyBrowser
          stories={BROWSE_ORDER}
          reviewers={REVIEWERS}
          proof={PROOF}
        />
        <BookCallCta
          title="Want results like these?"
          description="Tell us what you are building and we will tell you honestly how we would approach it."
          image="/media/services/talk-to-us.jpg"
          bleed
        />
      </div>
    </SiteShell>
  );
}
