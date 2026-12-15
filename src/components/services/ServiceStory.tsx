import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import RichContent from "@/components/cms/RichContent";
import { Icon } from "@/lib/icons";
import { MODEL_OVERVIEWS } from "@/lib/engagementContent";
import { serviceStory, type Item } from "@/lib/serviceStory";
import type { Detail } from "@/lib/details";
import type { Service, ServiceGroupSlug } from "@/data/services";
import ProblemArt from "./ProblemArt";
import SliderArrows from "@/components/system/SliderArrows";
import ProcessScroll from "./ProcessScroll";
import ToolTile from "./ToolTile";
import LazySection from "@/components/system/LazySection";
import { mainPage } from "@/lib/mainPages";
import ProductStack, { type StackProduct } from "./ProductStack";
import { PRODUCTS, brandLineup } from "@/lib/products";
import { PROJECTS_DELIVERED } from "@/lib/facts";
import { BookCallCta, ServiceCardGrid, ServicesSection } from "./ServicePageParts";

/** the header and footer width, so every section lines up with them */
const WIDTH = "max-w-7xl";
const CARD = "h-full rounded-2xl border border-hairline-light bg-light-raised p-6";
const H3 = "font-urbanist text-[16px] font-bold text-ink";
const TEXT = "mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim";

/** "How To Work With Us" bento: three across on top, then 5 + 7 columns (the last spans both on tablets). */
const BENTO_SPAN = ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-5", "sm:col-span-2 lg:col-span-7"];

/** A photo per way of working (by its page link), shown on hover (project photos; the team and desk shots are Codeshaper's own). */
const MODEL_PHOTOS: Record<string, string> = {
  "/engagement/mvp-sprint": "/media/services/wireframes.jpg",
  "/engagement/end-to-end-delivery": "/media/services/code-review.jpg",
  "/hire-dedicated-developers": "/media/studio/team-hoodies.webp",
  "/staff-augmentation": "/media/services/developer.jpg",
  "/offshore-development-center": "/media/studio/desk.webp",
};

