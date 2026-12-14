import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Target,
  Users,
  Wrench,
  Package,
  Workflow,
  Lightbulb,
  ClipboardCheck,
  MessageSquareQuote,
  Quote,
  Sparkles,
  Code2,
} from "lucide-react";
import SiteShell from "@/components/system/SiteShell";
import Breadcrumbs from "@/components/system/Breadcrumbs";
import Reveal from "@/components/system/Reveal";
import {
  SectionEyebrow,
  SectionTitle,
} from "@/components/system/SectionHeading";
import CaseStudyCard from "@/components/case-studies/CaseStudyCard";
import CaseStudyVideo from "@/components/case-studies/CaseStudyVideo";
import CaseStudiesFinalCta from "@/components/case-studies/CaseStudiesFinalCta";
import RichContent from "@/components/cms/RichContent";
import BlogFaqAccordion from "@/components/blog/BlogFaqAccordion";
import { getRelatedCaseStudies, type CaseStudy } from "@/lib/caseStudies";
import { storyDetail, videoEmbed, type StoryDetail } from "@/lib/details";
import { textSafeAccent } from "@/lib/color";
import { SITE_URL } from "@/lib/site";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import { caseStudyWash } from "@/lib/caseStudyWash";
import { heroProof, OWN_PRODUCTS } from "@/lib/caseStudyProof";
import { REAL_REVIEWS } from "@/data/reviews";
import JsonLd from "@/components/system/JsonLd";

const SNAPSHOT_ICON: Record<string, typeof Target> = {
  Industry: Target,
  Services: Wrench,
  "Engagement model": Users,
  Timeline: ClipboardCheck,
  Team: Users,
  "Tech stack": Sparkles,
  Platforms: Package,
};

/** Business/User/Engineering goals each get a distinct color + icon so the 3 cards read as different categories, not 3 identical gray boxes. */
const GOAL_GROUPS: {
  key: "business" | "user" | "engineering";
  title: string;
  icon: typeof Target;
  accent: string;
}[] = [
  { key: "business", title: "Business goals", icon: Target, accent: "#8a7bff" },
  { key: "user", title: "User goals", icon: Users, accent: "#5b9bdb" },
  {
    key: "engineering",
    title: "Engineering goals",
    icon: Code2,
    accent: "#3fae82",
  },
];

/**
 * Renders as an actual <h2> (not <p>) — this is every section's real
 * heading within the article ("Project snapshot", "The challenge",
 * etc.), just styled as a small uppercase eyebrow. As a <p>, the page
 * had no h2 at all, so the h3s inside each section (e.g. "Business
 * goals") jumped straight from h1 with nothing between — flagged by
 * Lighthouse's heading-order audit. Same classes, so no visual change.
 */
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
      {children}
    </h2>
  );
}

