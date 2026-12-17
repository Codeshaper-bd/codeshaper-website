import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Target,
  Users,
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
import CaseStudyQuote from "@/components/case-studies/CaseStudyQuote";
import { caseMeta } from "@/lib/caseStudyMeta";
import CaseStudyResults from "@/components/case-studies/CaseStudyResults";
import CaseStudyPager from "@/components/case-studies/CaseStudyPager";
import CaseStudyTimeline from "@/components/case-studies/CaseStudyTimeline";
import CaseStudyBuilt from "@/components/case-studies/CaseStudyBuilt";
import CaseStudyChallenges from "@/components/case-studies/CaseStudyChallenges";
import CaseStudyFactSheet from "@/components/case-studies/CaseStudyFactSheet";
import RichContent from "@/components/cms/RichContent";
import BlogFaqAccordion from "@/components/blog/BlogFaqAccordion";
import { getCaseNeighbours, getRelatedCaseStudies, type CaseStudy } from "@/lib/caseStudies";
import { storyDetail, videoEmbed, type StoryDetail } from "@/lib/details";
import { textSafeAccent } from "@/lib/color";
import { SITE_URL } from "@/lib/site";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import { caseStudyWash } from "@/lib/caseStudyWash";
import { heroProof, OWN_PRODUCTS, resultFigures } from "@/lib/caseStudyProof";
import { REAL_REVIEWS } from "@/data/reviews";
import { CASE_REVIEWERS } from "@/lib/caseReviewers";
import JsonLd from "@/components/system/JsonLd";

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
  const related = getRelatedCaseStudies(story, 2);
  const storyUrl = `${SITE_URL}/case-studies/${story.slug}`;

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
  const results = resultFigures(story);
  // real screens only (never the stock placeholder pictures)
  const screens = (story.gallery ?? []).filter((g) => !g.src.startsWith("https://picsum.photos/"));
  const reviewerPhoto = REAL_REVIEWS.find(
    (r) => r.real && r.caseSlug === story.slug && r.photo && !r.photo.startsWith("https://i.ytimg.com/"),
  )?.photo;
  // the review's first sentence, word for word (the full review stays further down the page)
  const heroQuote = story.testimonial?.quote.split(/(?<=[.!?…])\s/)[0] ?? "";

  return (
    <SiteShell>
      {/* The hero must be main's first element: the navbar docks once main's first block has scrolled past */}
        {/* Hero: the story, the film and the proof (client, results, the client's own words) on the first screen */}
        <div className="theme-light bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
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
                    <h1 className="mt-3 font-urbanist text-[24px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                      {story.headline}
                    </h1>
                    <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:mt-6 max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]"
                      >
                        Book a Call
                        <ArrowRight size={15} strokeWidth={1.75} />
                      </Link>
                      {story.liveUrl ? (
                        <a
                          href={story.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
                        >
                          Visit live site
                          <ExternalLink size={14} strokeWidth={1.75} aria-hidden />
                        </a>
                      ) : (
                        <Link
                          href="/case-studies"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink-dim transition-colors hover:border-ink-faint hover:text-ink"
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
                <div className="mt-10 flex flex-col divide-y divide-hairline-light overflow-hidden rounded-[24px] border border-hairline-light bg-light-raised lg:flex-row lg:divide-x lg:divide-y-0">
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
                    <div key={s.label} className={`px-6 py-5 lg:min-w-[160px] ${story.testimonial ? "" : "lg:flex-1"}`}>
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

      <div className="theme-light">
        <JsonLd data={ARTICLE_JSON_LD} />
        <JsonLd data={BREADCRUMB_JSON_LD} />

        <div className="bg-light-surface px-3 sm:px-4">
          {/* the hero's own container (outer gutter + px-6/10 + 1200px), so both edges line up */}
          <div className="px-6 lg:px-10">
          <div className="mx-auto grid max-w-[1200px] gap-10 py-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16 lg:py-14">
            {/* fact sheet: client, region, facts, where to see the work, share */}
            <aside className="transition-[top] duration-300 lg:sticky lg:top-[30px] lg:max-h-[calc(100svh-60px)] lg:[html[data-nav-dock]_&]:top-[100px] lg:[html[data-nav-dock]_&]:max-h-[calc(100svh-130px)] lg:self-start lg:overflow-y-auto lg:[scrollbar-width:none]">
              <CaseStudyFactSheet story={story} url={storyUrl} />
            </aside>

            <div className="min-w-0">
            {/* Overview */}
            <Reveal>
              <SectionLabel>Overview</SectionLabel>
              <p className="font-urbanist text-[18px] leading-relaxed text-ink sm:text-[20px]">
                {story.summary}
              </p>
            </Reveal>

            {/* S3: challenge → solution */}
            {((story.challenge?.length ?? 0) > 0 || (story.solutions?.length ?? 0) > 0) && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>{story.challenge?.length ? "The challenge" : "Problems we solved"}</SectionLabel>
                  <CaseStudyChallenges
                    challenge={story.challenge}
                    risk={story.risk}
                    solutions={story.solutions}
                    accent={story.accent}
                    accentText={textSafeAccent(story.accent)}
                  />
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

            {/* S4: what we built (real screens + what was delivered) */}
            {(screens.length > 0 || (story.deliverables?.length ?? 0) > 0) && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>What we built</SectionLabel>
                  <CaseStudyBuilt
                    screens={screens}
                    deliverables={story.deliverables}
                    wash={caseStudyWash(story.slug)}
                    domain={story.liveUrl?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    accent={story.accent}
                    accentText={textSafeAccent(story.accent)}
                  />
                </div>
              </Reveal>
            )}

            {/* S5: how the work ran */}
            {story.approach && story.approach.length > 0 && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>How we approached it</SectionLabel>
                  <CaseStudyTimeline
                    steps={story.approach}
                    timeline={story.timeline}
                    cadence={story.cadence}
                    accent={story.accent}
                    accentText={textSafeAccent(story.accent)}
                  />
                </div>
              </Reveal>
            )}

            {/* S8: results */}
            {(results.length > 0 || (story.results?.operational?.length ?? 0) > 0 || (story.results?.qualitative?.length ?? 0) > 0 || (story.whatsNext?.length ?? 0) > 0) && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>Results &amp; impact</SectionLabel>
                  <CaseStudyResults
                    figures={results}
                    operational={story.results?.operational}
                    qualitative={story.results?.qualitative}
                    next={story.whatsNext}
                    accent={story.accent}
                    accentText={textSafeAccent(story.accent)}
                  />
                </div>
              </Reveal>
            )}

            {/* S9: the client's own words */}
            {story.testimonial && (
              <Reveal>
                <div className="mt-14">
                  <SectionLabel>In the client&apos;s words</SectionLabel>
                  <CaseStudyQuote
                    quote={story.testimonial.quote}
                    name={story.testimonial.name}
                    role={story.testimonial.role}
                    company={story.project}
                    market={story.market && story.market !== "Global" ? story.market : undefined}
                    photo={reviewerPhoto}
                    source={caseMeta(story.slug).reviewSource}
                    wash={caseStudyWash(story.slug)}
                    accentText={textSafeAccent(story.accent)}
                  />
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

            <div className="mt-14">
              <CaseStudyPager {...getCaseNeighbours(story.slug)} />
            </div>
            </div>
          </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="bg-light-surface p-3 sm:p-4">
            <section
              className="theme-light relative overflow-hidden rounded-section bg-canvas py-14 lg:py-16"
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
                <div className="mt-10 grid gap-6 md:grid-cols-2">
                  {related.map((s, i) => (
                    <Reveal key={s.slug} delay={i * 70}>
                      <CaseStudyCard story={s} reviewer={CASE_REVIEWERS[s.slug]} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
