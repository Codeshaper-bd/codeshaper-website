import type { Metadata } from "next";
import SiteShell from "@/components/system/SiteShell";
import { ServicesHero, ServicesSection, ServiceCardGrid, JsonLd, breadcrumbJsonLd } from "@/components/services/ServicePageParts";
import ClientLogos from "@/components/sections/ClientLogos";
import { serviceArt } from "@/components/services/serviceArt";
import ServiceStory from "@/components/services/ServiceStory";
import { serviceDetail } from "@/lib/details";
import { getGroup, servicesInGroup, servicePath } from "@/data/services";
import { pageMetadata } from "@/lib/pageMetadata";

/**
 * Flagship group page for AI Agents & Automation: its own static route, the
 * same sections as every service page (components/services/ServiceStory).
 * /services/ai 301-redirects here (next.config.ts).
 */
const GROUP = getGroup("ai-agents-automation")!;
const PATH = servicePath(GROUP.slug);

export const metadata: Metadata = pageMetadata({ title: GROUP.metaTitle, description: GROUP.metaDescription, path: PATH });

const CRUMBS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: GROUP.name, href: PATH },
];

/** The owner's own process for this page (13 Dec 2026). */
const PROCESS = {
  title: "A clear process with fast feedback loops.",
  steps: [
    { title: "Discovery & alignment", description: "Goals, users, constraints, current issues, and success metrics." },
    { title: "Flows & structure", description: "User flows, IA, and wireframes for critical journeys." },
    { title: "Visual direction & UI system", description: "Typography, spacing, components, and visual language aligned to the brand and usability." },
    { title: "High-fidelity design & prototype", description: "Key screens, interactions, states, responsive behavior, and a clickable prototype." },
    { title: "Review cycles", description: "Structured review rounds with clear decisions and an iteration plan." },
    { title: "Handoff & build support", description: "Dev specs, notes, and collaboration during implementation." },
  ],
  notes: [
    { icon: "calendar-days", title: "Typical timeline", description: "1–3 weeks (small scope), 3–6 weeks (full product areas)" },
    { icon: "message-square", title: "Review cadence", description: "Async reviews + weekly walkthroughs (or as needed)" },
    { icon: "clipboard-list", title: "What we need to start", description: "Product brief (or a call), key flows, brand references (if any), and access to existing designs if available" },
  ],
};

export default function AiAgentsAutomationPage() {
  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd(CRUMBS)} />

      <div className="theme-light">
        {/* 1. Hero */}
        <ServicesHero
          id="ai-hero-heading"
          breadcrumbs={[CRUMBS[0], CRUMBS[1], { label: GROUP.name }]}
          title={GROUP.name}
          intro={`${GROUP.focus} Agents and workflows connect to your tools, with human approval where it matters.`}
          primary={{ label: "Book a Call", href: "/contact" }}
          secondary={{ label: "See all services", href: "/services" }}
          art={serviceArt(GROUP.slug)}
        />

        {/* client logos, the same strip as under the industry heroes */}
        <ClientLogos noCountries noTitle marquee />

        {/* the group's services, as cards, right after the logos */}
        <ServicesSection
          white
          width="max-w-7xl"
          id="ai-services-heading"
          label="Our Services"
          title="AI agents and automation for the work that slows you down."
          description="From the first roadmap to agents running in production, we build AI that plugs into the tools your team already uses, with a person in the loop where it matters."
        >
          <ServiceCardGrid services={servicesInGroup(GROUP.slug)} />
        </ServicesSection>

        {/* the same sections as every service page; the flagship's deliverables
            sit in one section (no separate service list), over a muted photo
            (Unsplash photo-1519389950473-47ba0277781c, free Unsplash licence) */}
        <ServiceStory
          name={GROUP.name}
          groupSlug={GROUP.slug}
          detail={serviceDetail(GROUP.slug)}
          services={servicesInGroup(GROUP.slug)}
          servicesTitle={`${GROUP.name} services`}
          showServices={false}
          deliverablesImage="/media/services/what-we-deliver-bg.jpg"
          processSection={PROCESS}
        />
      </div>
    </SiteShell>
  );
}
