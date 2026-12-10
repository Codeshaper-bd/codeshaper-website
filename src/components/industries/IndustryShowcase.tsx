import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import IndustryHero from "@/components/industries/IndustryHero";
import IndustryAI from "@/components/industries/IndustryAI";
import JsonLd from "@/components/system/JsonLd";
import Reveal from "@/components/system/Reveal";
import BlogFaqAccordion from "@/components/blog/BlogFaqAccordion";
import { BookCallCta, breadcrumbJsonLd } from "@/components/services/ServicePageParts";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { Icon } from "@/lib/icons";
import { SITE_URL } from "@/lib/site";
import { getCaseStudyBySlug, type CaseStudy } from "@/lib/caseStudies";
import { ALL_INDUSTRIES, slugFromHref, type IndustryLink } from "@/lib/navigation";
import services from "@/content/services.json";
import type { Detail } from "@/lib/details";

/**
 * The full industry page: what goes wrong in this industry and what we do about
 * it, backed by our own work in it. Every part comes from CMS › Industries and
 * is left out when there is nothing real to put in it.
 */

// stand-in pictures are not our work, so they are never shown as if they were
const realImage = (story: CaseStudy) => (story.image && !story.image.includes("picsum.photos") ? story.image : undefined);

const WRAP = "mx-auto max-w-[1200px] px-6 lg:px-10";

function Heading({ id, label, title }: { id: string; label: string; title: string }) {
  return (
    <Reveal>
      <SectionEyebrow>{label}</SectionEyebrow>
      <SectionTitle id={id} className="max-w-2xl text-balance">
        {title}
      </SectionTitle>
    </Reveal>
  );
}

/** A white floating card, so sections alternate with the page background. */
function White({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="px-3 sm:px-4">
      <div className="rounded-[28px] bg-white py-14 sm:rounded-[32px] lg:py-20">
        <div className={WRAP}>{children}</div>
      </div>
    </section>
  );
}

