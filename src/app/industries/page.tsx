import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import ContactForm from "@/components/sections/ContactForm";
import FaqAccordion from "@/components/system/FaqAccordion";
import { HUB_FAQS, HUB_FAQ_JSON_LD, HUB_FAQ_CTA } from "@/lib/industriesContent";
import { SITE_URL } from "@/lib/site";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import JsonLd from "@/components/system/JsonLd";
import IndustryOrbit from "@/components/industries/IndustryOrbit";
import IndustryFlow from "@/components/industries/IndustryFlow";
import TrustStrip from "@/components/sections/TrustStrip";
import { mainMeta } from "@/lib/mainPages";
import { INDUSTRIES, ALL_INDUSTRIES } from "@/lib/navigation";
import IndustryDirectory from "@/components/industries/IndustryDirectory";
import IndustryAIShift from "@/components/industries/IndustryAIShift";
import IndustryStart from "@/components/industries/IndustryStart";
import IndustryProof from "@/components/industries/IndustryProof";
import IndustryContactNote from "@/components/industries/IndustryContactNote";
import FirstSentence from "@/components/system/FirstSentence";
import PhoneLabel from "@/components/system/PhoneLabel";

export const metadata: Metadata = mainMeta("industries", {
  title: "Industries",
  description:
    "Industry workflows built with product taste — SaaS, eCommerce, FinTech, real estate, logistics, travel, and more.",
  alternates: { canonical: "/industries" },
});

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Industries", item: `${SITE_URL}/industries` },
  ],
};

export default function IndustriesIndexPage() {
  return (
    <SiteShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />
      <JsonLd data={HUB_FAQ_JSON_LD} />

      <div className="theme-light">
        {/* 1. Hero */}
        <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
          <Reveal distance={0}>
            <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] sm:rounded-b-[32px] bg-canvas px-6 pb-16 pt-32 lg:px-10 lg:pb-20 lg:pt-36" aria-labelledby="industries-hero-heading">
              <HeroBackdrop />
              <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-8">
              <div>
                <div className="flex">
                  <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Industries" }]} />
                </div>
                <SectionEyebrow className="w-fit">Industries</SectionEyebrow>
                <SectionTitle as="h1" size="lg" id="industries-hero-heading">
                  Software built around the way your industry works.
                </SectionTitle>
                <SectionDescription className="mt-5 max-w-xl text-pretty">
                  <FirstSentence>
                    Booking flows, dispatch boards, trial funnels: every industry breaks in its own places. We start
                    from the patterns that already work in yours, instead of designing everything from a blank page.
                  </FirstSentence>
                </SectionDescription>
                <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
                  <Link
                    href="/contact"
                    data-booking="message"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
                  >
                    <PhoneLabel>Talk about your industry</PhoneLabel>
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                  <a
                    href="#featured-industries-heading"
                    className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
                  >
                    <PhoneLabel>Find your industry</PhoneLabel>
                  </a>
                </div>
              </div>
              <IndustryOrbit industries={INDUSTRIES} />
              </div>
            </section>
          </Reveal>
        </div>

        <TrustStrip bare />
        <IndustryFlow industries={INDUSTRIES} />

        {/* 2. Every industry, by sector */}
        <section className="bg-light-surface py-14 lg:py-20" aria-labelledby="featured-industries-heading">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <SectionEyebrow className="mx-auto">Industries we build for</SectionEyebrow>
                <SectionTitle as="h2" id="featured-industries-heading" className="scroll-mt-28 text-balance">
                  Whatever your company does, we can build for it.
                </SectionTitle>
                <SectionDescription className="mt-4">
                  Websites, apps, dashboards and automation for any industry, from oil fields to online stores.
                </SectionDescription>
              </div>
            </Reveal>
            <IndustryDirectory industries={ALL_INDUSTRIES} />
          </div>
        </section>

        {/* 3. AI: what changes, industry by industry */}
        <IndustryAIShift />

        {/* 4. How we start */}
        <IndustryStart />

        {/* 5. Proof: a real case study and real reviews */}
        <IndustryProof />

        {/* 6. FAQ */}
        <FaqAccordion
          id="hub-faq-heading"
          title="Questions about your industry"
          description="What teams ask before we build for their industry."
          items={HUB_FAQS}
          cta={HUB_FAQ_CTA}
          rabbit
          sticky
        />
      </div>

      {/* 7. Final CTA: white card, same as /contact */}
      <div className="bg-light-surface p-3 sm:p-4">
      <section className="theme-light relative overflow-hidden rounded-section bg-canvas py-16 lg:py-24" aria-labelledby="industries-cta-heading">

        <div className="relative z-10 mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
          <div>
            <Reveal>
              <p className="mb-3 font-urbanist text-xs font-medium uppercase tracking-[0.25em] text-ink-faint">Next step</p>
              <h2 id="industries-cta-heading" className="font-urbanist text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
                Not sure where AI fits in your business?
              </h2>
              <p className="mt-6 max-w-lg font-urbanist text-lg leading-relaxed text-ink-dim">
                Tell us your industry and the task that takes too long. We&apos;ll come back with where we would start.
              </p>
            </Reveal>
            <Reveal delay={60}>
              <IndustryContactNote />
            </Reveal>
          </div>

          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
      </div>
    </SiteShell>
  );
}
