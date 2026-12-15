import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";

/**
 * About › Our story (owner, 14 Dec 2026), right under Who We Are, after a
 * reference the owner shared: pill label, title, story paragraph, Meet the
 * Team; a real studio photo on the left on wide screens (text first when
 * stacked, owner, 14 Dec 2026) (media/studio/wall-duo.webp, the
 * same photo the homepage photo cloud uses). Title and paragraph are drafts
 * built from the site's own words (started 2017 in Dhaka): replace with the
 * owner's own story when they send it. Default-background section: the page
 * alternates default / white card (owner, 14 Dec 2026).
 */
export default function AboutOurStory() {
  return (
    <section
      className="theme-light flex min-h-[80vh] flex-col justify-center bg-light-surface px-6 py-20 lg:py-28"
      aria-labelledby="our-story-heading"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-16">
        <Reveal className="lg:order-2">
          <span className="inline-flex items-center rounded-full border border-brand-text/40 px-4 py-1.5 font-urbanist text-[13px] font-semibold text-brand-text">
            Our Story
          </span>
          <SectionTitle as="h2" id="our-story-heading" className="mt-6 max-w-2xl text-balance">
            How a small team in Dhaka grew into a <span className="text-brand-text">global partner.</span>
          </SectionTitle>
          <p className="mt-5 max-w-xl font-urbanist text-[16px] leading-[1.7] text-ink-dim sm:text-[17px]">
            Meet the team behind CodeShaper. We started in 2017 as a passionate group of developers and designers in
            Dhaka, united by one goal: solving complex business challenges through intelligent technology. Today we
            build reliable, production-ready AI and software for clients around the world — custom software, AI
            automation, web and mobile apps, and dedicated teams.
          </p>
          <div className="mt-8">
            <Link
              href="#team-heading"
              className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 font-urbanist text-sm font-semibold text-on-fg transition-colors hover:bg-fg-hover"
            >
              Meet the Team
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:order-1">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-[24px] border border-hairline-light bg-light-surface">
            <Image
              src="/media/studio/wall-duo.webp"
              alt="Two teammates beside the CodeShaper mural"
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
