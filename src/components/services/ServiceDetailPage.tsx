import SiteShell from "@/components/system/SiteShell";
import { serviceDetail, type Detail } from "@/lib/details";
import { SERVICE_GROUPS, getGroup, getService, relatedServices, servicePath, type Service } from "@/data/services";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { ServicesHero, ServicesSection, ServiceCardGrid, JsonLd, breadcrumbJsonLd } from "./ServicePageParts";
import ClientLogos from "@/components/sections/ClientLogos";
import { serviceArt } from "./serviceArt";
import ServiceStory from "./ServiceStory";

/** Every /services/<service-slug> page: the hero, then the shared story. */
export default function ServiceDetailPage({ service, detail = serviceDetail(service.slug) }: { service: Service; detail?: Detail }) {
  const group = getGroup(service.groupSlug) ?? SERVICE_GROUPS[0];
  const related = (detail.related ?? []).flatMap((s) => getService(s) ?? []);
  // six related services, two rows of three (owner, 14 Dec 2026)
  const relatedList = related.length ? related : relatedServices(service, 6);
  const path = servicePath(service.slug);
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: group.name, href: servicePath(group.slug) },
    { label: service.menuLabel, href: path },
  ];

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.metaDescription,
    category: group.name,
    url: `${SITE_URL}${path}`,
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <SiteShell>
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />

      <div className="theme-light">
        <ServicesHero
          id="service-hero-heading"
          breadcrumbs={[crumbs[0], crumbs[1], crumbs[2], { label: service.menuLabel }]}
          title={detail.headline ?? service.title}
          intro={service.summary}
          primary={{ label: "Book a Call", href: "/contact" }}
          secondary={{ label: `All ${group.name} services`, href: servicePath(group.slug) }}
          art={serviceArt(service.slug, group.slug)}
        />

        {/* client logos, the same strip as under the industry heroes */}
        <ClientLogos noCountries noTitle marquee />

        {/* related services, as cards, right after the logos (the flagship's layout) */}
        <ServicesSection first white width="max-w-7xl" id="service-related-heading" label="Related Services" title={`More from ${group.name}.`}>
          <ServiceCardGrid services={relatedList} />
        </ServicesSection>

        <ServiceStory
          name={service.menuLabel}
          groupSlug={group.slug}
          detail={detail}
          services={relatedList}
          servicesTitle={`Related services in ${group.name}`}
        />
      </div>
    </SiteShell>
  );
}
