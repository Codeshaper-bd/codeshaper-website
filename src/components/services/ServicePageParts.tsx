import type { ReactNode } from "react";
import ServiceIllustration, { hasServiceIllustration } from "./ServiceIllustration";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { COUNTRIES_SERVED, PROJECTS_DELIVERED } from "@/lib/facts";
import Breadcrumbs, { type Crumb } from "@/components/system/Breadcrumbs";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import { Icon } from "@/lib/icons";
import { servicePath, type Service } from "@/data/services";
import { SITE_URL } from "@/lib/site";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import JsonLd from "@/components/system/JsonLd";
import type { ServiceArt } from "./serviceArt";
import FirstSentence from "@/components/system/FirstSentence";
import PhoneLabel from "@/components/system/PhoneLabel";

/**
 * Building blocks shared by every page under /services/* — the AI Agents
 * & Automation flagship page, the generic group pages, and the service
 * detail template. Each block is lifted verbatim (markup + classes) from
 * the original bespoke AI pillar page, so all service pages share one
 * visual language instead of each re-declaring it.
 */

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">{children}</p>;
}

export { JsonLd };

/** BreadcrumbList JSON-LD from the same crumbs the visible breadcrumb renders. */
export function breadcrumbJsonLd(crumbs: { label: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: c.href === "/" ? SITE_URL : `${SITE_URL}${c.href}`,
    })),
  };
}

type CtaLink = { label: string; href: string };

