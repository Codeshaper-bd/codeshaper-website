"use client";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calculator, Check, Package, ShoppingCart, type LucideIcon } from "lucide-react";
import Flag from "@/components/system/Flag";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { CASE_STUDIES, getCaseStudyBySlug, type CaseStudy } from "@/lib/caseStudies";
import CaseStudyVideo from "@/components/case-studies/CaseStudyVideo";
import DotField from "@/components/sections/human-ai-flow/DotField";
import ExpandIcon from "@/components/system/ExpandIcon";
import CaseStudyDialogBody from "@/components/sections/CaseStudyDialogBody";

/**
 * Case studies, homepage: stacked sticky cards (the studio-portfolio
 * pattern). Each project is one large card; on desktop it pins as you
 * scroll, the next card slides over it and the one underneath eases back
 * (scale + dim), like leafing through a portfolio.
 *
 *  · Media first (~60% of the card), then the story: index, client,
 *    outcome headline, proof (results, or what we built), one CTA.
 *  · Project films preserve their full 16:9 composition inside the media
 *    frame.
 *  · Only real projects from lib/caseStudies.ts. Below lg, and under
 *    reduced motion, the cards simply stack with no pinning or scaling.
 */
type Entry = {
  slug: string;
  headline?: string;
  screens?: { desktop: string };
  modules?: { label: string; Icon: LucideIcon }[];
  wash: string;
  accent: string;
};

const DESIGNED: Entry[] = [
  {
    slug: "essentialist",
    headline: "A premium membership site, launched in 8–10 weeks.",
    screens: { desktop: "/media/case-studies/essentialist-poster.jpg" },
    wash: "radial-gradient(85% 95% at 0% 100%, rgba(255,162,108,0.55) 0%, rgba(255,201,112,0.28) 35%, rgba(255,255,255,0) 70%), radial-gradient(60% 70% at 100% 0%, rgba(192,138,255,0.28) 0%, rgba(255,255,255,0) 70%)",
    accent: "#c2531c",
  },
  {
    slug: "fennec",
    wash: "radial-gradient(90% 100% at 100% 100%, #8676ff 0%, #c08aff 24%, #dcc6ff 44%, rgba(238,230,255,0.55) 62%, rgba(255,255,255,0) 82%)",
    accent: "#4b3fb8",
  },
  {
    slug: "toi-coin",
    wash: "radial-gradient(90% 100% at 100% 100%, rgba(68,229,185,0.4) 0%, rgba(167,244,221,0.25) 40%, rgba(255,255,255,0) 80%)",
    accent: "#137960",
  },
  {
    slug: "acculance",
    modules: [
      { label: "Point of sale", Icon: ShoppingCart },
      { label: "Inventory", Icon: Package },
      { label: "Accounting", Icon: Calculator },
    ],
    wash: "radial-gradient(90% 100% at 100% 100%, #4f9be0 0%, #8cc1f2 24%, #bfddfb 44%, rgba(227,239,253,0.55) 62%, rgba(255,255,255,0) 82%)",
    accent: "#1d5f9e",
  },
];

const DEFAULT_WASH = "radial-gradient(90% 100% at 100% 100%, #8676ff 0%, #c08aff 24%, #dcc6ff 44%, rgba(238,230,255,0.55) 62%, rgba(255,255,255,0) 82%)";
/** The designed cards that are published, then any other case study marked Featured in the CMS. */
const ENTRIES: Entry[] = [
  ...DESIGNED.filter((e) => getCaseStudyBySlug(e.slug)),
  ...CASE_STUDIES.filter((c) => c.featured && !DESIGNED.some((e) => e.slug === c.slug)).map((c) => ({ slug: c.slug, wash: DEFAULT_WASH, accent: c.accent, screens: { desktop: c.image } })),
];

const STICKY_TOP = 96; // px from the viewport top on desktop
const PEEK = 18; // each later card pins a little lower, so the stack shows

/** Cards whose case study is published. */
function story(slug: string): CaseStudy {
  return getCaseStudyBySlug(slug)!;
}

