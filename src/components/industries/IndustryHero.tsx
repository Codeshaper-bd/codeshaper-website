import { existsSync } from "node:fs";
import { industryBannerPhoto } from "@/lib/industryPhotos";
import { join } from "node:path";
import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import ClientLogos from "@/components/sections/ClientLogos";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import FirstSentence from "@/components/system/FirstSentence";
import PhoneLabel from "@/components/system/PhoneLabel";

/**
 * The hero of every industry page (owner, 10 Dec 2026): a full photo behind
 * the page gradient, which stays thick behind the words and thins out to the
 * right (downwards on phones). The main button opens the booking window on its
 * message form. The homepage's client logos follow right under it.
 */

// where each photo's subject sits, so it survives the crop
const FOCUS: Record<string, string> = {
  ai: "90% 35%", healthcare: "90% 0%", fintech: "90% 70%", crypto: "90% 50%",
  travel: "90% 20%", "real-estate": "90% 70%", ecommerce: "90% 45%", saas: "90% 68%",
  luxury: "60% 55%", rmg: "70% 55%",
};

const MASK_CSS = `
  .industry-mask { -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 330px), transparent calc(100% - 150px)); mask-image: linear-gradient(to bottom, #000 calc(100% - 330px), transparent calc(100% - 150px)); }
  @media (min-width: 1024px) {
    .industry-mask { -webkit-mask-image: linear-gradient(to right, #000 18%, rgba(0,0,0,.96) 30%, rgba(0,0,0,.82) 42%, rgba(0,0,0,.52) 54%, rgba(0,0,0,.22) 66%, transparent 82%); mask-image: linear-gradient(to right, #000 18%, rgba(0,0,0,.96) 30%, rgba(0,0,0,.82) 42%, rgba(0,0,0,.52) 54%, rgba(0,0,0,.22) 66%, transparent 82%); }
  }
`;

/** A cover picked in the CMS, else the industry's banner in public/media/industries. */
function photoFor(slug: string, cover?: string) {
  if (cover) return cover;
  const file = industryBannerPhoto(slug);
  return existsSync(join(process.cwd(), "public", file)) ? file : undefined;
}

export default function IndustryHero({
  slug,
  name,
  eyebrow = name,
  title,
  intro,
  cover,
  ctaLabel = "Talk about your industry",
  secondary,
  booking = "message",
}: {
  slug: string;
  name: string;
  eyebrow?: string;
  title: string;
  intro: string;
  cover?: string;
  ctaLabel?: string;
  secondary?: { label: string; href: string };
  /** which side of the booking window the main button opens: "message" (form) or "" (calendar) */
  booking?: string;
}) {
  const photo = photoFor(slug, cover);
  return (
    <>
    <div className="theme-light bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
      <section
        aria-labelledby="industry-hero-heading"
        className={`page-hero relative isolate overflow-hidden rounded-b-[28px] bg-canvas pt-28 sm:rounded-b-[32px] lg:flex lg:min-h-[540px] lg:flex-col lg:justify-center lg:pb-14 lg:pt-32 ${photo ? "pb-72" : "pb-14"}`}
      >
        {photo ? (
          <>
          {/* phones: no photo, the plain hero backdrop (owner, 15 Dec 2026) */}
          <div aria-hidden className="absolute inset-0 -z-10 sm:hidden">
            <HeroBackdrop />
          </div>
          <div aria-hidden className="absolute inset-0 -z-10 max-sm:hidden">
            <style>{MASK_CSS}</style>
            {/* on phones the photo sits under the words, so faces are not cropped away */}
            <div className="absolute inset-x-0 bottom-0 h-[350px] lg:top-0 lg:h-auto">
              {/* a <picture> whose only source is for 640px+: phones (no photo there) never download it */}
              <picture>
                <source media="(min-width: 640px)" srcSet={getImageProps({ src: photo, alt: "", fill: true, sizes: "100vw" }).props.srcSet} sizes="100vw" />
                <img
                  src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: FOCUS[slug] ?? "65% 30%" }}
                />
              </picture>
            </div>
            <div className="absolute inset-0 bg-[#8f80f0]/15 mix-blend-multiply" />
            <div className="industry-mask absolute inset-0 isolate">
              <HeroBackdrop />
            </div>
            {/* keeps the menu readable over the photo */}
            <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-card via-card/75 to-transparent" />
          </div>
          </>
        ) : (
          <HeroBackdrop />
        )}
        <div className="mx-auto w-full max-w-[1200px] px-6 lg:px-10">
          <div className="max-w-xl">
            <div className="flex">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Industries", href: "/industries" }, { label: name }]} />
            </div>
            <SectionEyebrow>{eyebrow}</SectionEyebrow>
            <SectionTitle as="h1" size="lg" id="industry-hero-heading" className="text-balance">
              {title}
            </SectionTitle>
            <SectionDescription className="mt-5 !text-ink"><FirstSentence>{intro}</FirstSentence></SectionDescription>
            <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
              {/* without JavaScript it still goes to the contact page */}
              <Link href="/contact" data-booking={booking} className="inline-flex items-center gap-2 rounded-full bg-fg px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-6 sm:py-3 sm:text-sm font-semibold text-on-fg transition-colors hover:bg-fg-hover">
                <PhoneLabel>{ctaLabel}</PhoneLabel>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
              </Link>
              {secondary && (
                <a href={secondary.href} className="inline-flex items-center rounded-full border border-fg/15 bg-card/60 px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-6 sm:py-3 sm:text-sm font-semibold text-ink transition-colors hover:bg-card">
                  <PhoneLabel>{secondary.label}</PhoneLabel>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
    <ClientLogos />
    </>
  );
}
