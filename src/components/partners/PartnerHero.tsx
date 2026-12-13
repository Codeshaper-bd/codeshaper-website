import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import Reveal from "@/components/system/Reveal";
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { SITE } from "@/lib/siteSettings";
import { PARTNER_HERO } from "@/lib/partnerContent";
import PartnerIllustration from "./PartnerIllustration";

// years, brands and reviews: CMS › Clients & trust indicators, same fallbacks as the homepage hero
const P = SITE.proof ?? {};
const PROOF = [
  { value: P.years ?? "10+", label: "years building" },
  { value: P.brands ?? "350+", label: "brands served" },
  { value: P.reviews ?? "150+", label: "client reviews" },
];

export default function PartnerHero() {
  return (
    <div className="bg-gradient-to-b from-white from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
      <Reveal distance={0}>
        <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] bg-canvas px-6 pb-16 pt-32 sm:rounded-b-[32px] lg:px-10 lg:pb-20 lg:pt-36" aria-labelledby="partners-hero-heading">
          <HeroBackdrop />
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 xl:grid-cols-[1.05fr_0.95fr] xl:gap-14">
            <div className="max-w-3xl">
              <div className="flex">
                <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Partners" }]} />
              </div>
              <SectionEyebrow className="w-fit">{PARTNER_HERO.eyebrow}</SectionEyebrow>
              <SectionTitle as="h1" size="lg" id="partners-hero-heading">
                {PARTNER_HERO.title}
              </SectionTitle>
              <SectionDescription className="mt-5 max-w-2xl">{PARTNER_HERO.lede}</SectionDescription>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="#apply" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-urbanist text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]">
                  Apply to partner
                  <ArrowRight size={15} strokeWidth={1.75} />
                </Link>
                <Link href="#how-it-works" className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-7 py-3.5 font-urbanist text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink">
                  How it works
                </Link>
              </div>
              <ul className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-hairline-light pt-6">
                {PROOF.map((p) => (
                  <li key={p.label}>
                    <p className="font-urbanist text-xl font-bold tracking-tight text-ink">{p.value}</p>
                    <p className="text-[13px] text-ink-dim">{p.label}</p>
                  </li>
                ))}
                <li className="flex items-center gap-2.5">
                  <Image src="/media/badges/clutch-top-software-developers-auckland-2026.png" alt="Clutch Top Software Developers, Auckland 2026" width={60} height={64} style={{ width: 30, height: 32 }} className="object-contain" />
                  <span className="text-[13px] leading-tight text-ink-dim">
                    Clutch
                    <br />
                    Top developers, Auckland 2026
                  </span>
                </li>
              </ul>
            </div>
            <Reveal delay={150}>
              <PartnerIllustration className="mx-auto h-auto w-full max-w-[620px]" />
            </Reveal>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
