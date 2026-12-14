import type { Metadata } from "next";
import { mainMeta } from "@/lib/mainPages";
import SiteShell from "@/components/system/SiteShell";
import { ServicesHero } from "@/components/services/ServicePageParts";
import { ALL_SERVICES_ART } from "@/components/services/serviceArt";
import Reveal from "@/components/system/Reveal";
import AboutTeamScene from "@/components/company/AboutTeamScene";
import AboutJourney from "@/components/company/AboutJourney";
import AboutTeam from "@/components/company/AboutTeam";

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

      {/* our journey, 2017–2026: one card per year, sliding right to left as you scroll (owner, 14 Dec 2026) */}
      <AboutJourney />

      {/* our team, from CMS › Company › Team in the dragged order (owner, 14 Dec 2026) */}
      <AboutTeam />

      {/* who we are: the owner's words on the left, an animated drawing of the team on the right (owner, 14 Dec 2026) */}
      <div className="theme-light bg-light-surface p-3 sm:p-4">
        <section className="rounded-[32px] bg-canvas px-6 py-14 lg:py-20" aria-label="Who we are">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-16">
            <Reveal className="space-y-6 font-urbanist text-[16px] leading-[1.75] text-ink-dim sm:text-[17px]">
              <p>
                CodeShaper is a creative web solutions agency dedicated to one goal: solving complex business challenges
                through intelligent technology. Founded on the values of innovation and dedication, we&rsquo;ve spent years
                mastering the art of Custom Software, AI Automation, Web &amp; Mobile Apps, and SaaS Team Augmentation. And we
                provide robust, scalable, and efficient solutions to various clients around the world.
              </p>
              <p>
                Since our start in 2017, we have evolved from a passionate group of tech enthusiasts into a global powerhouse
                of developers and designers. Whether you are a fast-growing startup or a global enterprise in the USA, Europe,
                or the Middle East, we provide the scalable tools and professional talent you need to innovate and lead in the
                digital age.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <AboutTeamScene className="mx-auto w-full max-w-[460px]" />
            </Reveal>
          </div>
        </section>
      </div>

    </SiteShell>
  );
}