export function ServicesHero({
  id,
  breadcrumbs,
  title,
  intro,
  phoneIntro,
  primary,
  secondary,
  art,
  proof,
}: {
  id: string;
  breadcrumbs: Crumb[];
  title: string;
  intro: string;
  /** A shorter intro shown on phones only (about three lines). */
  phoneIntro?: string;
  primary: CtaLink;
  secondary?: CtaLink;
  /** picture on the right, on wide screens */
  art?: ServiceArt;
  /** short facts under the buttons */
  proof?: string[];
}) {
  // a hero with proof points has a long title and a one-line strip: the picture waits for a wider screen
  const columns = proof
    ? "xl:grid xl:grid-cols-[minmax(0,1fr)_420px] xl:items-center xl:gap-8"
    : "lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-8";
  return (
    <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
      <Reveal distance={0}>
        <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] sm:rounded-b-[32px] bg-canvas px-6 pb-16 pt-32 lg:px-6 lg:pb-20 lg:pt-36" aria-labelledby={id}>
          <HeroBackdrop />
          <div className={`relative mx-auto max-w-[1200px] ${art ? columns : ""}`}>
            <div className="min-w-0 [&>*]:max-w-3xl">
              <div className="flex">
                <Breadcrumbs items={breadcrumbs} />
              </div>
              <SectionTitle as="h1" size="lg" id={id}>
                {title}
              </SectionTitle>
              <SectionDescription className="mt-5 max-w-2xl">
                {phoneIntro ? (
                  <>
                    <span className="sm:hidden">{phoneIntro}</span>
                    <span className="max-sm:hidden">{intro}</span>
                  </>
                ) : (
                  <FirstSentence>{intro}</FirstSentence>
                )}
              </SectionDescription>
              <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
                <Link
                  href={primary.href}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
                >
                  <PhoneLabel>{primary.label}</PhoneLabel>
                  <ArrowRight size={15} strokeWidth={1.75} />
                </Link>
                {secondary && (
                  <Link
                    href={secondary.href}
                    className="group inline-flex items-center gap-2 rounded-full border border-hairline-light bg-canvas px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink transition-colors hover:border-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aurora-violet"
                  >
                    <PhoneLabel>{secondary.label}</PhoneLabel>
                    <ArrowUpRight size={15} strokeWidth={1.75} className="text-ink-dim transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                )}
              </div>
              {proof && (
                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-hairline-light pt-5 max-sm:hidden">
                  {proof.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 font-urbanist text-[13px] leading-snug text-ink-dim">
                      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-aurora-amber" />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {art && (
              // a square drawing with air around it: the negative margin keeps the hero its height
              <div className={`-my-14 hidden aspect-square w-full ${proof ? "xl:block" : "lg:block"}`}>
                {(["light", "dark"] as const).map((theme) => (
                  // the drawing moves by itself; visitors who ask for less motion get the still one
                  <picture key={theme} className={theme === "light" ? "dark:hidden" : "hidden dark:block"}>
                    <source media="(prefers-reduced-motion: reduce)" srcSet={`/media/services/art/${art.file}-${theme}-still.svg`} />
                    <img src={`/media/services/art/${art.file}-${theme}.svg`} alt={art.alt} width={420} height={420} className="h-full w-full" />
                  </picture>
                ))}
              </div>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}

/** Light-surface section wrapper with label + H2, matching the AI page's section rhythm. */
export function ServicesSection({
  id,
  label,
  title,
  description,
  width = "max-w-6xl",
  first = false,
  backgroundImage,
  white = false,
  action,
  children,
}: {
  id: string;
  label: string;
  title: string;
  description?: string;
  width?: string;
  /** The first section after the hero has no top border. */
  first?: boolean;
  /** Optional muted, full-bleed photo behind the section (both themes). */
  backgroundImage?: string;
  /** A rounded white card on the page surface (the homepage pattern) instead of the flat page surface. */
  white?: boolean;
  /** Optional control in the header's top-right corner (e.g. slider arrows). */
  action?: ReactNode;
  children: ReactNode;
}) {
  const section = (
    <section
      className={`${first || white ? "" : "border-t border-hairline-light "}${backgroundImage || white ? "relative isolate overflow-clip " : ""}${white ? "rounded-section bg-canvas" : "bg-light-surface"} py-8 sm:py-14 lg:py-20`}
      aria-labelledby={id}
    >
      {backgroundImage && (
        <>
          <div
            aria-hidden
            className="-z-10 absolute inset-0 scale-105 bg-cover bg-center blur-[3px] dark:brightness-[0.55] dark:saturate-50"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div aria-hidden className="-z-10 absolute inset-0 bg-page/82" />
        </>
      )}
      <div className={`mx-auto ${width} px-6 lg:px-10`}>
        <Reveal className={action ? "relative" : ""}>
          {action && <div className="absolute right-0 top-0">{action}</div>}
          <SectionLabel>{label}</SectionLabel>
          <SectionTitle as="h2" id={id} className="max-w-xl max-sm:text-[22px]">
            {title}
          </SectionTitle>
          {description && <SectionDescription className="mt-3 max-w-2xl max-sm:text-[14px] sm:mt-4">{description}</SectionDescription>}
        </Reveal>
        {children}
      </div>
    </section>
  );
  // white sections are the homepage's rounded card on the page surface
  return white ? <div className="bg-light-surface p-3 sm:p-4">{section}</div> : section;
}

/** Grid of service cards (icon, title, summary, link) — the AI page's "What's included" card. */
export function ServiceCardGrid({ services, columns = "sm:grid-cols-2 lg:grid-cols-3" }: { services: Service[]; columns?: string }) {
  return (
    <div className={`mt-6 grid gap-3 sm:mt-10 sm:gap-5 ${columns}`}>
      {services.map((svc, i) => (
        <Reveal key={svc.slug} delay={i * 70}>
          <Link
            href={servicePath(svc.slug)}
            className="group flex h-full flex-col rounded-2xl border border-hairline-light bg-light-raised p-4 transition-colors duration-300 hover:border-aurora-violet/40 sm:p-6"
          >
            <div className="flex items-center justify-between">
              {hasServiceIllustration(svc.slug) ? (
                <ServiceIllustration slug={svc.slug} className="-ml-0.5 h-[44px] w-[52px] transition-transform sm:h-[64px] sm:w-[76px] duration-300 group-hover:-translate-y-0.5" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline-light text-ink-dim transition-colors duration-300 sm:h-10 sm:w-10 group-hover:border-aurora-violet/50 group-hover:text-aurora-violet">
                  <Icon name={svc.icon} size={17} />
                </span>
              )}
              <ArrowUpRight size={15} strokeWidth={1.75} className="self-start text-ink-faint transition-colors group-hover:text-aurora-violet" />
            </div>
            <h3 className="mt-3 font-urbanist text-[16px] font-bold leading-snug text-ink sm:mt-4 sm:text-[18px]">{svc.title}</h3>
            <p className="mt-1.5 flex-1 font-urbanist text-[14px] sm:mt-2 sm:text-[13.5px] leading-relaxed text-ink-dim">{svc.summary}</p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/** Closing "Book a Call" band — the AI page's final CTA card. */
export function BookCallCta({
  title,
  description,
  secondary = { label: "See all services", href: "/services" },
  image,
  bleed = false,
}: {
  title: string;
  description: string;
  secondary?: CtaLink;
  /** A photo beside the words (split layout); without one the centred card stays. */
  image?: string;
  /** The photo runs out to the card's right edge (from lg), not only to the content container. */
  bleed?: boolean;
}) {
  if (image) return <SplitCta title={title} description={description} secondary={secondary} image={image} bleed={bleed} />;
  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <Reveal>
        <div className="relative overflow-hidden rounded-section border border-hairline-light bg-canvas px-6 py-14 text-center sm:px-12 lg:px-16 lg:py-20">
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
              {title}
            </SectionTitle>
            <SectionDescription className="mx-auto mt-4 max-w-xl">{description}</SectionDescription>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
              >
                Book a Call
                <ArrowRight size={15} strokeWidth={1.75} />
              </Link>
              <Link
                href={secondary.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
              >
                {secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/** What happens after someone books (the page's own words: discovery call, then a written scope). */
const CALL_STEPS = ["Share your goals on a short call", "Get a written scope with its assumptions", "Agree the next steps together"];

/** The call to action with a photo (owner, 13 Dec 2026): words on the left, the photo on the right with the real figures. */
function SplitCta({ title, description, secondary, image, bleed }: { title: string; description: string; secondary: CtaLink; image: string; bleed: boolean }) {
  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <Reveal>
        <div className="relative overflow-hidden rounded-section border border-hairline-light bg-canvas">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "url(/media/hex-pattern-tile.svg)", backgroundSize: "112px 194px" }}
          />
          {/* the words and photo sit in the page's content container, lined up with the sections above (owner, 13 Dec 2026) */}
          <div className={`${bleed ? "" : "relative "}mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:px-10`}>
            <div className="relative px-6 py-12 sm:px-12 lg:px-0 lg:py-16 lg:pr-10">
            <SectionEyebrow>Next step</SectionEyebrow>
            <SectionTitle size="lg" className="max-w-xl text-balance">
              {title}
            </SectionTitle>
            <SectionDescription className="mt-4 max-w-lg">{description}</SectionDescription>
            <ul className="mt-7 space-y-3">
              {CALL_STEPS.map((step) => (
                <li key={step} className="flex items-center gap-3 font-urbanist text-[15px] text-ink">
                  <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-text">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
              >
                Book a Call
                <ArrowRight size={15} strokeWidth={1.75} />
              </Link>
              <Link
                href={secondary.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
              >
                {secondary.label}
              </Link>
            </div>
          </div>
            <div className={`relative min-h-[300px] p-3 sm:min-h-[380px] lg:min-h-0 ${bleed ? "lg:static lg:p-0" : "lg:px-0 lg:py-10"}`}>
            {/* left edge = (100% − m)/2 + 2.5rem + (m − 5rem)·0.5122 with m = min(100%,80rem), written
                simplified: the long form sends lightningcss into endless recursion and crashes `next build` */}
            <div className={`relative h-full min-h-[inherit] overflow-hidden rounded-[24px] ${bleed ? "lg:absolute lg:inset-y-3 lg:right-3 lg:left-[calc(50%_+_min(100%,80rem)*0.0122_-_0.061rem)] lg:h-auto lg:min-h-0" : ""}`}>
              <Image src={image} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,25,0.35),transparent_45%)]" />
              <dl className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-x-8 gap-y-3 rounded-2xl border border-white/60 bg-white/85 px-5 py-4 backdrop-blur-md sm:right-auto">
                <div>
                  <dt className="sr-only">Projects delivered</dt>
                  <dd className="font-urbanist text-[22px] font-bold leading-none text-[#0b0f19]">{PROJECTS_DELIVERED}</dd>
                  <dd className="mt-1 font-urbanist text-[12.5px] text-[#4b5263]">Projects delivered</dd>
                </div>
                <div>
                  <dt className="sr-only">Countries served</dt>
                  <dd className="font-urbanist text-[22px] font-bold leading-none text-[#0b0f19]">{COUNTRIES_SERVED}</dd>
                  <dd className="mt-1 font-urbanist text-[12.5px] text-[#4b5263]">Countries served</dd>
                </div>
              </dl>
            </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
