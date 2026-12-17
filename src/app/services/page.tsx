import type { Metadata } from "next";
import { mainMeta, mainPage } from "@/lib/mainPages";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Reveal from "@/components/system/Reveal";
import { SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import ContactForm from "@/components/sections/ContactForm";
import { SERVICE_GROUPS } from "@/data/services";
import { pageMetadata } from "@/lib/pageMetadata";
import { MODEL_OVERVIEWS } from "@/lib/engagementContent";
import { SERVICES_FAQS } from "@/lib/servicesContent";
import { SITE_URL } from "@/lib/site";
import { ServicesHero } from "@/components/services/ServicePageParts";
import { ALL_SERVICES_ART } from "@/components/services/serviceArt";
import JsonLd from "@/components/system/JsonLd";
import ClientLogos from "@/components/sections/ClientLogos";
import ServiceGroupShowcase from "@/components/services/ServiceGroupShowcase";
import EngagementModelsCarousel from "@/components/services/EngagementModelsCarousel";
import ServiceIllustration from "@/components/services/ServiceIllustration";
import LazySection from "@/components/system/LazySection";
import ProductsShowcase from "@/components/sections/ProductsShowcase";
import FAQ from "@/components/sections/FAQ";

export const metadata: Metadata = mainMeta("services", pageMetadata({
  title: "AI Engineering & Software Development Services | CodeShaper",
  // REVIEW
  description:
    "AI agents, software development, AI integration, UI/UX design, websites and commerce: production-ready systems that integrate with the tools you already use.",
  path: "/services",
}));

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
  ],
};

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">{children}</p>;
}

const PROOF_STRIP = ["Start in ~1 week", "Weekly demos + shared board", "Clear ownership", "Documentation + handover"];

/** The ways of working shown here, in the owner's words (14 Dec 2026); hue = the drawing's soft colour (globals.css .si-tone-*); icon, start time, "best for" and any missing one-liner come from lib/engagementContent.ts. */
const ENGAGEMENT_CARDS: { href: string; label: string; hue: string; oneLiner?: string }[] = [
  { href: "/engagement/mvp-sprint", hue: "#f0709a", label: "MVP Sprint", oneLiner: "Validate flows and ship an investor- and demo-ready prototype quickly." },
  { href: "/engagement/end-to-end-delivery", hue: "#4ba3f5", label: "End-to-End Delivery", oneLiner: "Design + engineering together with milestones and predictable releases." },
  { href: "/hire-dedicated-developers", hue: "#7c7aff", label: "Dedicated Product Team", oneLiner: "Ongoing design capacity aligned to your roadmap (weekly delivery cadence)." },
  // added back for the slider (owner, 14 Dec 2026); no new words given, so the site's own one-liner is used
  { href: "/staff-augmentation", hue: "#2fbf8f", label: "IT Staff Augmentation" },
  { href: "/offshore-development-center", hue: "#f2a541", label: "Offshore Development Center" },
];

