import type { ReactNode } from "react";
import SiteShell from "@/components/system/SiteShell";
import JsonLd from "@/components/system/JsonLd";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import BlogFaqAccordion from "@/components/blog/BlogFaqAccordion";
import ContactForm from "@/components/sections/ContactForm";
import { breadcrumbJsonLd } from "@/components/services/ServicePageParts";
import IndustryHero from "@/components/industries/IndustryHero";
import IndustryProof from "@/components/industries/IndustryProof";
import IndustryContactNote from "@/components/industries/IndustryContactNote";
import StoryCost from "./StoryCost";
import StoryBuild from "./StoryBuild";
import StoryFlow from "./StoryFlow";
import StoryValue from "./StoryValue";
import StoryPlan from "./StoryPlan";
import StoryTrust from "./StoryTrust";
import StorySegments from "./StorySegments";
import { surface } from "./surface";
import { SITE_URL } from "@/lib/site";
import { slugFromHref, type IndustryLink } from "@/lib/navigation";
import { industryPageShared, type Detail } from "@/lib/details";
import { storyAnswer, storyModules, type StoryPage, type StorySection } from "@/lib/industryStory";

/**
 * An industry page built from an ordered list of sections (CMS › Industries ›
 * Page sections). Hero and client logos always come first; after them white
 * cards and light sections alternate by position, so adding, removing or
 * moving a section never breaks the rhythm. Empty sections are skipped.
 */
export default function IndustryStoryPage({ industry: ind, story, detail }: { industry: IndustryLink; story: StoryPage; detail: Detail }) {
  const slug = slugFromHref(ind.href);
  const name = ind.label.toLowerCase();
  const answer = storyAnswer(story);
  const modules = storyModules(story);
  const faqs = story.faqs.length ? story.faqs : (detail.faqs ?? []);
  const schemaFaqs = [...(answer ? [{ q: answer.question, a: answer.text }] : []), ...faqs];
  const phases = industryPageShared().phases;

  const render = (sec: StorySection, card: boolean): ReactNode => {
    const k = sec.type;
    switch (sec.type) {
      case "cost":
        return <StoryCost key={k} card={card} section={sec} modules={modules} />;
      case "segments":
        return sec.items.length ? <StorySegments key={k} card={card} section={sec} modules={modules} /> : null;
      case "build":
        return sec.modules.length ? <StoryBuild key={k} card={card} section={sec} industry={name} /> : null;
      case "flow":
        return sec.steps.length ? <StoryFlow key={k} card={card} section={sec} /> : null;
      case "value":
        return <StoryValue key={k} card={card} section={sec} />;
      case "plan":
        return <StoryPlan key={k} card={card} section={sec} shared={phases} />;
      case "trust":
        return <StoryTrust key={k} card={card} section={sec} />;
      case "proof":
        return <IndustryProof key={k} card={card} title={sec.title} caseSlug={detail.caseStudies?.[0]} picked={detail.reviews} />;
      case "faq": {
        if (!faqs.length) return null;
        const s = surface(card);
        return (
          <div key={k} className={s.outer}>
            <section aria-labelledby="faq-heading" className={`theme-light ${s.inner}`}>
              <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-10">
                <div>
                  <SectionEyebrow>FAQ</SectionEyebrow>
                  <SectionTitle id="faq-heading" className="text-balance">
                    {sec.title || `AI in ${name}: common questions.`}
                  </SectionTitle>
                </div>
                <BlogFaqAccordion faqs={faqs} />
              </div>
            </section>
          </div>
        );
      }
      case "cta": {
        const s = surface(card);
        return (
          <div key={k} className={s.outer}>
            <section aria-labelledby="story-cta-heading" className={`theme-light ${s.inner}`}>
              <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
                <div>
                  <SectionEyebrow>Next step</SectionEyebrow>
                  <SectionTitle id="story-cta-heading" size="lg" className="text-balance">
                    {sec.title || "Tell us the task that eats your day."}
                  </SectionTitle>
                  <IndustryContactNote />
                </div>
                <ContactForm />
              </div>
            </section>
          </div>
        );
      }
    }
  };

  // drop empty sections first, so the white/light alternation counts only what shows
  const shown = story.sections.filter((s) => render(s, true) !== null);

  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Industries", href: "/industries" }, { label: ind.label, href: ind.href }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `AI and software development for ${name}`,
          description: answer?.text ?? story.intro,
          url: `${SITE_URL}${ind.href}`,
          areaServed: "Worldwide",
          audience: { "@type": "BusinessAudience", audienceType: `${ind.label} organisations` },
          provider: { "@type": "Organization", name: "CodeShaper", url: SITE_URL },
        }}
      />
      {schemaFaqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: schemaFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}

      <div className="theme-light bg-light-surface">
        <IndustryHero
          slug={slug}
          name={ind.label}
          title={story.headline}
          intro={story.intro}
          cover={detail.image}
          secondary={shown.some((s) => s.type === "flow") ? { label: "See how it works", href: "#workflow" } : undefined}
          ctaLabel="Book a 30-minute call"
          booking=""
        />
        {/* hero and logos are light; from here white cards and light sections alternate */}
        {shown.map((s, i) => render(s, i % 2 === 0))}
      </div>
    </SiteShell>
  );
}
