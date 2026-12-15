import type { Metadata } from "next";
import Image from "next/image";
import SiteShell from "@/components/system/SiteShell";
import Reveal from "@/components/system/Reveal";
import { SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import { modelDetail, withSeo } from "@/lib/details";
import { mainPage } from "@/lib/mainPages";
import LazySection from "@/components/system/LazySection";
import FAQ from "@/components/sections/FAQ";
import LetsTalk from "@/components/sections/LetsTalk";
import ReviewMarquee from "@/components/engagement/ReviewMarquee";
import {
  MVP_FAQS,
} from "@/lib/engagementContent";
import { SITE_URL } from "@/lib/site";
import { ServicesHero } from "@/components/services/ServicePageParts";
import ServiceIllustration from "@/components/services/ServiceIllustration";
import MvpHowWeDoIt from "@/components/engagement/MvpHowWeDoIt";
import MvpProcessCycle from "@/components/engagement/MvpProcessCycle";
import AskAiAbout from "@/components/engagement/AskAiAbout";
import { MVP_SPRINT_ART } from "@/components/services/serviceArt";
import JsonLd from "@/components/system/JsonLd";
import ClientLogos from "@/components/sections/ClientLogos";

// the MVP Sprint model's SEO tab in the CMS on top (title, description, share image)
export const metadata: Metadata = withSeo({
  title: "MVP Sprint",
  description:
    "Launch a market-ready MVP fast — with disciplined scope and weekly momentum, from scope to launch, with a clean handover for v2.",
  alternates: { canonical: "/engagement/mvp-sprint" },
}, modelDetail("mvp-sprint").seo);

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Engagement Models", item: `${SITE_URL}/engagement` },
    { "@type": "ListItem", position: 3, name: "MVP Sprint", item: `${SITE_URL}/engagement/mvp-sprint` },
  ],
};


// what the client gets: speed, money saved, quick handover (owner, 14 Dec 2026). No numbers: none are published yet.
// `icon` names a service-card drawing (ServiceIllustration): lift-off, the core built first, a ticked checklist, everything moving across.
const MVP_GETS = [
  {
    icon: "/engagement/mvp-sprint",
    title: "Launch sooner",
    description: "Scope is locked around your core user journeys, so a usable v1 reaches real users in weeks — nothing waits on nice-to-haves.",
  },
  {
    icon: "mvp-development",
    title: "Spend only on what matters",
    description: "Must-have, should-have and later: your budget goes to the features that prove the product, not to guesses you may throw away.",
  },
  {
    icon: "qa-test-automation",
    title: "No expensive rework",
    description: "Weekly demos catch wrong turns early, while they are cheap to fix — not after launch, when they cost the most.",
  },
  {
    icon: "legacy-modernization",
    title: "A quick, clean handover",
    description: "At launch you get the source code, design files, documentation and a v2 roadmap — all yours, ready for your team or any other.",
  },
];

/** A homepage section's words from the CMS (Pages › Home), so the shared sections read the same here (as on /services). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function homeSectionCopy(key: string): { copy?: any } {
  const copy = (mainPage("home").sections as { key: string; copy?: unknown }[] | undefined)?.find((x) => x.key === key)?.copy;
  return copy ? { copy } : {};
}

export default function MvpSprintPage() {
  return (
    <SiteShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />

      <div className="theme-light">
        {/* 1. Hero: the service pages' hero (owner, 14 Dec 2026) */}
        <ServicesHero
          id="mvp-hero-heading"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Engagement Models", href: "/engagement" }, { label: "MVP Sprint" }]}
          title="MVP Development"
          intro="A time-boxed delivery model for founders and product teams who want speed, clarity, and confidence — from scope to launch, with a clean handover for v2."
          primary={{ label: "Get free consultancy", href: "/contact" }}
          secondary={{ label: "See success stories", href: "/case-studies" }}
          art={MVP_SPRINT_ART}
        />

        {/* client logos under the hero, the same strip as the service pages (owner, 14 Dec 2026) */}
        <ClientLogos noCountries noTitle marquee />

        {/* 2. What you get (speed, money saved, quick handover): words and a photo on the left, the three benefits and Ask AI on the right, no cards (owner, 14 Dec 2026) */}
        <div className="bg-light-surface p-3 sm:p-4">
          <section className="rounded-section bg-canvas px-6 py-14 lg:py-20" aria-labelledby="definition-heading">
            {/* the hero's container: 1200px inside the card's 24px padding */}
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:gap-16">
              <Reveal className="lg:sticky lg:top-28 lg:self-start">
                <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">What You Get</p>
                <SectionTitle as="h2" id="definition-heading" className="max-w-xl">
                  What will you get from our MVP Sprint?
                </SectionTitle>
                <SectionDescription className="mt-4 max-w-xl">
                  A focused build that puts the core of your product in users&rsquo; hands quickly, keeps your budget on what
                  proves the idea, and hands everything over cleanly the day we launch.
                </SectionDescription>
                <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl border border-hairline-light">
                  <Image
                    src="/media/services/wireframes.jpg"
                    alt="A product team sketching wireframes and user flows on paper, with sticky notes beside a laptop"
                    fill
                    sizes="(min-width: 1024px) 520px, 100vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>

              <div className="flex flex-col lg:pt-2">
                <ol className="divide-y divide-hairline-light">
                  {MVP_GETS.map((b, i) => (
                    <li key={b.title} className="py-6 first:pt-0">
                      <Reveal delay={i * 80} className="flex gap-5">
                        <ServiceIllustration slug={b.icon} className="h-[52px] w-[62px] shrink-0" />
                        <div>
                          <h3 className="font-urbanist text-[18px] font-bold text-ink">{b.title}</h3>
                          <p className="mt-2 max-w-md font-urbanist text-[14px] leading-relaxed text-ink-dim">{b.description}</p>
                        </div>
                      </Reveal>
                    </li>
                  ))}
                </ol>
                <Reveal delay={240}>
                  <div className="mt-auto border-t border-hairline-light pt-8">
                    <AskAiAbout
                      bare
                      topic="our MVP Sprint"
                      track="mvp-sprint"
                      prompt={`Explain CodeShaper's MVP Sprint engagement model (${SITE_URL}/engagement/mvp-sprint): what it is, who it suits, the typical timeline, what you get, and how pricing works. Use that page as the main source.`}
                    />
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        </div>

        {/* 3. How do we do it? (owner, 14 Dec 2026) */}
        <MvpHowWeDoIt />

        {/* 4. Our MVP development process, round a circle (owner, 14 Dec 2026) */}
        <MvpProcessCycle />

        {/* 5–8. From the homepage, in this order (owner, 14 Dec 2026): case studies, the FAQ design with this page's
            questions (it writes the FAQPage JSON-LD itself), client reviews (two slow marquee rows), then the "Let's talk"
            contact section; words from CMS › Pages › Home */}
        <LazySection name="caseStudies" props={homeSectionCopy("caseStudies")} />
        <FAQ copy={{ ...homeSectionCopy("faq").copy, title: "MVP Sprint FAQs", items: MVP_FAQS }} />
        <ReviewMarquee {...homeSectionCopy("testimonials").copy} />
        <LetsTalk {...homeSectionCopy("letsTalk")} />
      </div>
    </SiteShell>
  );
}