/** A homepage section's words from the CMS (Pages › Home), so the shared sections read the same here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function homeSectionCopy(key: string): { copy?: any } {
  const copy = (mainPage("home").sections as { key: string; copy?: unknown }[] | undefined)?.find((x) => x.key === key)?.copy;
  return copy ? { copy } : {};
}

export default function ServicesIndexPage() {
  return (
    <SiteShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />

      <div className="theme-light">
        {/* 1. Hero */}
        <ServicesHero
          id="services-hero-heading"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
          title="Digital Product Design, Engineering, Commerce &amp; AI Automation"
          intro="Codeshaper helps teams launch and improve SaaS platforms, web &amp; mobile apps, eCommerce experiences, and internal business systems—through UX/UI design, product engineering, and automation with weekly visibility and clean handover."
          primary={{ label: "Book a Call", href: "/contact" }}
          secondary={{ label: "Explore Success Stories", href: "/case-studies" }}
          proof={PROOF_STRIP}
          art={ALL_SERVICES_ART}
        />

        {/* 2. Client logos slider, the same strip as under the service page heroes (owner, 14 Dec 2026; replaces the figures strip) */}
        <ClientLogos noCountries noTitle marquee />

        {/* 5-9. The 5 service groups: name on top, photo held on the left, every service scrolling past on the right */}
        {/* the heading and the five groups in one rounded white card, the homepage pattern (owner, 14 Dec 2026) */}
        <div className="bg-light-surface p-3 sm:p-4">
          {/* overflow-clip, not overflow-hidden: it rounds the corners and keeps the sticky parts working */}
          <div className="overflow-clip rounded-section bg-canvas">
            {/* the heading over the five groups (owner, 14 Dec 2026) */}
            <section className="relative z-20 rounded-t-[32px] bg-canvas pt-14 lg:pt-20" aria-labelledby="services-groups-heading">
              <div className="mx-auto max-w-7xl px-6 lg:px-10">
                <Reveal>
                  <SectionLabel>Our Services</SectionLabel>
                  <SectionTitle as="h2" id="services-groups-heading" className="max-w-2xl">
                    Everything we build, in five groups.
                  </SectionTitle>
                  <SectionDescription className="mt-4 max-w-2xl">
                    Pick a group to see each service. Not sure where to start? Tell us your goal and we&apos;ll point you to the right one.
                  </SectionDescription>
                </Reveal>
              </div>
            </section>
            {SERVICE_GROUPS.map((group, gi) => (
              <ServiceGroupShowcase key={group.slug} group={group} first={gi === 0} />
            ))}
          </div>
        </div>

        {/* 11. Engagement models: a sliding row of cards and a "start your project" card (owner, 14 Dec 2026, after a reference) */}
        <section className="bg-light-surface py-14 lg:py-20" aria-labelledby="engagement-heading">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <Reveal>
              <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-14">
                <div>
                  <SectionLabel>Engagement Models</SectionLabel>
                  <SectionTitle as="h2" id="engagement-heading" className="max-w-lg">
                    How to work with us
                  </SectionTitle>
                </div>
                {/* right-aligned on the right side (owner, 14 Dec 2026) */}
                <div className="lg:flex lg:flex-col lg:items-end lg:pb-1 lg:text-right">
                  <SectionDescription className="max-w-md">Choose the model that fits your stage:</SectionDescription>
                  <Link
                    href="/engagement"
                    className="mt-3 inline-flex items-center gap-1.5 font-urbanist text-[13.5px] font-semibold text-ink-dim transition-colors hover:text-brand-text"
                  >
                    See How We Work
                    <ArrowRight size={14} strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <EngagementModelsCarousel
                models={ENGAGEMENT_CARDS.flatMap((card) => {
                  const m = MODEL_OVERVIEWS.find((x) => x.href === card.href);
                  return m
                    ? [{
                        href: m.href,
                        art: <ServiceIllustration slug={m.href} className="h-[60px] w-[72px]" />,
                        hue: card.hue,
                        bestFor: m.bestFor,
                        startTime: m.startTime,
                        ctaLabel: m.ctaLabel,
                        label: card.label,
                        oneLiner: card.oneLiner ?? m.oneLiner,
                      }]
                    : [];
                })}
              />
            </Reveal>
          </div>
        </section>

        {/* 12. Industries: the homepage's section, with its CMS words (owner, 14 Dec 2026) */}
        <LazySection name="industries" props={homeSectionCopy("industries")} />

        {/* 13. Products: the homepage's section, with its CMS words (owner, 14 Dec 2026; replaces "Proof in real builds") */}
        <ProductsShowcase {...homeSectionCopy("products")} />

        {/* 14. FAQ */}
        {/* the homepage FAQ design with this page's questions (owner, 14 Dec 2026); rendered directly so its FAQPage data is in the HTML */}
        <FAQ copy={{ ...homeSectionCopy("faq").copy, title: "Service FAQs", items: SERVICES_FAQS }} />
      </div>

      {/* 15. Final CTA */}
      <div className="bg-light-surface p-3 sm:p-4">
      <section id="services-cta" className="theme-light relative overflow-hidden rounded-section bg-canvas py-16 lg:py-24" aria-labelledby="services-cta-heading">

        <div className="relative z-10 mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
          <div>
            <Reveal>
              <p className="mb-3 font-urbanist text-xs font-medium uppercase tracking-[0.25em] text-ink-faint">Next step</p>
              <h2 id="services-cta-heading" className="font-urbanist text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
                Tell us your goal — we&apos;ll recommend the best path.
              </h2>
              <p className="mt-6 max-w-lg font-urbanist text-lg leading-relaxed text-ink-dim">
                Share your product stage, timeline, and priorities. We&apos;ll suggest the right service and
                engagement model, and the next steps.
              </p>
              <p className="mt-6 font-urbanist text-[12.5px] text-ink-faint">NDA available on request.</p>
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
