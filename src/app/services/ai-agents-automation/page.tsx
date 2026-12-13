import type { Metadata } from "next";
import SiteShell from "@/components/system/SiteShell";
import { ServicesHero, JsonLd, breadcrumbJsonLd } from "@/components/services/ServicePageParts";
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

export default function AiAgentsAutomationPage() {
  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd(CRUMBS)} />

      <div className="theme-light">
        {/* 1. Hero */}
        <ServicesHero
          id="ai-hero-heading"
          breadcrumbs={[CRUMBS[0], CRUMBS[1], { label: GROUP.name }]}
          icon={GROUP.icon}
          eyebrow="Services"
          title={GROUP.name}
          intro={GROUP.focus}
          primary={{ label: "Book a Call", href: "/contact" }}
          secondary={{ label: "See all services", href: "/services" }}
        />

        {/* the same sections as every service page */}
        <ServiceStory name={GROUP.name} groupSlug={GROUP.slug} detail={serviceDetail(GROUP.slug)} services={servicesInGroup(GROUP.slug)} servicesTitle={`${GROUP.name} services`} />
      </div>
    </SiteShell>
  );
}
