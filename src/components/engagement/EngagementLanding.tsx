import Image from "next/image";
import SiteShell from "@/components/system/SiteShell";
import Reveal from "@/components/system/Reveal";
import { SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import { mainPage } from "@/lib/mainPages";
import LazySection from "@/components/system/LazySection";
import FAQ from "@/components/sections/FAQ";
import LetsTalk from "@/components/sections/LetsTalk";
import ClientLogos from "@/components/sections/ClientLogos";
import JsonLd from "@/components/system/JsonLd";
import { SITE_URL } from "@/lib/site";
import { ServicesHero } from "@/components/services/ServicePageParts";
import ServiceIllustration from "@/components/services/ServiceIllustration";
import type { ServiceArt } from "@/components/services/serviceArt";
import MvpHowWeDoIt, { type HowStep } from "./MvpHowWeDoIt";
import MvpProcessCycle, { type CycleStep } from "./MvpProcessCycle";
import AskAiAbout from "./AskAiAbout";
import ReviewMarquee from "./ReviewMarquee";
import type { Faq } from "@/lib/engagementContent";

/* phones: a three-line version of each model's intro (owner, 15 Dec 2026);
   the full CMS wording shows from 640px */
const PHONE_INTRO: Record<string, string> = {
  "/offshore-development-center": "We set up and run your offshore team — hiring, onboarding and delivery — with one accountable lead.",
  "/hire-dedicated-developers": "A dedicated team of engineers, QA and a delivery lead that works your roadmap, managed by us.",
  "/staff-augmentation": "Add engineers, designers or QA to your team. They ramp fast and work your way.",
};

/**
 * An engagement model page in the MVP Sprint page's structure and design
 * (owner, 14 Dec 2026: "follow this page structure"): hero, client logos,
 * what you get, how we do it, the process circle, then the homepage's case
 * studies, this model's FAQs, client reviews and "Let's talk".
 * Each model's words live in lib/engagementPages.ts.
 */
export type EngagementLandingContent = {
  href: string;
  crumb: string;
  title: string;
  intro: string;
  art: ServiceArt;
  gets: {
    title: string;
    description: string;
    photo: string;
    photoAlt: string;
    items: { icon: string; title: string; description: string }[];
  };
  ai: { topic: string; track: string; prompt: string };
  how: { steps: HowStep[]; labels: string[] };
  process: { title: string; description: string; centre: [string, string]; steps: CycleStep[] };
  faqTitle: string;
  faqs: Faq[];
};

/** A homepage section's words from the CMS (Pages › Home), so the shared sections read the same here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function homeSectionCopy(key: string): { copy?: any } {
  const copy = (mainPage("home").sections as { key: string; copy?: unknown }[] | undefined)?.find((x) => x.key === key)?.copy;
  return copy ? { copy } : {};
}

export default function EngagementLanding({ c }: { c: EngagementLandingContent }) {
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Engagement Models", item: `${SITE_URL}/engagement` },
      { "@type": "ListItem", position: 3, name: c.crumb, item: `${SITE_URL}${c.href}` },
    ],
  };

  return (
    <SiteShell>
      <JsonLd data={breadcrumbs} />

      <div className="theme-light">
        <ServicesHero
          id="model-hero-heading"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Engagement Models", href: "/engagement" }, { label: c.crumb }]}
          title={c.title}
          intro={c.intro}
          phoneIntro={PHONE_INTRO[c.href]}
          primary={{ label: "Get free consultancy", href: "/contact" }}
          secondary={{ label: "See success stories", href: "/case-studies" }}
          art={c.art}
        />

        <ClientLogos noCountries noTitle marquee />

        {/* what you get: words and a photo on the left, four points and Ask AI on the right */}
        <div className="bg-light-surface p-3 sm:p-4">
          <section className="rounded-section bg-canvas px-6 py-14 lg:py-20" aria-labelledby="definition-heading">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:gap-16">
              <Reveal className="lg:sticky lg:top-28 lg:self-start">
                <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">What You Get</p>
                <SectionTitle as="h2" id="definition-heading" className="max-w-xl">
                  {c.gets.title}
                </SectionTitle>
                <SectionDescription className="mt-4 max-w-xl">{c.gets.description}</SectionDescription>
                <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl border border-hairline-light">
                  <Image src={c.gets.photo} alt={c.gets.photoAlt} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
                </div>
              </Reveal>

              <div className="flex flex-col lg:pt-2">
                <ol className="divide-y divide-hairline-light">
                  {c.gets.items.map((b, i) => (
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
                    <AskAiAbout bare topic={c.ai.topic} track={c.ai.track} prompt={c.ai.prompt} />
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        </div>

        <MvpHowWeDoIt steps={c.how.steps} labels={c.how.labels} />

        <MvpProcessCycle steps={c.process.steps} title={c.process.title} description={c.process.description} centre={c.process.centre} />

        <LazySection name="caseStudies" props={homeSectionCopy("caseStudies")} />
        <FAQ copy={{ ...homeSectionCopy("faq").copy, title: c.faqTitle, items: c.faqs }} />
        <ReviewMarquee {...homeSectionCopy("testimonials").copy} />
        <LetsTalk {...homeSectionCopy("letsTalk")} />
      </div>
    </SiteShell>
  );
}
