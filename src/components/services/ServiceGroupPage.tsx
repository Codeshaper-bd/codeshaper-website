import SiteShell from "@/components/system/SiteShell";
import { serviceDetail, type Detail } from "@/lib/details";
import { servicesInGroup, servicePath, type ServiceGroup } from "@/data/services";
import { ServicesHero, ServicesSection, ServiceCardGrid, JsonLd, breadcrumbJsonLd } from "./ServicePageParts";
import ClientLogos from "@/components/sections/ClientLogos";
import { serviceArt } from "./serviceArt";
import ServiceStory from "./ServiceStory";

/** Services left out of a group page's "Our Services" cards (owner, 14 Dec 2026); they keep their own page and menu entry. */
const HIDDEN_ON_GROUP_PAGE: Record<string, string[]> = {
  "ai-software-development": ["generative-ai-development"],
};

/**
 * Group page (/services/<group-slug>): the hero with the group name and focus
 * line, then the shared story with every service of the group.
 */
export default function ServiceGroupPage({ group, detail = serviceDetail(group.slug) }: { group: ServiceGroup; detail?: Detail }) {
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: group.name, href: servicePath(group.slug) },
  ];

  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />

      <div className="theme-light">
        <ServicesHero
          id="group-hero-heading"
          breadcrumbs={[crumbs[0], crumbs[1], { label: group.name }]}
          title={detail.headline ?? group.name}
          intro={group.focus}
          primary={{ label: "Book a Call", href: "/contact" }}
          secondary={{ label: "See all services", href: "/services" }}
          art={serviceArt(group.slug)}
        />

        {/* client logos, the same strip as under the industry heroes */}
        <ClientLogos noCountries noTitle marquee />

        {/* the group's services, as cards, right after the logos (the flagship's layout) */}
        <ServicesSection first white width="max-w-7xl" id="group-services-heading" label="Our Services" title={`${group.name} services.`}>
          <ServiceCardGrid services={servicesInGroup(group.slug).filter((svc) => !HIDDEN_ON_GROUP_PAGE[group.slug]?.includes(svc.slug))} />
        </ServicesSection>

        <ServiceStory name={group.name} groupSlug={group.slug} detail={detail} services={servicesInGroup(group.slug)} servicesTitle={`${group.name} services`} />
      </div>
    </SiteShell>
  );
}
