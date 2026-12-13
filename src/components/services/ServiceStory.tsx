import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import FaqAccordion from "@/components/system/FaqAccordion";
import CaseStudyCard from "@/components/case-studies/CaseStudyCard";
import RichContent from "@/components/cms/RichContent";
import { Icon } from "@/lib/icons";
import { CASE_STUDIES } from "@/lib/caseStudies";
import { REAL_REVIEWS } from "@/data/reviews";
import { MODEL_OVERVIEWS } from "@/lib/engagementContent";
import { INDUSTRIES } from "@/lib/navigation";
import { serviceStory, type Item } from "@/lib/serviceStory";
import type { Detail } from "@/lib/details";
import type { Service, ServiceGroupSlug } from "@/data/services";
import ProblemArt from "./ProblemArt";
import ProcessScroll from "./ProcessScroll";
import { BookCallCta, JsonLd, ServiceCardGrid, ServicesSection } from "./ServicePageParts";

/** the header and footer width, so every section lines up with them */
const WIDTH = "max-w-7xl";
const CARD = "h-full rounded-2xl border border-hairline-light bg-light-raised p-6";
const H3 = "font-urbanist text-[16px] font-bold text-ink";
const TEXT = "mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim";

/**
 * Everything under the hero of a service page, in one fixed order: problems,
 * deliverables, process, tech, work, ways to work, industries, testimonials,
 * FAQs, call to action. The footer comes from SiteShell.
 */
