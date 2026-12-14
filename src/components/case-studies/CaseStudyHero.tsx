import { ServicesHero } from "@/components/services/ServicePageParts";
import ClientLogos from "@/components/sections/ClientLogos";
import { CASE_STUDIES_ART } from "@/components/services/serviceArt";

/**
 * /case-studies hero: the same structure as the service pages (shared
 * ServicesHero: breadcrumbs, title, line, two buttons, drawing on the right),
 * then the same client logo strip underneath.
 */
export default function CaseStudyHero() {
  return (
    <>
      <ServicesHero
        id="case-studies-hero-heading"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Case Studies" }]}
        title="Our recent success stories"
        intro="From first idea to live product, here is what we have shipped lately and the difference it made for the teams behind each project."
        primary={{ label: "Read the stories", href: "#browse" }}
        secondary={{ label: "Book a Call", href: "/contact" }}
        art={CASE_STUDIES_ART}
      />

      {/* client logos, the same strip as under the service and industry heroes */}
      <ClientLogos noCountries noTitle marquee />
    </>
  );
}
