"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import DotField from "@/components/sections/human-ai-flow/DotField";

/** One product, as the server hands it over (lib/products › brandLineup + the CMS product). */
export type StackProduct = {
  title: string;
  site: string;
  kind: string;
  accent: string;
  mark?: string;
  image?: string;
  line?: string;
  stage?: string;
  tags: string[];
  /** what's inside: the CMS features, else the brand tags */
  points: string[];
  stats: { value: string; label: string }[];
};

const STICKY_TOP = 96; // px from the viewport top on desktop
const PEEK = 18; // each later card pins a little lower, so the stack shows

const wash = (accent: string) =>
  `radial-gradient(90% 100% at 100% 100%, ${accent}99 0%, ${accent}45 30%, ${accent}1a 55%, rgba(255,255,255,0) 80%)`;

/**
 * Our products, in the homepage case studies design (owner, 13 Dec 2026):
 * stacked cards that pin as you scroll on desktop, the next sliding over the
 * last (scale + dim). The story on the left, the product's real site on the
 * right. Below lg, and under reduced motion, the cards simply stack.
 */
/** `afterCard`: the section above is a rounded white card, so no top hairline. */
export default function ProductStack({ eyebrow, title, products, afterCard = false }: { eyebrow: string; title: string; products: StackProduct[]; afterCard?: boolean }) {
  const listRef = useRef<HTMLOListElement>(null);

  // ease each pinned card back as the next one slides over it (as CaseStudiesFeatured)
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...list.querySelectorAll<HTMLElement>("[data-stack-card]")];
    let raf = 0;
    let near = false;
    const last = cards.map(() => ({ transform: "", filter: "" }));
    const update = () => {
      raf = 0;
      if (!near) return;
      const on = desktop.matches && !reduced.matches;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        let p = 0;
        if (on && next) {
          const pinnedAt = STICKY_TOP + (i + 1) * PEEK;
          p = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - pinnedAt) / card.offsetHeight));
        }
        const transform = p ? `scale(${1 - p * 0.05})` : "";
        const filter = p ? `brightness(${1 - p * 0.08})` : "";
        if (last[i].transform !== transform) card.style.transform = last[i].transform = transform;
        if (last[i].filter !== filter) card.style.filter = last[i].filter = filter;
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
    <section className={`theme-light relative overflow-clip ${afterCard ? "" : "border-t border-hairline-light "}bg-light-surface py-16 lg:py-24`} aria-labelledby="service-products-heading">
      <DotField className="[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <SectionEyebrow>{eyebrow}</SectionEyebrow>
              <SectionTitle id="service-products-heading" className="max-w-[18ch] text-balance">
                {title}
              </SectionTitle>
            </div>
            <Link
              href="/products"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-fg/10 bg-card px-4 py-2.5 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
            >
              View all products
              <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
            </Link>
          </div>
        </Reveal>

        <ol ref={listRef} className="mt-10 space-y-5 lg:mt-14 lg:space-y-8">
          {products.map((p, i) => {
            const host = p.site.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
            return (
              <li key={p.title} className="lg:sticky" style={{ top: STICKY_TOP + i * PEEK }}>
                <article
                  data-stack-card
                  className="group/card relative origin-top overflow-hidden rounded-[16px] border border-card/80 bg-card/75 p-3 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(11,15,25,0.06),0_12px_28px_-22px_rgba(11,15,25,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-2xl backdrop-saturate-150 will-change-transform"
                >
                  <div className="grid gap-3 lg:h-[560px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                    {/* story */}
                    <div className="order-2 flex flex-col p-4 sm:p-6 lg:order-1 lg:p-8">
                      <div className="flex items-center justify-between font-urbanist text-[12px] text-ink-dim">
                        <span className="tabular-nums">
                          <span className="font-semibold text-ink">{String(i + 1).padStart(2, "0")}</span> / {String(products.length).padStart(2, "0")}
                        </span>
                        <span className="flex flex-wrap justify-end gap-1.5">
                          <span className="rounded-full border border-fg/[0.08] bg-card px-2.5 py-1 text-ink">{p.kind}</span>
                          {p.stage && <span className="rounded-full border border-fg/[0.08] bg-card px-2.5 py-1 text-ink">{p.stage}</span>}
                        </span>
                      </div>

                      {p.tags.length > 0 && <p className="mt-8 font-urbanist text-[14px] text-ink-dim lg:mt-auto">{p.tags.slice(0, 3).join(", ")}</p>}
                      <h3 className={`${p.tags.length ? "mt-2" : "mt-8 lg:mt-auto"} font-urbanist text-[26px] font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[32px]`}>
                        {p.line ?? p.title}
                      </h3>

                      {p.stats.length > 0 && (
                        <dl className="mt-6 flex gap-8">
                          {p.stats.map((s) => (
                            <div key={s.label}>
                              <dt className="sr-only">{s.label}</dt>
                              <dd className="font-urbanist text-[26px] font-bold leading-none tracking-tight text-ink">{s.value}</dd>
                              <dd className="mt-1.5 font-urbanist text-[12.5px] text-ink-dim">{s.label}</dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      {p.points.length > 0 && (
                        <div className="mt-6 border-t border-fg/[0.07] pt-5">
                          <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">What&rsquo;s inside</p>
                          <ul className="mt-3 space-y-2">
                            {p.points.slice(0, 3).map((r) => (
                              <li key={r} className="flex items-start gap-2.5 font-urbanist text-[14px] leading-snug text-ink">
                                <Check size={15} strokeWidth={2.4} className="mt-[2px] shrink-0" style={{ color: p.accent }} aria-hidden />
                                {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <a
                        href={p.site}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/cta mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-fg py-2 pl-5 pr-2 font-urbanist text-[13.5px] font-semibold text-on-fg transition-colors hover:bg-fg-hover lg:mt-8"
                      >
                        Visit {p.title}
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-card/15 transition-transform duration-300 group-hover/cta:rotate-45">
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
                        </span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </div>

                    {/* media: the product's own site */}
                    <div className="order-1 lg:order-2 lg:h-full">
                      <div className="relative h-full overflow-hidden rounded-[12px] bg-[#f6f4f1] dark:bg-surface-soft">
                        <div aria-hidden className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.05] dark:opacity-30" style={{ background: wash(p.accent) }} />
                        <div className="relative flex h-full flex-col px-[7%] pb-6 pt-5 sm:pt-7 lg:pb-[8%] lg:pt-8">
                          <p className="flex items-center gap-2.5 font-urbanist text-xl font-semibold leading-tight tracking-tight text-ink sm:text-2xl">
                            {p.mark && <Image src={p.mark} alt="" width={28} height={28} className="h-7 w-7 rounded-md object-contain" />}
                            {p.title}
                          </p>
                          <div className="mt-4 flex flex-1 items-center sm:mt-5">
                            {p.image && (
                              <div className="relative w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover/card:-translate-y-1.5">
                                <div className="overflow-hidden rounded-[12px] border border-fg/[0.08] bg-card shadow-[0_1px_2px_rgba(11,15,25,0.05),0_16px_32px_-24px_rgba(11,15,25,0.25)]">
                                  <div className="flex items-center gap-1.5 border-b border-fg/[0.06] bg-[#fafaf9] px-3 py-2 dark:bg-surface-soft">
                                    <span className="h-2 w-2 rounded-full bg-fg/15" />
                                    <span className="h-2 w-2 rounded-full bg-fg/15" />
                                    <span className="h-2 w-2 rounded-full bg-fg/15" />
                                    <span className="mx-auto rounded-md bg-fg/[0.04] px-3 py-0.5 font-urbanist text-[10.5px] text-ink-dim">{host}</span>
                                  </div>
                                  <div className="relative aspect-video">
                                    <Image src={p.image} alt={`${p.title} website`} fill sizes="(min-width: 1024px) 720px, 92vw" className="object-cover object-top" />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
