import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import FaqAccordion from "@/components/system/FaqAccordion";
import { modelDetail, withSeo } from "@/lib/details";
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

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: MVP_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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

export default function MvpSprintPage() {
  return (
    <SiteShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />
      <JsonLd data={FAQ_JSON_LD} />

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

        {/* 2. What you get (speed, money saved, quick handover): words and a photo on the left, the three benefits and Ask AI on the right, no cards (owner, 14 Dec 2026) */}
        <div className="bg-light-surface p-3 sm:p-4">
          <section className="rounded-[32px] bg-canvas py-14 lg:py-20" aria-labelledby="definition-heading">
            <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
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

        {/* 5. FAQ */}
        <FaqAccordion id="mvp-faq-heading" title="MVP Sprint questions, answered" items={MVP_FAQS} />

        {/* 6. Final CTA */}
        <div className="bg-light-surface p-3 sm:p-4">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] border border-hairline-light bg-canvas px-6 py-14 text-center sm:px-12 lg:px-16 lg:py-20">
              <div
                aria-hidden
                className="absolute inset-0 opacity-[0.03]"
                style={{ backgroundImage: "url(/media/hex-pattern-tile.svg)", backgroundSize: "112px 194px" }}
              />
              <div
                aria-hidden
                className="absolute left-1/2 top-0 h-[420px] w-[640px] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-30 blur-3xl"
                style={{ background: "radial-gradient(closest-side, rgba(124,108,255,0.16), transparent)" }}
              />
              <div className="relative">
                <SectionEyebrow className="mx-auto w-fit">Next step</SectionEyebrow>
                <SectionTitle size="lg" className="mx-auto max-w-2xl">
                  Ready to launch your MVP with clarity and speed?
                </SectionTitle>
                <SectionDescription className="mx-auto mt-4 max-w-xl">
                  Book a call — we&apos;ll recommend the sprint plan, team setup, and timeline.
                </SectionDescription>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-urbanist text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
                  >
                    Book a Call
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-7 py-3.5 font-urbanist text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
                  >
                    Start Your MVP Sprint
                  </Link>
                </div>

                <Reveal delay={150}>
                  <ul className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 text-left sm:flex-row sm:justify-center">
                    {["We align on goals, constraints, and core journeys", "We propose MVP scope + a delivery plan", "You get a tailored sprint plan and next steps"].map(
                      (text, i) => (
                        <li key={text} className="flex items-start gap-2.5 rounded-2xl border border-hairline-light bg-light-raised px-4 py-3 sm:flex-1">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-aurora-violet/50 font-urbanist text-[10px] font-semibold text-ink">
                            {i + 1}
                          </span>
                          <span className="font-urbanist text-[12.5px] leading-snug text-ink-dim">{text}</span>
                        </li>
                      )
                    )}
                  </ul>
                </Reveal>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SiteShell>
  );
}
