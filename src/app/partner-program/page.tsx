import type { Metadata } from "next";
import { mainMeta } from "@/lib/mainPages";
import SiteShell from "@/components/system/SiteShell";
import JsonLd from "@/components/system/JsonLd";
import FaqAccordion from "@/components/system/FaqAccordion";
import { SITE_URL } from "@/lib/site";
import { PARTNER_OWNER_INPUTS, partnerFaqs } from "@/lib/partnerContent";
import PartnerHero from "@/components/partners/PartnerHero";
import ClientLogos from "@/components/sections/ClientLogos";
import DealGlance from "@/components/partners/DealGlance";
import EarningsCalculator from "@/components/partners/EarningsCalculator";
import Programs from "@/components/partners/Programs";
import Audiences from "@/components/partners/Audiences";
import ClientsComeBack from "@/components/partners/ClientsComeBack";
import NdaProcess from "@/components/partners/NdaProcess";
import WhoHoldsWhat from "@/components/partners/WhoHoldsWhat";
import ForYourClients from "@/components/partners/ForYourClients";
import FitLists from "@/components/partners/FitLists";
import Apply from "@/components/partners/Apply";

export const metadata: Metadata = mainMeta("partner-program", {
  title: "Partner Program",
  description: "Refer clients or white-label our engineering. Terms agreed with you under NDA; rewards paid after the client pays.",
  alternates: { canonical: "/partner-program" },
});

const FAQS = partnerFaqs(PARTNER_OWNER_INPUTS);

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Partners", item: `${SITE_URL}/partner-program` },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/** Section order and backgrounds: docs/superpowers/specs/2026-12-13-partner-program-design.md (D/W alternate). */
export default function PartnersPage() {
  return (
    <SiteShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />
      <JsonLd data={FAQ_JSON_LD} />
      <div className="theme-light bg-light-surface">
        <PartnerHero />
        {/* client logos, the same strip as under the service heroes (owner, 14 Dec 2026) */}
        <ClientLogos noCountries noTitle marquee />
        <DealGlance />
        <EarningsCalculator />
        <Programs />
        <Audiences />
        <ClientsComeBack />
        <NdaProcess />
        <WhoHoldsWhat />
        <ForYourClients />
        <FitLists />
        <FaqAccordion id="partners-faq-heading" title="What partners ask first" items={FAQS} />
        <Apply />
      </div>
    </SiteShell>
  );
}
