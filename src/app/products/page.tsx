import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { mainMeta } from "@/lib/mainPages";
import { notFound } from "next/navigation";
import SiteShell from "@/components/system/SiteShell";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import Reveal from "@/components/system/Reveal";
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { BookCallCta, breadcrumbJsonLd } from "@/components/services/ServicePageParts";
import JsonLd from "@/components/system/JsonLd";
import BrandCard from "@/components/products/BrandCard";
import HeroVisual from "@/components/products/HeroVisual";
import HeroDeck from "@/components/products/HeroDeck";
import { PRODUCTS, brandLineup, soldLabel } from "@/lib/products";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import FirstSentence from "@/components/system/FirstSentence";

export const metadata: Metadata = mainMeta("products", { title: "Products", description: "Software products built and run by CodeShaper.", alternates: { canonical: "/products" } });

const BRANDS = brandLineup();
// the hero's proof: only sales figures the CMS really holds
const SOLD = PRODUCTS.flatMap((p) => (p.stats ?? []).filter((s) => /sold/i.test(s.label)).map((s) => ({ value: s.value, label: `${p.title} ${soldLabel(s.label).toLowerCase()}` })));
const PROOF = [{ value: String(BRANDS.length), label: "Products of our own" }, ...SOLD];

// the picture beside the headline: whichever of these files the owner has added.
// Looked up on each render, so a newly added file shows on refresh in development.
const heroImage = () => ["png", "webp", "jpg"].map((e) => `/media/products/hero.${e}`).find((f) => existsSync(join(process.cwd(), "public", f)));

// the deck beside the headline: every product with a screen, the best seller dealt first
const FIRST = ["Dashcode", "Acculance", "Banizo"];
const rank = (t: string) => (FIRST.includes(t) ? FIRST.indexOf(t) : FIRST.length);
const DECK = BRANDS.filter((b) => b.image).sort((a, b) => rank(a.title) - rank(b.title));

const LIST_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "CodeShaper products",
  itemListElement: BRANDS.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.title, url: b.site })),
};

/** Appears once the first product is published in the CMS. */
export default function ProductsPage() {
  if (!PRODUCTS.length) notFound();
  const hero = heroImage();
  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Products", href: "/products" }])} />
      <JsonLd data={LIST_LD} />
      <div className="theme-light">
        <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
          <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] sm:rounded-b-[32px] bg-canvas px-6 pb-16 pt-32 lg:px-10 lg:pb-20 lg:pt-36">
            <HeroBackdrop />
            {/* inside the page container, like every other page hero */}
            <div className="relative mx-auto max-w-[1200px]">
              {/* sits on the same bottom line as the figures box */}
              <div className="absolute bottom-0 right-0 hidden origin-bottom-right scale-[0.92] xl:block min-[1440px]:-right-8 min-[1440px]:scale-100">
                {hero ? <HeroVisual src={hero} /> : <HeroDeck screens={DECK} />}
              </div>
              <div className="flex"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} /></div>
              <SectionEyebrow className="mt-5 w-fit">Our brands</SectionEyebrow>
              <SectionTitle as="h1" size="lg">Software we build and run ourselves.</SectionTitle>
              <SectionDescription className="mt-5 max-w-2xl"><FirstSentence>Not only client work. These are our own products, designed, built and supported by the CodeShaper team.</FirstSentence></SectionDescription>
              {/* the figures under one hairline, short dividers between them (owner, 13 Dec 2026) */}
              <dl className="mt-10 grid max-w-3xl grid-cols-3 border-t border-fg/10 pt-7 max-sm:hidden">
                  {PROOF.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse justify-end border-fg/10 px-4 first:pl-0 sm:px-7 [&:not(:first-child)]:border-l">
                      <dt className="mt-2.5 font-urbanist text-[13px] leading-snug text-ink-dim sm:text-[14px]">{s.label}</dt>
                      <dd className="font-urbanist text-[28px] font-bold leading-none tabular-nums tracking-[-0.02em] text-ink sm:text-[34px]">{s.value}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          </section>
        </div>
        <div className="bg-light-surface">
          {/* the first brand leads full width; an odd one out at the end does too */}
          <ul className="mx-auto grid max-w-[1280px] gap-4 px-6 py-12 lg:grid-cols-2 lg:gap-6 lg:px-10 lg:py-20">
            {BRANDS.map((b, i) => {
              const wide = i === 0 || (i === BRANDS.length - 1 && BRANDS.length % 2 === 0);
              return (
                <li key={b.title} className={wide ? "lg:col-span-2" : undefined}>
                  <Reveal delay={wide ? 0 : ((i - 1) % 2) * 80} className="h-full">
                    <BrandCard brand={b} wide={wide} />
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
        <BookCallCta title="Want a product like these?" description="The team behind them can build yours. Tell us what you have in mind." secondary={{ label: "Our services", href: "/services" }} />
      </div>
    </SiteShell>
  );
}