function Media({ cs, e, onExpand }: { cs: CaseStudy; e: Entry; onExpand: () => void }) {
  const host = cs.liveUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  // phones: no tinted panel behind the screen, so the screen runs the card's full width (owner, 15 Dec 2026)
  return (
    <div className="relative h-full overflow-hidden sm:rounded-[12px] sm:bg-[#f6f4f1] sm:dark:bg-surface-soft">
      <div aria-hidden className="absolute inset-0 max-sm:hidden transition-transform duration-[1200ms] dark:opacity-30 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.05]" style={{ background: e.wash }} />

      {/* opens the whole case study in a full-screen pop-up, like the service cards */}
      <button
        type="button"
        onClick={onExpand}
        aria-haspopup="dialog"
        aria-label={`${cs.project}: open the full case study`}
        title="Open the full case study"
        className="absolute right-0 top-0 z-10 grid h-8 w-8 place-items-center rounded-[9px] sm:h-10 sm:w-10 sm:rounded-[10px] glass-pill text-fg transition-colors duration-200 hover:bg-fg hover:text-on-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b4fd6] sm:right-5 sm:top-5"
      >
        <ExpandIcon size={14} />
      </button>

      <div className="relative flex h-full flex-col sm:px-[7%] sm:pb-6 sm:pt-7 lg:pb-[8%] lg:pt-8">
        <p className="flex min-h-8 items-center pl-2 pr-10 font-urbanist text-[17px] font-semibold leading-tight tracking-tight text-ink sm:block sm:min-h-0 sm:pl-0 sm:pr-0 sm:text-2xl">
          {cs.project}
        </p>
        <div className="mt-3 flex flex-1 items-center sm:mt-5">
          {e.screens || cs.video ? (
            <div className="relative w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover/card:-translate-y-1.5">
              <div className="overflow-hidden rounded-[12px] border border-fg/[0.08] bg-card shadow-[0_1px_2px_rgba(11,15,25,0.05),0_16px_32px_-24px_rgba(11,15,25,0.25)]">
                <div className="flex items-center gap-1.5 border-b border-fg/[0.06] bg-[#fafaf9] dark:bg-surface-soft px-3 py-2">
                  <span className="h-2 w-2 rounded-full bg-fg/15" />
                  <span className="h-2 w-2 rounded-full bg-fg/15" />
                  <span className="h-2 w-2 rounded-full bg-fg/15" />
                  {host && <span className="mx-auto rounded-md bg-fg/[0.04] px-3 py-0.5 font-urbanist text-[10.5px] text-ink-dim">{host}</span>}
                </div>
                <div className="relative aspect-video">
                  {cs.video ? (
                    <CaseStudyVideo src={cs.video} poster={cs.poster ?? cs.image} project={cs.project} />
                  ) : e.screens ? (
                    <Image src={e.screens.desktop} alt={`${cs.project} website`} fill sizes="(min-width: 1024px) 720px, 92vw" className="object-cover object-top" />
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex aspect-video w-full flex-col justify-center gap-3 rounded-[12px] border border-card/80 bg-card/65 p-3 shadow-[0_12px_28px_-24px_rgba(11,15,25,0.2)] sm:gap-5 sm:p-7">
              <p className="text-center font-urbanist text-xs font-semibold text-ink-dim sm:text-sm">{cs.platforms}</p>
              <ul className="grid grid-cols-3 gap-1.5 sm:gap-3">
                {e.modules?.map(({ label, Icon }) => (
                  <li key={label} className="flex min-w-0 flex-col items-center gap-2 rounded-lg border border-fg/[0.07] bg-card/85 px-1 py-3 text-center font-urbanist text-[11px] font-semibold leading-tight text-ink sm:gap-3 sm:py-5 sm:text-sm">
                    <Icon className="size-5 sm:size-7" style={{ color: e.accent }} strokeWidth={1.75} aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CaseStudiesFeatured({ copy }: { copy?: CopyOf<"caseStudies"> }) {
  const c = homeCopy("caseStudies", copy);
  const listRef = useRef<HTMLOListElement>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // the pop-up: native <dialog> + showModal (Esc, focus trap), as the service cards
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openSlug) {
      if (!d.open) d.showModal();
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      document.body.style.overflow = "hidden";
    } else if (d.open) {
      d.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [openSlug]);
  const close = useCallback(() => setOpenSlug(null), []);
  const onBackdrop = (ev: MouseEvent<HTMLDivElement>) => {
    if (ev.target === ev.currentTarget) close();
  };
  const active = openSlug ? ENTRIES.find((x) => x.slug === openSlug) : undefined;

  // ease each pinned card back as the next one slides over it
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...list.querySelectorAll<HTMLElement>("[data-stack-card]")];
    let raf = 0;
    let near = false;
    // the last values written to each card: a scroll anywhere on the page used
    // to rewrite every card (and trigger style recalc) even ten screens away
    const last = cards.map(() => ({ transform: "", filter: "" }));
    const update = () => {
      raf = 0;
      if (!near) return;
      const on = desktop.matches && !reduced.matches;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        let p = 0;
        if (on && next) {
          const h = card.offsetHeight;
          const nextTop = next.getBoundingClientRect().top;
          const pinnedAt = STICKY_TOP + (i + 1) * PEEK;
          p = Math.min(1, Math.max(0, 1 - (nextTop - pinnedAt) / h));
        }
        const transform = p ? `scale(${1 - p * 0.05})` : "";
        const filter = p ? `brightness(${1 - p * 0.08})` : "";
        if (last[i].transform !== transform) {
          last[i].transform = transform;
          card.style.transform = transform;
        }
        if (last[i].filter !== filter) {
          last[i].filter = filter;
          card.style.filter = filter;
        }
      });
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) onScroll();
    }, { rootMargin: "300px" });
    io.observe(list);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
    <section className="theme-light relative overflow-clip bg-light-surface py-8 sm:py-10 lg:py-24" aria-labelledby="cases-heading">
      {/* the shared dotted background (as Human + AI), fading out at the top and bottom */}
      <DotField className="[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]" />
      <div className="relative mx-auto max-w-7xl px-3 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col gap-6 px-4 sm:px-0 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
              <SectionTitle id="cases-heading" className="max-w-[16ch] text-balance">
                {c.title}
              </SectionTitle>
            </div>
            {/* desktop: beside the heading; phones/tablets get it under the cards (owner, 15 Dec 2026) */}
            <Link
              href="/case-studies"
              className="hidden w-fit items-center gap-2 rounded-full lg:inline-flex border border-fg/10 bg-card px-4 py-2.5 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
            >
              {c.button}
              <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
            </Link>
          </div>
        </Reveal>

        <ol ref={listRef} className="mt-5 space-y-5 sm:mt-7 lg:mt-14 lg:space-y-8">
          {ENTRIES.map((e, i) => {
            const cs = story(e.slug);
            const proof = cs.results?.operational?.length ? cs.results.operational.slice(0, 3) : (cs.deliverables ?? []).slice(0, 3);
            const proofLabel = cs.results?.operational?.length ? "Results" : "What we built";
            return (
              <li key={e.slug} className="lg:sticky" style={{ top: STICKY_TOP + i * PEEK }}>
                <article
                  data-stack-card
                  className="group/card relative origin-top overflow-hidden rounded-[16px] border border-card/80 bg-card/75 p-3 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(11,15,25,0.06),0_12px_28px_-22px_rgba(11,15,25,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-2xl backdrop-saturate-150 will-change-transform"
                >
                  <div className="grid grid-cols-1 gap-3 lg:h-[560px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                    {/* story */}
                    <div className="order-2 flex flex-col px-2 pb-2 pt-1 sm:p-6 lg:order-1 lg:p-8">
                      <div className="flex items-center justify-between font-urbanist text-[12px] text-ink-dim">
                        <span className="tabular-nums">
                          <span className="font-semibold text-ink">{String(i + 1).padStart(2, "0")}</span> / {String(ENTRIES.length).padStart(2, "0")}
                        </span>
                        <span className="flex flex-wrap justify-end gap-1.5">
                          <span className="glass-pill rounded-full px-2.5 py-1 text-ink">{cs.industry}</span>
                          {cs.market && (
                            <span className="glass-pill inline-flex items-center gap-1.5 rounded-full py-1 pl-2 pr-2.5 text-ink">
                              <Flag market={cs.market} />
                              {cs.market}
                            </span>
                          )}
                        </span>
                      </div>

                      <p className="mt-4 truncate font-urbanist text-[13px] text-ink-dim sm:mt-8 sm:whitespace-normal sm:text-[14px] lg:mt-auto">
                        {cs.services.slice(0, 2).join(", ")}
                      </p>
                      <h3 className="mt-1 font-urbanist text-[18px] font-bold leading-[1.25] tracking-[-0.02em] text-ink sm:text-[32px] sm:tracking-[-0.025em] sm:leading-[1.1]">
                        {e.headline ?? cs.headline}
                      </h3>

                      <div className="mt-6 hidden border-t border-fg/[0.07] pt-5 sm:block">
                        <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">{proofLabel}</p>
                        <ul className="mt-3 space-y-2">
                          {proof.map((r) => (
                            <li key={r} className="flex items-start gap-2.5 font-urbanist text-[14px] leading-snug text-ink">
                              <Check size={15} strokeWidth={2.4} className="mt-[2px] shrink-0" style={{ color: e.accent }} aria-hidden />
                              {r.replace(/^Delivered launch in ~8–10 weeks$/, "Launched in about 8–10 weeks")}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {cs.testimonial && (
                        <figure className="mt-5 hidden items-center gap-3 sm:flex">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1f0ee] dark:bg-surface-soft font-urbanist text-[11.5px] font-semibold text-ink">
                            {cs.testimonial.name.split(" ").map((w) => w[0]).join("")}
                          </span>
                          <div className="min-w-0">
                            <blockquote className="font-urbanist text-[13.5px] leading-snug text-ink">
                              &ldquo;…very pleased with the service and responsiveness.&rdquo;
                            </blockquote>
                            <figcaption className="mt-0.5 font-urbanist text-[12px] text-ink-dim">
                              {cs.testimonial.name}, {cs.testimonial.role.split(",")[0]}
                            </figcaption>
                          </div>
                        </figure>
                      )}

                      <Link
                        href={`/case-studies/${cs.slug}`}
                        className="group/cta mt-3.5 inline-flex w-fit items-center gap-2 rounded-full bg-fg py-1.5 pl-4 pr-1.5 font-urbanist text-[13px] sm:mt-7 sm:py-2 sm:pl-5 sm:pr-2 sm:text-[13.5px] font-semibold text-on-fg transition-colors hover:bg-fg-hover lg:mt-8"
                      >
                        Read the case study
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-card/15 transition-transform duration-300 group-hover/cta:rotate-45 sm:h-7 sm:w-7">
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
                        </span>
                        <span className="sr-only">: {cs.project}</span>
                      </Link>
                    </div>

                    {/* media */}
                    <div className="order-1 lg:order-2 lg:h-full">
                      <Media cs={cs} e={e} onExpand={() => setOpenSlug(e.slug)} />
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex justify-center lg:hidden">
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-card px-4 py-2 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
          >
            {c.button}
            <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
          </Link>
        </div>
      </div>
    </section>

    <dialog
      ref={dialogRef}
      onClose={close}
      aria-labelledby={active ? "case-dialog-title" : undefined}
      className="svc-dialog fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0"
    >
      {active && (
        <div data-lenis-prevent onClick={onBackdrop} className="theme-light h-full overflow-y-auto overscroll-contain p-2 sm:p-3">
          <div className="svc-dialog-panel">
            <CaseStudyDialogBody cs={story(active.slug)} accent={active.accent} onClose={close} />
          </div>
        </div>
      )}
    </dialog>
    </>
  );
}
