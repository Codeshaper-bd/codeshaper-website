import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import { TestimonialsGrid } from "@/components/sections/Testimonials";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { BookCallCta } from "@/components/services/ServicePageParts";
import { REAL_REVIEWS } from "@/data/reviews";
import { SITE } from "@/lib/siteSettings";
import { withShare } from "@/lib/share";

/**
 * All client reviews (owner, 25 Nov 2026: "a place to see every client review, linked from the footer").
 * One list page, no page per review: every card from the homepage section in a grid, and the review
 * profiles on other sites (CMS › Settings › Footer › Reviews and partners). In production only reviews
 * a client really gave show, word for word; labelled placeholders appear in development only.
 */
export const metadata: Metadata = withShare({
  title: "Client Reviews",
  description: "What CodeShaper's clients say about working with us, in their own words, with links to our review profiles.",
  alternates: { canonical: "/reviews" },
});

const REVIEWS = REAL_REVIEWS.filter((r) => r.real);
const PROFILES = (SITE.footer.badges ?? []).filter((b) => /^https:\/\//.test(b.href));

export default function ReviewsPage() {
  if (!REVIEWS.length && !PROFILES.length) notFound();
  return (
    <SiteShell>
      <div className="theme-light">
        <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
          <section className="page-hero relative isolate overflow-hidden rounded-b-[28px] bg-canvas px-6 pb-16 pt-32 sm:rounded-b-[32px] lg:px-10 lg:pb-20 lg:pt-36">
            <HeroBackdrop />
            {/* inside the page container, like every other page hero */}
            <div className="relative mx-auto max-w-[1200px]">
              <div className="flex"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reviews" }]} /></div>
              <SectionEyebrow className="mt-5 w-fit">Client reviews</SectionEyebrow>
              <SectionTitle as="h1" size="lg">In our clients&rsquo; own words.</SectionTitle>
              <SectionDescription className="mt-5 max-w-2xl">Every review here was written by a client, quoted word for word.</SectionDescription>
            </div>
          </section>
        </div>

        <div className="bg-light-surface">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
            {/* on white, as on the homepage, so the cream text cards stand out */}
            <div className="rounded-section bg-card p-3 sm:p-6">
              <TestimonialsGrid />
            </div>

            {PROFILES.length > 0 && (
              <section aria-labelledby="profiles-heading" className="mt-16">
                <h2 id="profiles-heading" className="font-urbanist text-[22px] font-bold tracking-[-0.02em] text-ink">More reviews on</h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {PROFILES.map((b) => (
                    <li key={b.href}>
                      <a href={b.href} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 rounded-full border border-hairline-light bg-card px-5 py-3 font-urbanist text-[14px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft">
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