export default function CaseStudyArticle({
  story,
  detail = storyDetail(story.slug),
}: {
  story: CaseStudy;
  detail?: StoryDetail;
}) {
  const video = detail.video ? videoEmbed(detail.video.url) : null;
  const related = getRelatedCaseStudies(story, 3);
  const storyUrl = `${SITE_URL}/case-studies/${story.slug}`;

  const snapshot: { label: string; value: string }[] = [
    { label: "Industry", value: story.industry },
    { label: "Services", value: story.services.join(", ") },
    ...(story.engagementModel
      ? [{ label: "Engagement model", value: story.engagementModel }]
      : []),
    ...(story.timeline ? [{ label: "Timeline", value: story.timeline }] : []),
    ...(story.team ? [{ label: "Team", value: story.team }] : []),
    ...(story.tech.length
      ? [{ label: "Tech stack", value: story.tech.join(", ") }]
      : []),
    ...(story.platforms
      ? [{ label: "Platforms", value: story.platforms }]
      : []),
  ];

  const ARTICLE_JSON_LD = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: story.project,
    headline: story.headline,
    description: story.summary,
    image: story.image,
    about: story.industry,
  };

  const BREADCRUMB_JSON_LD = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Case Studies",
        item: `${SITE_URL}/case-studies`,
      },
      { "@type": "ListItem", position: 3, name: story.project, item: storyUrl },
    ],
  };

  /* hero proof: only what is real (a figure the CMS holds or the owner stated, the client's own review) */
  const figures = heroProof(story, 2);
  const reviewerPhoto = REAL_REVIEWS.find(
    (r) => r.real && r.caseSlug === story.slug && r.photo && !r.photo.startsWith("https://i.ytimg.com/"),
  )?.photo;
  // the review's first sentence, word for word (the full review stays further down the page)
  const heroQuote = story.testimonial?.quote.split(/(?<=[.!?…])\s/)[0] ?? "";

  return (
    <SiteShell>
      <div className="theme-light">
        <JsonLd data={ARTICLE_JSON_LD} />
        <JsonLd data={BREADCRUMB_JSON_LD} />

        {/* Hero: the story, the film and the proof (client, results, the client's own words) on the first screen */}
        <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
          <section className="page-hero relative isolate overflow-hidden theme-light rounded-b-[28px] sm:rounded-b-[32px] bg-canvas px-6 pb-12 pt-32 lg:px-10 lg:pb-14 lg:pt-36">
            <HeroBackdrop />
            <div className="relative mx-auto max-w-[1200px]">
              <Reveal>
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
                  <div>
                    <div className="flex">
                      <Breadcrumbs
                        items={[
                          { label: "Home", href: "/" },
                          { label: "Case Studies", href: "/case-studies" },
                          { label: story.project },
                        ]}
                      />
                    </div>
                    <p className="mt-5 font-urbanist text-[12.5px] font-semibold uppercase tracking-[0.08em] text-aurora-violet">
                      {story.industry}
                      {story.market && story.market !== "Global"
                        ? ` · ${story.market}`
                        : ""}
                    </p>
                    <h1 className="mt-3 font-urbanist text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                      {story.headline}
                    </h1>
                    <p className="mt-5 max-w-xl font-urbanist text-[16px] leading-relaxed text-ink-dim">
                      {story.summary}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-urbanist text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
                      >
                        Book a Call
                        <ArrowRight size={15} strokeWidth={1.75} />
                      </Link>
                      {story.liveUrl ? (
                        <a
                          href={story.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-7 py-3.5 font-urbanist text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
                        >
                          Visit live site
                          <ExternalLink size={14} strokeWidth={1.75} aria-hidden />
                        </a>
                      ) : (
                        <Link
                          href="/case-studies"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-7 py-3.5 font-urbanist text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
                        >
                          View Similar Stories
                        </Link>
                      )}
                    </div>
                  </div>

                  {(story.video || !story.image.startsWith("https://picsum.photos/")) && (
                    <div className="relative aspect-video overflow-hidden rounded-[24px] bg-light-surface">
                      <div
                        aria-hidden
                        className="absolute inset-0 dark:opacity-30"
                        style={{ background: caseStudyWash(story.slug) }}
                      />
                      <div className="absolute inset-[1.5%] overflow-hidden rounded-[18px] [&_img]:object-cover [&_img]:object-top [&_video]:object-cover">
                        {story.video ? (
                          <CaseStudyVideo
                            key={story.video}
                            src={story.video}
                            poster={story.poster ?? story.image}
                            project={story.project}
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={story.image}
                            alt={story.imageAlt ?? ""}
                            className="h-full w-full"
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* the proof: who it was for, what it changed, what the client said (each part only when it is real) */}
                <div className={`mt-10 flex flex-col divide-y divide-hairline-light overflow-hidden rounded-[24px] border border-hairline-light bg-light-raised lg:flex-row lg:divide-x lg:divide-y-0 ${story.testimonial ? "" : "lg:w-fit"}`}>
                  <div className="px-6 py-5 lg:min-w-[190px]">
                    <p className="font-urbanist text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                      {OWN_PRODUCTS.has(story.slug) ? "Our product" : "Client"}
                    </p>
                    <p className="mt-1 font-urbanist text-[17px] font-bold tracking-[-0.01em] text-ink">
                      {story.project}
                    </p>
                    {(story.market && story.market !== "Global") || story.timeline ? (
                      <p className="mt-0.5 font-urbanist text-[13px] text-ink-dim">
                        {story.market && story.market !== "Global" ? story.market : story.timeline}
                      </p>
                    ) : null}
                  </div>
                  {figures.map((s) => (
                    <div key={s.label} className="px-6 py-5 lg:min-w-[160px]">
                      <p className="font-urbanist text-[22px] font-bold leading-none tracking-[-0.02em] text-ink">
                        {s.value}
                      </p>
                      <p className="mt-1.5 font-urbanist text-[13px] text-ink-dim">
                        {s.label}
                      </p>
                    </div>
                  ))}
                  {story.testimonial && (
                    <figure className="flex min-w-0 flex-1 items-center gap-4 px-6 py-5">
                      {reviewerPhoto && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={reviewerPhoto}
                          alt=""
                          width={44}
                          height={44}
                          loading="lazy"
                          decoding="async"
                          className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-light-raised"
                        />
                      )}
                      <div className="min-w-0">
                        <blockquote className="font-urbanist text-[14.5px] leading-snug text-ink">
                          &ldquo;{heroQuote}&rdquo;
                        </blockquote>
                        <figcaption className="mt-1 font-urbanist text-[12.5px] text-ink-dim">
                          <span className="font-semibold text-ink">
                            {story.testimonial.name}
                          </span>
                          {story.testimonial.role ? `, ${story.testimonial.role}` : ""}
                        </figcaption>
                      </div>
                    </figure>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        </div>

        <div className="bg-light-surface">
          <div className="mx-auto max-w-4xl px-6 py-10 lg:px-10 lg:py-14">
            {/* Project snapshot */}
            <Reveal>
              <SectionLabel>Project snapshot</SectionLabel>
              <div className="grid gap-4 rounded-2xl border border-hairline-light bg-light-raised p-6 sm:grid-cols-2">
                {snapshot.map((f) => {
                  const Icon = SNAPSHOT_ICON[f.label] ?? Target;
                  return (
                    <div key={f.label} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline-light text-aurora-violet">
                        <Icon size={14} strokeWidth={1.75} />
                      </span>
                      <div>
                        <p className="font-urbanist text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                          {f.label}
                        </p>
                        <p className="mt-0.5 font-urbanist text-[14px] leading-snug text-ink">
                          {f.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {story.liveUrl && (
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline-light text-aurora-violet">
                      <ExternalLink size={14} strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="font-urbanist text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                        Live site
                      </p>
                      <a
                        href={story.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-block font-urbanist text-[14px] font-semibold text-aurora-violet hover:underline"
                      >
                        {story.liveUrl.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Challenge */}
            {story.challenge && story.challenge.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>The challenge</SectionLabel>
                  <ul className="space-y-3">
                    {story.challenge.map((c) => (
                      <li key={c} className="flex items-start gap-3">
                        <CheckCircle2
                          size={16}
                          strokeWidth={1.75}
                          className="mt-0.5 shrink-0 text-aurora-violet"
                        />
                        <span className="font-urbanist text-[15px] leading-relaxed text-ink-dim">
                          {c}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {story.risk && (
                    <p className="mt-5 rounded-xl border border-hairline-light bg-light-raised px-5 py-4 font-urbanist text-[13.5px] leading-relaxed text-ink-dim">
                      <span className="font-semibold text-ink">
                        What was at risk:{" "}
                      </span>
                      {story.risk}
                    </p>
                  )}
                </div>
              </Reveal>
            )}

            {/* Goals */}
            {story.goals && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>What success looked like</SectionLabel>
                  <div className="grid gap-5 sm:grid-cols-3">
                    {GOAL_GROUPS.map((g, i) => {
                      const items = story.goals![g.key];
                      const Icon = g.icon;
                      return (
                        <Reveal key={g.key} delay={i * 70}>
                          <div
                            className="h-full overflow-hidden rounded-2xl border border-hairline-light bg-light-raised p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_var(--goal-glow)]"
                            style={
                              {
                                "--goal-glow": `${g.accent}22`,
                                borderTop: `3px solid ${g.accent}`,
                              } as CSSProperties
                            }
                          >
                            <span
                              className="flex h-9 w-9 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${g.accent}14`,
                                color: g.accent,
                              }}
                            >
                              <Icon size={16} strokeWidth={1.75} />
                            </span>
                            <h3 className="mt-3.5 font-urbanist text-[14px] font-bold text-ink">
                              {g.title}
                            </h3>
                            <ul className="mt-3 space-y-2.5">
                              {items.map((it) => (
                                <li
                                  key={it}
                                  className="flex items-start gap-2.5"
                                >
                                  <span
                                    aria-hidden
                                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                                    style={{ backgroundColor: g.accent }}
                                  />
                                  <span className="font-urbanist text-[13px] leading-relaxed text-ink-dim">
                                    {it}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </Reveal>
                      );
                    })}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Deliverables */}
            {story.deliverables && story.deliverables.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>What we delivered</SectionLabel>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {story.deliverables.map((d, i) => (
                      <div
                        key={d}
                        className="group flex items-start gap-3.5 rounded-xl border border-hairline-light bg-light-raised px-4 py-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-aurora-violet/30"
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-urbanist text-[11px] font-bold transition-colors duration-300"
                          style={{
                            backgroundColor: `${story.accent}14`,
                            color: textSafeAccent(story.accent),
                          }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="mt-0.5 font-urbanist text-[13.5px] leading-relaxed text-ink">
                          {d}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Approach */}
            {story.approach && story.approach.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>How we approached it</SectionLabel>
                  <ol className="relative space-y-3">
                    <span
                      aria-hidden
                      className="absolute left-[13.5px] top-3 bottom-3 w-px bg-hairline-light"
                    />
                    {story.approach.map((step, i) => (
                      <li
                        key={step}
                        className="relative flex items-start gap-4 rounded-xl border border-hairline-light bg-light-raised px-5 py-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-aurora-violet/30"
                      >
                        <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-urbanist text-[12px] font-bold text-canvas">
                          {i + 1}
                        </span>
                        <span className="mt-0.5 font-urbanist text-[14px] leading-relaxed text-ink-dim">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {story.cadence && (
                    <p className="mt-5 flex items-center gap-2.5 font-urbanist text-[13px] text-ink-faint">
                      <Workflow
                        size={15}
                        strokeWidth={1.75}
                        className="shrink-0 text-aurora-violet"
                      />
                      {story.cadence}
                    </p>
                  )}
                </div>
              </Reveal>
            )}

            {/* Key solutions */}
            {story.solutions && story.solutions.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>Key decisions we made</SectionLabel>
                  <div className="space-y-4">
                    {story.solutions.map((s, i) => (
                      <Reveal key={s.problem} delay={i * 60}>
                        <div className="overflow-hidden rounded-2xl border border-hairline-light bg-light-raised transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-aurora-violet/30">
                          <div className="flex items-start gap-3 p-6 pb-0">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${story.accent}14`,
                                color: story.accent,
                              }}
                            >
                              <Lightbulb size={16} strokeWidth={1.75} />
                            </span>
                            <p className="mt-1.5 font-urbanist text-[15px] font-bold leading-snug text-ink">
                              {s.problem}
                            </p>
                          </div>
                          <p className="px-6 pt-3 font-urbanist text-[14px] leading-relaxed text-ink-dim">
                            {s.decision}
                          </p>
                          <p
                            className="mx-6 mb-6 mt-4 rounded-lg py-3 pl-4 pr-4 font-urbanist text-[13px] leading-relaxed text-ink-dim"
                            style={{
                              borderLeft: `3px solid ${story.accent}`,
                              backgroundColor: `${story.accent}0a`,
                            }}
                          >
                            <span className="font-semibold text-ink">
                              Why it worked:{" "}
                            </span>
                            {s.whyItWorked}
                          </p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Results */}
            {story.results &&
              (story.results.operational?.length ||
                story.results.qualitative?.length) && (
                <Reveal>
                  <div className="mt-14">
                    <SectionLabel>Results &amp; impact</SectionLabel>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {story.results.operational &&
                        story.results.operational.length > 0 && (
                          <div
                            className="rounded-2xl border border-hairline-light bg-light-raised p-6 transition-transform duration-300 hover:-translate-y-1"
                            style={{ borderTop: `3px solid ${story.accent}` }}
                          >
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: `${story.accent}14`,
                                color: story.accent,
                              }}
                            >
                              <ClipboardCheck size={17} strokeWidth={1.75} />
                            </span>
                            <h3 className="mt-4 font-urbanist text-[14px] font-bold text-ink">
                              Operational proof
                            </h3>
                            <ul className="mt-3 space-y-2.5">
                              {story.results.operational.map((r) => (
                                <li
                                  key={r}
                                  className="flex items-start gap-2.5"
                                >
                                  <CheckCircle2
                                    size={14}
                                    strokeWidth={1.75}
                                    className="mt-0.5 shrink-0"
                                    style={{ color: story.accent }}
                                  />
                                  <span className="font-urbanist text-[13.5px] leading-relaxed text-ink-dim">
                                    {r}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      {story.results.qualitative &&
                        story.results.qualitative.length > 0 && (
                          <div
                            className="rounded-2xl border border-hairline-light bg-light-raised p-6 transition-transform duration-300 hover:-translate-y-1"
                            style={{ borderTop: "3px solid #d99a4e" }}
                          >
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: "#d99a4e14",
                                color: "#d99a4e",
                              }}
                            >
                              <MessageSquareQuote
                                size={17}
                                strokeWidth={1.75}
                              />
                            </span>
                            <h3 className="mt-4 font-urbanist text-[14px] font-bold text-ink">
                              Qualitative outcomes
                            </h3>
                            <ul className="mt-3 space-y-2.5">
                              {story.results.qualitative.map((r) => (
                                <li
                                  key={r}
                                  className="flex items-start gap-2.5"
                                >
                                  <CheckCircle2
                                    size={14}
                                    strokeWidth={1.75}
                                    className="mt-0.5 shrink-0 text-[#d99a4e]"
                                  />
                                  <span className="font-urbanist text-[13.5px] leading-relaxed text-ink-dim">
                                    {r}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  </div>
                </Reveal>
              )}

            {/* Screens gallery */}
            {story.gallery && story.gallery.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>Product walkthrough</SectionLabel>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {story.gallery.map((g) => (
                      <figure
                        key={g.src}
                        className="overflow-hidden rounded-2xl border border-hairline-light bg-light-raised"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={g.src}
                          alt=""
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <figcaption className="px-4 py-3 font-urbanist text-[12.5px] leading-snug text-ink-dim">
                          {g.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Testimonial */}
            {story.testimonial && (
              <Reveal>
                <div className="mt-14 rounded-[24px] border border-hairline-light bg-light-raised p-8 text-center sm:p-10">
                  <Quote
                    size={28}
                    strokeWidth={1.5}
                    className="mx-auto text-aurora-violet"
                  />
                  <p className="mx-auto mt-5 max-w-2xl font-urbanist text-[17px] font-medium leading-relaxed text-ink">
                    &ldquo;{story.testimonial.quote}&rdquo;
                  </p>
                  <p className="mt-5 font-urbanist text-[13.5px] font-bold text-ink">
                    {story.testimonial.name}
                  </p>
                  <p className="font-urbanist text-[12.5px] text-ink-dim">
                    {story.testimonial.role}
                  </p>
                </div>
              </Reveal>
            )}

            {video && (
              <iframe
                src={video}
                title={story.project}
                loading="lazy"
                allowFullScreen
                className="mt-14 aspect-video w-full rounded-2xl"
              />
            )}
            {detail.beforeAfter && (
              <div className="mt-14 overflow-x-auto">
                <SectionLabel>Before and after</SectionLabel>
                <table className="w-full min-w-[32rem] text-left font-urbanist text-[14px]">
                  <tbody>
                    {detail.beforeAfter.map((r) => (
                      <tr
                        key={r.title}
                        className="border-b border-hairline-light"
                      >
                        <th
                          scope="row"
                          className="py-3 pr-6 font-bold text-ink"
                        >
                          {r.title}
                        </th>
                        <td className="py-3 pr-6 text-ink-faint">{r.before}</td>
                        <td className="py-3 font-semibold text-ink">
                          {r.after}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <RichContent html={detail.html} narrow className="mt-14" />
            {detail.faqs && (
              <div className="mt-14">
                <SectionLabel>Questions</SectionLabel>
                <BlogFaqAccordion faqs={detail.faqs} />
              </div>
            )}

            <Link
              href="/case-studies"
              className="mt-14 inline-flex items-center gap-2 font-urbanist text-sm font-semibold text-ink-dim transition-colors hover:text-ink"
            >
              <ArrowLeft size={15} strokeWidth={1.75} />
              Back to Case Studies
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <div className="bg-light-surface p-3 sm:p-4">
            <section
              className="theme-light relative overflow-hidden rounded-[32px] bg-canvas py-14 lg:py-16"
              aria-labelledby="related-heading"
            >
              <div className="mx-auto max-w-7xl px-6 lg:px-10">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <SectionEyebrow>More Stories</SectionEyebrow>
                    <SectionTitle id="related-heading">
                      More stories like this
                    </SectionTitle>
                  </div>
                  <Link
                    href="/case-studies"
                    className="inline-flex w-fit items-center gap-1.5 font-urbanist text-[13.5px] font-semibold text-ink-dim transition-colors hover:text-aurora-violet"
                  >
                    See all case studies
                    <ArrowRight size={14} strokeWidth={1.75} />
                  </Link>
                </div>
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((s, i) => (
                    <Reveal key={s.slug} delay={i * 70}>
                      <CaseStudyCard story={s} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        <CaseStudiesFinalCta />
      </div>
    </SiteShell>
  );
}