/** A homepage section's words from the CMS (Pages › Home), so the shared sections read the same here. */
function homeSectionCopy(key: string) {
  const copy = (mainPage("home").sections as { key: string; copy?: unknown }[] | undefined)?.find((x) => x.key === key)?.copy;
  return copy ? { copy } : undefined;
}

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
  // every service page follows the flagship AI page's design (owner, 14 Dec 2026)
  showServices = false,
  // Unsplash photo-1519389950473-47ba0277781c (free Unsplash licence)
  deliverablesImage = "/media/services/what-we-deliver-bg.jpg",
  processSection,
  flatSections = true,
  // Unsplash photo-1600880292203-757bb62b4baf (free Unsplash licence)
  ctaImage = "/media/services/talk-to-us.jpg",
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
  /** FAQ on the page surface, full width, instead of a rounded card. */
  flatSections?: boolean;
  /** A photo beside the closing call to action. */
  ctaImage?: string;
}) {
  const story = serviceStory(groupSlug);
  const problems: Item[] = detail.problems?.length ? detail.problems.map((p) => ({ title: p, description: "" })) : story.problems;
  const deliverables = detail.deliverables?.length ? detail.deliverables : story.deliverables;
  const process = processSection?.steps ?? (detail.process?.length ? detail.process : story.process);
  // the process as a scroll story with notes; a page can pass its own (the flagship does)
  const proc = processSection ?? { title: story.processTitle ?? "How the work runs, step by step.", steps: process, notes: story.processNotes ?? [] };
  const stack = detail.stack?.length ? detail.stack : story.stack;

  // every product in the line-up, with the CMS features where there are any
  const products: StackProduct[] = brandLineup().map((b) => {
    const cms = PRODUCTS.find((x) => x.title.toLowerCase() === b.title.toLowerCase());
    const points = cms?.features?.map((f) => f.title).filter(Boolean) ?? [];
    return { title: b.title, site: b.site, kind: b.kind, accent: b.accent, mark: b.mark, image: b.image, line: b.line, stage: b.stage, tags: b.tags ?? [], points, stats: b.stats };
  });


  // the tools first, then the process on white (the flagship's order)
  const processBlock = (
    <ServicesSection width={WIDTH} id="service-process-heading" white label="Our Process" title={proc.title}>
      <ProcessScroll steps={proc.steps} />
      {proc.notes.length > 0 && (
        // owner, 13 Dec 2026: a soft lavender-to-peach banner (owner's reference), photo on the left
        <Reveal>
          <div className="mt-14 grid gap-6 rounded-[24px] border border-hairline-light bg-[linear-gradient(100deg,#e6e2ff_0%,#efe8fb_45%,#fbe6ee_75%,#ffe1d6_100%)] p-3 sm:p-4 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-10 dark:bg-[linear-gradient(100deg,#1e1b3a_0%,#1b1828_55%,#2a1b24_100%)]">
            <div className="relative min-h-[200px] overflow-hidden rounded-2xl bg-[#140f2e] lg:min-h-0">
              <Image src="/media/services/planning.jpg" alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover opacity-90" />
            </div>
            <dl className="grid content-center divide-y divide-fg/[0.08] px-2 pb-3 sm:px-3 lg:py-4 lg:pl-0 lg:pr-8">
              {proc.notes.map((note) => (
                <div key={note.title} className="flex items-start gap-4 py-5 first:pt-2 last:pb-2">
                  <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-fg/[0.06] bg-light-raised/80 text-brand-text shadow-[0_1px_2px_rgba(16,15,26,0.06)]">
                    <Icon name={note.icon} size={19} />
                  </span>
                  <div>
                    <dt className="font-urbanist text-[18px] font-bold leading-snug text-ink">{note.title}</dt>
                    <dd className="mt-1 font-urbanist text-[15px] leading-relaxed text-ink-dim">{note.description}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      )}
    </ServicesSection>
  );
  const techSection = (
    <ServicesSection width={WIDTH} id="service-tech-heading" label="Tech We Use" title="Tools we build with.">
      {/* every tool as a square-cornered tile with its real mark (owner, 13 Dec 2026) */}
      <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {stack.flatMap((cat) => cat.tools.map((t) => ({ t, category: cat.category }))).map(({ t, category }, i) => (
          <li key={`${category}-${t}`}>
            <Reveal delay={(i % 4) * 60} className="h-full">
              <ToolTile name={t} category={category} />
            </Reveal>
          </li>
        ))}
      </ul>
    </ServicesSection>
  );

  return (
    <>
      <ServicesSection width={WIDTH} id="service-problems-heading" first label="Problems We Solve" title={story.problemsTitle ?? "Where teams usually get stuck."} description={story.problemsIntro}>
        {/* six make square cards, three to a row; on phones a swipe row, one card a slide, arrows at the sides (owner, 15 Dec 2026) */}
        <div className="relative">
        <SliderArrows edges target="service-problems-row" label="problem" className="sm:hidden" />
        <div id="service-problems-row" className={`no-scrollbar mt-6 grid gap-5 max-sm:-mx-6 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:gap-6 max-sm:overflow-x-auto max-sm:scroll-px-6 max-sm:px-6 max-sm:pb-1 sm:mt-10 md:grid-cols-2 ${problems.length % 3 === 0 ? "xl:grid-cols-3" : ""}`}>
          {problems.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 70} className="h-full max-sm:w-full max-sm:shrink-0 max-sm:snap-start">
              <article className={`${CARD} flex h-full flex-col !p-3 transition-colors hover:border-brand/40 ${p.art ? "xl:aspect-square" : ""}`}>
                {p.art && <ProblemArt name={p.art} />}
                <div className="px-2 pb-1 pt-3 sm:px-3 sm:pb-2 sm:pt-4">
                  <span className="font-urbanist text-[13px] font-bold text-brand-text">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 font-urbanist text-[16px] font-bold leading-snug text-ink sm:text-[18px]">{p.title}</h3>
                  {p.description && <p className="mt-1.5 font-urbanist text-[14px] leading-relaxed text-ink-dim max-sm:line-clamp-4 max-sm:min-h-[6.5em]">{p.description}</p>}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        </div>
      </ServicesSection>

      <ServicesSection
        width={WIDTH}
        id="service-deliver-heading"
        first /* no hairline above it (owner, 15 Dec 2026) */
        label="What We Deliver"
        title={`What you get with ${name}.`}
        description={story.deliverablesIntro}
        backgroundImage={deliverablesImage}
      >
        {/* phones: a short stack, 16px apart, each next card slides up over the last, edges of the earlier ones peeking (owner, 15 Dec 2026) */}
        <div className="mt-6 grid gap-0 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {deliverables.map((d, i) => (
            <div key={d.title} className="max-sm:sticky max-sm:pb-4 max-sm:last:pb-0" style={{ top: 88 + i * 10 }}>
              <Reveal delay={(i % 4) * 60} className="sm:h-full">
                <div className={`${CARD} max-sm:h-auto max-sm:p-5 max-sm:shadow-[0_-8px_24px_-14px_rgba(11,15,25,0.22)]`}>
                  <h3 className={H3}>{d.title}</h3>
                  <p className={TEXT}>{d.description}</p>
                </div>
              </Reveal>
            </div>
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

      {techSection}
      {processBlock}

      {/* our products, in the homepage case studies design (owner, 13 Dec 2026) */}
      <ProductStack eyebrow="Featured Work" title={`${PROJECTS_DELIVERED} projects delivered globally.`} products={products} afterCard />

      <ServicesSection white width={WIDTH} id="service-engage-heading" label="How To Work With Us" title="Pick the way that fits your stage.">
        {/* bento (owner, 13 Dec 2026): three across, then 5 + 7 columns; hover shows a photo under a dark wash and the words turn white */}
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
          {MODEL_OVERVIEWS.map((m, i) => (
            <li key={m.href} className={BENTO_SPAN[i] ?? "lg:col-span-4"}>
              <Reveal delay={(i % 3) * 70} className="h-full">
                {/* data-photo: the first card always shows its photo; the rest on hover or keyboard focus */}
                <Link
                  href={m.href}
                  data-photo={i === 0 && Boolean(MODEL_PHOTOS[m.href])}
                  className="group relative isolate flex h-full min-h-[260px] flex-col overflow-hidden rounded-2xl border border-hairline-light bg-light-raised p-6 transition-colors duration-500 hover:border-transparent focus-visible:border-transparent data-[photo=true]:border-transparent lg:p-7"
                >
                  {MODEL_PHOTOS[m.href] && (
                    <span aria-hidden className={`absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[photo=true]:opacity-100`}>
                      <Image src={MODEL_PHOTOS[m.href]} alt="" fill sizes="(min-width: 1024px) 700px, (min-width: 640px) 50vw, 100vw" className={`scale-105 object-cover transition-transform duration-700 group-hover:scale-100 group-focus-visible:scale-100 group-data-[photo=true]:scale-100`} />
                      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,25,0.92)_0%,rgba(11,15,25,0.72)_45%,rgba(11,15,25,0.5)_100%)]" />
                    </span>
                  )}
                  <span className="flex items-start justify-between gap-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full border border-hairline-light text-ink-dim transition-colors duration-500 group-hover:border-white/30 group-focus-visible:border-white/30 group-data-[photo=true]:border-white/30 group-hover:text-white group-focus-visible:text-white group-data-[photo=true]:text-white`}>
                      <Icon name={m.icon} size={18} />
                    </span>
                    <span className={`rounded-full border border-hairline-light px-3 py-1 font-urbanist text-[12px] text-ink-dim transition-colors duration-500 group-hover:border-white/25 group-focus-visible:border-white/25 group-data-[photo=true]:border-white/25 group-hover:text-white/85 group-focus-visible:text-white/85 group-data-[photo=true]:text-white/85`}>
                      Starts in {m.startTime}
                    </span>
                  </span>
                  <h3 className={`mt-auto pt-10 font-urbanist text-[20px] font-bold leading-snug text-ink transition-colors duration-500 group-hover:text-white group-focus-visible:text-white group-data-[photo=true]:text-white`}>{m.label}</h3>
                  <p className={`mt-2 max-w-[46ch] font-urbanist text-[14.5px] leading-relaxed text-ink-dim transition-colors duration-500 group-hover:text-white/85 group-focus-visible:text-white/85 group-data-[photo=true]:text-white/85`}>{m.oneLiner}</p>
                  <span className={`mt-5 inline-flex items-center gap-1.5 font-urbanist text-[13px] font-semibold text-ink transition-colors duration-500 group-hover:text-white group-focus-visible:text-white group-data-[photo=true]:text-white`}>
                    {m.ctaLabel} <ArrowRight size={13} strokeWidth={2} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </ServicesSection>

      {/* the homepage's Industries and Client reviews sections, with the homepage's words (owner, 13 Dec 2026) */}
      <LazySection name="industries" props={{ ...homeSectionCopy("industries"), flat: true }} />
      <LazySection name="testimonials" props={{ ...homeSectionCopy("testimonials") }} />

      {/* the homepage's FAQ, with its words and FAQ structured data (owner, 13 Dec 2026) */}
      <LazySection name="faq" props={{ ...homeSectionCopy("faq"), flat: flatSections }} />

      {detail.html && <RichContent html={detail.html} className={`mx-auto ${WIDTH} px-6 py-14 lg:px-10`} />}

      <BookCallCta title={detail.cta?.title ?? `Talk to us about ${name}.`} description="Tell us what you're working on. We'll scope it with you and suggest the next steps." image={ctaImage} />
    </>
  );
}