export default function IndustryShowcase({ industry: ind, detail }: { industry: IndustryLink; detail: Detail }) {
  const slug = slugFromHref(ind.href);
  const name = ind.label;
  const stories = (detail.caseStudies ?? []).flatMap((s) => getCaseStudyBySlug(s) ?? []);
  const reviews = detail.reviews ?? [];
  const related = (detail.related ?? []).flatMap((s) => services.groups.find((g) => g.slug === s) ?? []);

  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Industries", href: "/industries" }, { label: name, href: ind.href }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `${name} software and website development`,
          serviceType: "Software and website development",
          description: ind.summary,
          url: `${SITE_URL}${ind.href}`,
          areaServed: "Worldwide",
          audience: { "@type": "BusinessAudience", audienceType: `${name} companies` },
          provider: { "@type": "Organization", name: "CodeShaper", url: SITE_URL },
        }}
      />
      {detail.faqs && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: detail.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      )}
      <div className="theme-light bg-light-surface">
        <IndustryHero slug={slug} name={name} title={detail.headline ?? name} intro={ind.summary} cover={detail.image} secondary={stories.length > 0 ? { label: "See our work", href: "#work" } : undefined} />

        <White id="problems-heading">
          <Heading id="problems-heading" label="The problems" title="What goes wrong, and what we do about it." />
          <div className="mt-10 overflow-hidden rounded-xl border border-[#0b0f19]/10">
            <div aria-hidden className="hidden grid-cols-[0.8fr_1.2fr] gap-8 border-b border-[#0b0f19]/10 bg-light-surface px-7 py-3 font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-dim md:grid">
              <span>The problem</span>
              <span>What we do</span>
            </div>
            <dl className="divide-y divide-[#0b0f19]/10">
              {detail.problemSolutions!.map((p) => (
                <div key={p.problem} className="grid gap-2 px-5 py-5 md:grid-cols-[0.8fr_1.2fr] md:gap-8 md:px-7">
                  <dt className="font-urbanist text-[16px] font-bold leading-snug text-ink">{p.problem}</dt>
                  <dd className="font-urbanist text-[15px] leading-relaxed text-ink-dim">{p.solution}</dd>
                </div>
              ))}
            </dl>
          </div>
        </White>

        <IndustryAI slug={slug} name={name} />

        {stories.length > 0 && (
          <section id="work" aria-labelledby="work-heading" className="scroll-mt-24 py-14 lg:py-20">
            <div className={WRAP}>
              <Heading id="work-heading" label="Our work" title={`Our work in ${name.toLowerCase()}.`} />
              <div className="mt-10 grid gap-5">
                {stories.map((s) => {
                  const img = realImage(s);
                  const review = reviews.find((r) => r.caseSlug === s.slug);
                  return (
                    <Reveal key={s.slug}>
                      <article className={`grid overflow-hidden rounded-xl border border-[#0b0f19]/10 bg-white ${img ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
                        {img && (
                          <div className="relative min-h-[240px] bg-light-surface">
                            <Image src={img} alt={s.imageAlt ?? `${s.project} screen`} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-top" />
                          </div>
                        )}
                        <div className="p-6 sm:p-9">
                          <p className="font-urbanist text-[12.5px] font-semibold text-ink-dim">{[s.industry, s.market].filter(Boolean).join(" · ")}</p>
                          <h3 className="mt-3 font-urbanist text-[24px] font-bold leading-tight tracking-[-0.02em] text-ink">{s.project}</h3>
                          <p className="mt-3 max-w-xl font-urbanist text-[15px] leading-relaxed text-ink-dim">{s.headline}</p>
                          {review && (
                            <figure className="mt-6 border-l-2 border-[#0b0f19]/15 pl-4">
                              <blockquote className="font-urbanist text-[15px] font-medium leading-relaxed text-ink">&ldquo;{review.quote}&rdquo;</blockquote>
                              <figcaption className="mt-2 font-urbanist text-[13px] text-ink-dim">{[review.name, review.role].filter(Boolean).join(", ")}</figcaption>
                            </figure>
                          )}
                          <Link href={`/case-studies/${s.slug}`} className="group mt-7 inline-flex items-center gap-2 font-urbanist text-[14px] font-semibold text-ink">
                            Read the case study
                            <span className="sr-only">: {s.project}</span>
                            <ArrowRight size={15} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {detail.useCases && (
          <White id="build-heading">
            <Heading id="build-heading" label="What we build" title={`What we build for ${name.toLowerCase()}.`} />
            <ul className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {detail.useCases.map((c) => (
                <li key={c.title} className="border-t border-[#0b0f19]/10 pt-6">
                  <span aria-hidden className="text-ink">
                    <Icon name={c.icon} size={22} />
                  </span>
                  <h3 className="mt-4 font-urbanist text-[17px] font-bold text-ink">{c.title}</h3>
                  <p className="mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim">{c.description}</p>
                </li>
              ))}
            </ul>
            {related.length > 0 && (
              <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-[#0b0f19]/10 pt-8">
                <p className="mr-2 font-urbanist text-[14px] font-semibold text-ink">Services we use here</p>
                {related.map((g) => (
                  <Link key={g.slug} href={`/services/${g.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#0b0f19]/12 px-4 py-2 font-urbanist text-[13.5px] text-ink transition-colors hover:bg-light-surface">
                    {g.name}
                    <ArrowUpRight size={13} aria-hidden className="text-ink-dim" />
                  </Link>
                ))}
              </div>
            )}
          </White>
        )}

        {detail.process && (
          <section aria-labelledby="process-heading" className="py-14 lg:py-20">
            <div className={WRAP}>
              <Heading id="process-heading" label="How it works" title="From first call to live, in four steps." />
              <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {detail.process.map((s) => (
                  <li key={s.title} className="rounded-xl border border-[#0b0f19]/10 bg-white p-6">
                    <span className="font-urbanist text-[13px] font-bold tabular-nums text-ink-dim">{s.n.padStart(2, "0")}</span>
                    <h3 className="mt-3 font-urbanist text-[17px] font-bold text-ink">{s.title}</h3>
                    <p className="mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim">{s.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {detail.faqs && (
          <White id="faq-heading">
            <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
              <Heading id="faq-heading" label="FAQ" title="Questions we get asked." />
              <BlogFaqAccordion faqs={detail.faqs} />
            </div>
          </White>
        )}

        <div className="pt-6">
          <BookCallCta title={`Planning something in ${name.toLowerCase()}?`} description="Tell us what you are building and we will tell you honestly how we would approach it." secondary={{ label: "All case studies", href: "/case-studies" }} />
        </div>

        <nav aria-label="Other industries" className={`py-10 ${WRAP}`}>
          <p className="font-urbanist text-[11px] font-medium uppercase tracking-[0.2em] text-ink-dim">Other industries</p>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {ALL_INDUSTRIES.filter((i) => i.href !== ind.href).map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="inline-flex rounded-full border border-[#0b0f19]/10 bg-white px-4 py-2 font-urbanist text-[13.5px] text-ink transition-colors hover:border-[#0b0f19]/25">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </SiteShell>
  );
}
