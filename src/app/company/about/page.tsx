import type { Metadata } from "next";
import { mainMeta, mainPage } from "@/lib/mainPages";
import SiteShell from "@/components/system/SiteShell";
import { ServicesHero } from "@/components/services/ServicePageParts";
import { ALL_SERVICES_ART } from "@/components/services/serviceArt";
import AboutJourney from "@/components/company/AboutJourney";
import AboutTeam from "@/components/company/AboutTeam";
import AboutWhoWeAre from "@/components/company/AboutWhoWeAre";
import AboutOurStory from "@/components/company/AboutOurStory";
import AboutGallery from "@/components/company/AboutGallery";
import ReviewMarquee from "@/components/engagement/ReviewMarquee";
import FAQ from "@/components/sections/FAQ";

/** A homepage section's words from the CMS (Pages › Home), so the shared sections read the same here (as on /services and /engagement/mvp-sprint). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function homeSectionCopy(key: string): { copy?: any } {
  const copy = (mainPage("home").sections as { key: string; copy?: unknown }[] | undefined)?.find((x) => x.key === key)?.copy;
  return copy ? { copy } : {};
}

export const metadata: Metadata = mainMeta("about", {
  title: "About",
  description:
    "CodeShaper is an AI engineering & software development company building reliable, production-ready AI and software that integrates with your existing tools.",
  alternates: { canonical: "/company/about" },
});

export default function AboutPage() {
  return (
    <SiteShell>
      {/* hero: the MVP Sprint page's hero (owner, 14 Dec 2026) */}
      <ServicesHero
        id="about-hero-heading"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Company" }, { label: "About" }]}
        title="AI engineering & software development, under one roof."
        intro="CodeShaper is an AI engineering & software development company. We build reliable, production-ready AI and software systems that integrate with the tools you already use — with human approval, logging, testing, and monitoring built in, and a clean handover at the end of every engagement."
        primary={{ label: "Get free consultancy", href: "/contact" }}
        secondary={{ label: "See success stories", href: "/case-studies" }}
        art={ALL_SERVICES_ART}
      />

      {/* life at codeshaper gallery: two rows of studio photos drifting in opposite directions (owner, 14 Dec 2026) */}
      <AboutGallery />

      {/* who we are: pill label, title, Book a Call, floating device picture (owner, 14 Dec 2026) */}
      <AboutWhoWeAre />

      {/* our story: pill label, title, story paragraph, Meet the Team, real studio photo on the right (owner, 14 Dec 2026) */}
      <AboutOurStory />

      {/* our journey, 2017–2026: one card per year, sliding right to left as you scroll (owner, 14 Dec 2026) */}
      <AboutJourney />

      {/* our team, from CMS › Company › Team in the dragged order (owner, 14 Dec 2026) */}
      <AboutTeam />

      {/* client reviews: the shared two-row review marquee, default background (owner, 14 Dec 2026).
          theme-light wrapper: ReviewMarquee's tokens need it (the MVP page wraps the whole page in one) */}
      <div className="theme-light">
        <ReviewMarquee
          {...homeSectionCopy("testimonials").copy}
          className="flex min-h-[80vh] flex-col justify-center"
        />
      </div>

      {/* faq: the shared FAQ section (homepage FAQ words from the CMS), white card (owner, 14 Dec 2026) */}
      <FAQ copy={homeSectionCopy("faq").copy} className="flex min-h-[80vh] flex-col justify-center" />
    </SiteShell>
  );
}
