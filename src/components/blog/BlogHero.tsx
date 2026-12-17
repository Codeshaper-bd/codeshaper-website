import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import Reveal from "@/components/system/Reveal";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import FirstSentence from "@/components/system/FirstSentence";

/**
 * Same floating-card treatment as the homepage Hero (bg-light-surface
 * frame + rounded-[32px] canvas card) rather than a flat full-bleed
 * section — the fixed header floats on top of this card the same way
 * it floats on top of the homepage Hero, so the card's own top padding
 * (not the outer frame) is what clears it.
 */
/** Real numbers only, counted from the posts. */
function facts() {
  const latest = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date))[0];
  const topics = new Set(BLOG_POSTS.map((p) => p.topic)).size;
  const out = [`${BLOG_POSTS.length} articles`, `${topics} topics`];
  if (latest) out.push(`Updated ${new Date(latest.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`);
  return out;
}

export default function BlogHero() {
  return (
    <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
      <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] sm:rounded-b-[32px] bg-canvas px-6 pb-14 pt-32 lg:px-10 lg:pb-16 lg:pt-36">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-[1200px] [&>*]:max-w-3xl">
          <div className="flex">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
          </div>
          <Reveal>
            <SectionEyebrow className="w-fit">Blog</SectionEyebrow>
            <SectionTitle as="h1" size="lg" className="max-w-3xl">
              Product, engineering, and AI insights for teams shipping real software
            </SectionTitle>
            <SectionDescription className="mt-5 max-w-2xl">
              <FirstSentence>
                Practical articles on UX/UI, SaaS engineering, commerce, automation, and delivery — written from what
                we build every week.
              </FirstSentence>
            </SectionDescription>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
              <Link
                href="#browse"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
              >
                Browse articles
                <ArrowDown size={15} strokeWidth={1.75} aria-hidden />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-hairline-light bg-card/60 px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim backdrop-blur-sm transition-colors hover:border-ink-faint hover:text-ink"
              >
                Book a Call
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap items-center gap-x-5 max-sm:hidden gap-y-2 font-urbanist text-[13px] font-medium text-ink-dim">
              {facts().map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span aria-hidden className="h-1 w-1 rounded-full bg-[#4f46e5]" />
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