export default function ServiceStory({
  name,
  groupSlug,
  detail,
  services,
  servicesTitle,
  showServices = true,
  deliverablesImage,
  processSection,
}: {
  name: string;
  groupSlug: ServiceGroupSlug;
  detail: Detail;
  /** group pages: the group's services; service pages: related ones */
  services: Service[];
  servicesTitle: string;
  /** The flagship AI page keeps everything in one section, with no service list. */
  showServices?: boolean;
  /** Optional muted photo behind the "What We Deliver" section. */
  deliverablesImage?: string;
  /** A page's own "Our Process" section; it replaces the CMS and draft steps. */
  processSection?: { title: string; steps: Item[]; notes: (Item & { icon: string })[] };
}) {
  const story = serviceStory(groupSlug);
  const problems: Item[] = detail.problems?.length ? detail.problems.map((p) => ({ title: p, description: "" })) : story.problems;
  const deliverables = detail.deliverables?.length ? detail.deliverables : story.deliverables;
  const process = processSection?.steps ?? (detail.process?.length ? detail.process : story.process);
  const stack = detail.stack?.length ? detail.stack : story.stack;
  const faqs = detail.faqs?.length ? detail.faqs : story.faqs;

  // the work that used this name or one of these services, else all of it
  const names = new Set([name, ...services.flatMap((s) => [s.title, s.menuLabel])]);
  const matching = CASE_STUDIES.filter((c) => c.services.some((s) => names.has(s)));
  const work = matching.length ? matching : CASE_STUDIES;
  // real reviews only; those of the projects shown come first
  const shown = new Set(work.map((c) => c.slug));
  const reviews = REAL_REVIEWS.filter((r) => r.real)
    .sort((a, b) => Number(!!b.caseSlug && shown.has(b.caseSlug)) - Number(!!a.caseSlug && shown.has(a.caseSlug)))
    .slice(0, 3);

  // the flagship (a page with its own process) shows the tools first, then the process on white
  const processBlock = (
    <ServicesSection width={WIDTH} id="service-process-heading" white={!!processSection} label="Our Process" title={processSection?.title ?? "How the work runs, step by step."}>
      {/* a page's own process reads as a scroll story; the others stay as cards */}
      {processSection ? (
        <ProcessScroll steps={processSection.steps} />
      ) : (
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {process.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 60} className="h-full">
                <div className={CARD}>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-fg font-urbanist text-[13px] font-bold text-on-fg">{i + 1}</span>
                  <h3 className={`mt-4 ${H3}`}>{step.title}</h3>
                  <p className={TEXT}>{step.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      )}
      {processSection && (
        <Reveal>
          <dl className="mt-14 grid divide-y divide-hairline-light rounded-2xl border border-hairline-light bg-light-raised lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {processSection.notes.map((note) => (
              <div key={note.title} className="flex items-start gap-3.5 p-6">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-text">
                  <Icon name={note.icon} size={18} />
                </span>
                <div>
                  <dt className={H3}>{note.title}</dt>
                  <dd className={TEXT}>{note.description}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Reveal>
      )}
    </ServicesSection>
  );
  const techSection = (
    <ServicesSection width={WIDTH} id="service-tech-heading" label="Tech We Use" title="Tools we build with.">
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stack.map((cat, i) => (
          <Reveal key={cat.category} delay={(i % 4) * 60}>
            <div className={CARD}>
              <h3 className={H3}>{cat.category}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {cat.tools.map((t) => (
                  <li key={t} className="rounded-full border border-hairline-light bg-light-surface px-3 py-1.5 font-urbanist text-[13px] text-ink-dim">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </ServicesSection>
  );

  return (
    <>
      <ServicesSection width={WIDTH} id="service-problems-heading" first label="Problems We Solve" title={story.problemsTitle ?? "Where teams usually get stuck."} description={story.problemsIntro}>
        {/* six make square cards, three to a row */}
        <div className={`mt-10 grid gap-5 md:grid-cols-2 ${problems.length % 3 === 0 ? "xl:grid-cols-3" : ""}`}>
          {problems.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 70} className="h-full">
              <article className={`${CARD} flex flex-col !p-3 transition-colors hover:border-brand/40 ${p.art ? "xl:aspect-square" : ""}`}>
                {p.art && <ProblemArt name={p.art} />}
                <div className="px-3 pb-2 pt-4">
                  <span className="font-urbanist text-[13px] font-bold text-brand-text">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 font-urbanist text-[18px] font-bold leading-snug text-ink">{p.title}</h3>
                  {p.description && <p className="mt-1.5 font-urbanist text-[14px] leading-relaxed text-ink-dim">{p.description}</p>}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </ServicesSection>

      <ServicesSection
        width={WIDTH}
        id="service-deliver-heading"
        label="What We Deliver"
        title={`What you get with ${name}.`}
        description={story.deliverablesIntro}
        backgroundImage={deliverablesImage}
      >
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {deliverables.map((d, i) => (
            <Reveal key={d.title} delay={(i % 4) * 60}>
              <div className={CARD}>
                <h3 className={H3}>{d.title}</h3>
                <p className={TEXT}>{d.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
        {showServices && services.length > 0 && (
          <>
            <h3 className={`mt-14 ${H3}`}>{servicesTitle}</h3>
            <div className="-mt-4">
              <ServiceCardGrid services={services} />
            </div>
          </>
        )}
      </ServicesSection>

      {processSection ? (
        <>
          {techSection}
          {processBlock}
        </>
      ) : (
        <>
          {processBlock}
          {techSection}
        </>
      )}

      <ServicesSection width={WIDTH} id="service-work-heading" label="Featured Work" title="Proof in real builds.">
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {work.slice(0, 3).map((c, i) => (
            <Reveal key={c.slug} delay={i * 70}>
              <CaseStudyCard story={c} />
            </Reveal>
          ))}
        </div>
      </ServicesSection>

      <ServicesSection width={WIDTH} id="service-engage-heading" label="How To Work With Us" title="Pick the way that fits your stage.">
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODEL_OVERVIEWS.map((m, i) => (
            <Reveal key={m.href} delay={(i % 3) * 70}>
              <Link href={m.href} className={`${CARD} group flex flex-col transition-colors hover:border-brand/40`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline-light text-ink-dim">
                  <Icon name={m.icon} size={17} />
                </span>
                <h3 className={`mt-4 ${H3}`}>{m.label}</h3>
                <p className={`${TEXT} flex-1`}>{m.oneLiner}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-urbanist text-[13px] font-semibold text-ink">
                  {m.ctaLabel} <ArrowRight size={13} strokeWidth={2} aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </ServicesSection>

      <ServicesSection width={WIDTH} id="service-industries-heading" label="Industries We Serve" title="Built around how your industry works.">
        <ul className="mt-10 flex flex-wrap gap-2.5">
          {INDUSTRIES.map((ind) => (
            <li key={ind.href}>
              <Link href={ind.href} className="inline-flex items-center gap-2 rounded-full border border-hairline-light bg-light-raised px-4 py-2.5 font-urbanist text-[14px] font-medium text-ink-dim transition-colors hover:border-brand/40 hover:text-ink">
                <Icon name={ind.icon} size={14} />
                {ind.label}
              </Link>
            </li>
          ))}
        </ul>
      </ServicesSection>

      {reviews.length > 0 && (
        <ServicesSection width={WIDTH} id="service-reviews-heading" label="Testimonials" title="What our clients say.">
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.name} delay={i * 70}>
                <figure className={`${CARD} flex flex-col`}>
                  <blockquote className="flex-1 font-urbanist text-[15px] leading-relaxed text-ink">“{r.quote}”</blockquote>
                  <figcaption className="mt-5 font-urbanist text-[13px] text-ink-dim">
                    <span className="font-semibold text-ink">{r.name}</span>
                    <br />
                    {[r.role, r.company, r.market].filter(Boolean).join(" · ")}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </ServicesSection>
      )}

      {/* structured data only for answers written in the CMS, not the drafts */}
      {detail.faqs?.length ? (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: detail.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      ) : null}
      <FaqAccordion wide id="service-faq-heading" title={`${name} questions, answered`} items={faqs} />

      {detail.html && <RichContent html={detail.html} className={`mx-auto ${WIDTH} px-6 py-14 lg:px-10`} />}

      <BookCallCta title={detail.cta?.title ?? `Talk to us about ${name}.`} description="Tell us what you're working on. We'll scope it with you and suggest the next steps." />
    </>
  );
}
