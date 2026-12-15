"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { saveBrief } from "@/lib/briefHandoff";
import { ArrowRight, X } from "lucide-react";
import type { IconType } from "react-icons";
import { servicePath, type Service, type ServiceGroup } from "@/data/services";
import { CASE_STUDIES } from "@/lib/caseStudies";
import { REAL_REVIEWS } from "@/data/reviews";
import { Icon } from "@/lib/icons";

/**
 * The service pop-up (Services section), top to bottom:
 *  1. header: group, headline, focus line, actions, tools; the visual beside
 *  2. the services in the group, as glass cards (icon, name, one line)
 *  3. related projects: case studies that used any of these services
 *  4. a client review: only REAL reviews linked to those projects
 *  5. a closing "Get started" band
 * Sections 3 and 4 hide themselves when there is nothing real to show.
 * Glass styling: globals.css "Service dialog".
 */
/** A tool in the "Built with" row: its icon on its own brand colour (fg: icon colour on light brands). */
export type Tool = { icon: IconType; name: string; bg: string; fg?: string };

type Props = {
  group: ServiceGroup;
  headline: string;
  services: Service[];
  tools: Tool[];
  dot: string;
  Visual: ComponentType;
  wash: React.ReactNode;
  onClose: () => void;
  /** height of the picture beside the header */
  visualClass?: string;
};

export default function ServiceDialogBody({ group, headline, services, tools, dot, Visual, wash, onClose, visualClass = "h-[300px] sm:h-[330px]" }: Props) {
  const names = new Set(services.flatMap((s) => [s.title, s.menuLabel]));
  const projects = CASE_STUDIES.filter((c) => c.services.some((s) => names.has(s)));
  const review = REAL_REVIEWS.find((r) => r.caseSlug && projects.some((p) => p.slug === r.caseSlug));
  // the words wait in this tab (lib/briefHandoff), never in the address
  const startProject = () => {
    saveBrief(`I'm interested in ${group.name}: `);
    onClose();
  };

  return (
    <div className="svc-glass relative mx-auto max-w-[1120px] rounded-[24px] p-4 font-urbanist sm:p-9 sm:pt-10 lg:p-12" style={{ "--tone": dot } as React.CSSProperties}>
      <button
        type="button"
        onClick={onClose}
        data-autofocus
        aria-label="Close"
        className="svc-glass-btn absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full text-fg-2 sm:right-6 sm:top-6 sm:h-10 sm:w-10"
      >
        <X size={17} strokeWidth={2} aria-hidden />
      </button>

      {/* 1 · header */}
      <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
        {/* phones: the text starts at the top, clear of the close button */}
        <div className="pr-10 sm:pr-0">
          <p className="flex min-h-9 items-center gap-2 text-[12px] font-semibold text-ink-dim sm:min-h-0 sm:text-[13px]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
            {group.name}
          </p>
          <h2 id="svc-dialog-title" className="mt-1 text-[22px] font-semibold leading-[1.18] tracking-[-0.015em] text-fg-2 sm:mt-3 sm:text-[36px] sm:leading-[1.12]">
            {headline}
          </h2>
          <p className="mt-3 max-w-[52ch] text-[14px] leading-relaxed text-ink-dim sm:mt-4 sm:text-[16px]">{group.focus}</p>
          <div className="mt-5 flex flex-nowrap gap-2 sm:mt-7 sm:flex-wrap sm:gap-3">
            <Link href="/contact" onClick={startProject} className="cta-glossy inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[12.5px] sm:h-11 sm:px-5 sm:text-[14px] font-semibold text-white">
              Start a project
              <ArrowRight size={15} strokeWidth={2} aria-hidden />
            </Link>
            <Link
              href={servicePath(group.slug)}
              onClick={onClose}
              className="inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-[12.5px] font-semibold text-fg-2 transition-[filter] duration-200 hover:brightness-95 sm:h-11 sm:px-5 sm:text-[14px]"
              /* the service's own colour: a soft tint, its border a little stronger (owner, 15 Dec 2026) */
              style={{ background: `color-mix(in srgb, ${dot} 16%, var(--color-card))`, borderColor: `color-mix(in srgb, ${dot} 45%, transparent)` }}
            >
              {/* phones: just "Explore" so both buttons fit on one row; screen readers still hear the name */}
              Explore<span className="max-sm:sr-only">&nbsp;{group.name}</span>
            </Link>
          </div>
          {tools.length > 0 && (
            <div className="mt-5 flex items-center gap-3 sm:mt-7">
              <span className="text-[12px] font-medium text-ink-dim">Built with</span>
              <span className="flex gap-1.5">
                {tools.map((t) => (
                  <span
                    key={t.name}
                    title={t.name}
                    aria-label={t.name}
                    role="img"
                    className="grid h-7 w-7 place-items-center rounded-full sm:h-8 sm:w-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_10px_-4px_rgba(11,15,25,0.35)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] ring-1 ring-black/5 transition-transform duration-200 hover:-translate-y-0.5"
                    style={{ background: t.bg, color: t.fg ?? "#fff" }}
                  >
                    <t.icon size={15} aria-hidden />
                  </span>
                ))}
              </span>
            </div>
          )}
        </div>
        <div aria-hidden className={`pointer-events-none relative select-none overflow-hidden rounded-[18px] border border-card/80 ${visualClass}`}>
          {wash}
          <div className="relative h-full pt-8">
            <Visual />
          </div>
        </div>
      </div>

      {/* 2 · services */}
      <section className="relative mt-8 sm:mt-12" aria-labelledby="svc-dialog-services">
        {/* soft colour behind the glass cards, so the frosting has something to blur */}
        <div aria-hidden className="svc-glass-backdrop pointer-events-none absolute -inset-x-2 inset-y-6 -z-0" />
        <h3 id="svc-dialog-services" className="svc-label relative">
          {services.length} services
        </h3>
        <ul className="relative mt-3 grid gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={servicePath(s.slug)} onClick={onClose} className="svc-card svc-card--glass group/svc flex h-full flex-col rounded-[18px] p-4 sm:rounded-[20px] sm:p-5">
                <span className="mega-icon-tile grid h-8 w-8 place-items-center rounded-[10px] sm:h-10 sm:w-10 sm:rounded-[12px]">
                  <Icon name={s.icon} size={16} />
                </span>
                <span className="mt-3 flex items-start justify-between gap-2 text-[15px] font-semibold leading-snug text-fg-2 sm:mt-4 sm:text-[16px]">
                  {s.menuLabel}
                  <ArrowRight size={15} strokeWidth={2} aria-hidden className="mt-1 shrink-0 text-[#615fff] dark:text-[#7977ff] opacity-0 transition-[opacity,transform] duration-200 group-hover/svc:translate-x-0.5 group-hover/svc:opacity-100" />
                </span>
                <span className="mt-1 text-[13px] leading-relaxed text-ink-dim sm:mt-1.5 sm:text-[14px]">{s.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3 · related projects */}
      {projects.length > 0 && (
        <section className="mt-8 sm:mt-12" aria-labelledby="svc-dialog-projects">
          <h3 id="svc-dialog-projects" className="svc-label">
            Related projects
          </h3>
          <ul className="mt-3 grid gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
            {projects.map((c) => (
              <li key={c.slug}>
                <Link href={`/case-studies/${c.slug}`} onClick={onClose} className="svc-card group/proj flex h-full flex-col overflow-hidden rounded-[16px]">
                  <span className="relative block aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- decorative cover, loaded with the dialog */}
                    <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/proj:scale-[1.03]" />
                  </span>
                  <span className="flex flex-1 flex-col p-4 sm:p-5">
                    <span className="text-[15px] font-semibold text-fg-2 sm:text-[16px]">{c.project}</span>
                    <span className="mt-0.5 text-[12.5px] font-medium text-ink-dim">
                      {c.industry}
                      {c.market ? ` · ${c.market}` : ""}
                    </span>
                    <span className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-ink-dim sm:mt-2 sm:text-[14px]">{c.summary}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] sm:pt-4 font-semibold text-brand-text">
                      Read the case study
                      <ArrowRight size={13} strokeWidth={2} aria-hidden className="transition-transform duration-200 group-hover/proj:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 4 · client review (real only) */}
      {review && (
        <figure className="svc-card mt-8 rounded-[16px] px-4 py-6 text-center sm:mt-12 sm:rounded-[20px] sm:px-12 sm:py-9">
          <blockquote className="mx-auto max-w-[44ch] text-[16px] font-medium leading-snug tracking-[-0.01em] text-fg-2 sm:text-[24px]">
            “{review.quote}”
          </blockquote>
          <figcaption className="mt-3 text-[13px] text-ink-dim sm:mt-5 sm:text-[14px]">
            <span className="font-semibold text-fg-2">{review.name}</span>, {review.role}, {review.company}
            {review.market ? ` · ${review.market}` : ""}
          </figcaption>
        </figure>
      )}

      {/* 5 · get started */}
      <div className="svc-cta mt-8 flex flex-col items-center gap-4 rounded-[16px] px-4 py-7 text-center sm:mt-12 sm:gap-5 sm:rounded-[20px] sm:px-6 sm:py-10">
        <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-fg-2 sm:text-[28px]">Get started with {group.name}</h3>
        <p className="-mt-2 max-w-[46ch] text-[14px] text-ink-dim sm:text-[15px]">Tell us what you want to build, and we will plan the first steps with you.</p>
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          <Link href="/contact" onClick={startProject} className="cta-glossy inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] sm:h-11 sm:px-6 sm:text-[14px] font-semibold text-white">
            Start a project
            <ArrowRight size={15} strokeWidth={2} aria-hidden />
          </Link>
          <Link href="/contact" onClick={onClose} className="svc-glass-btn inline-flex h-10 items-center rounded-full px-5 text-[13px] font-semibold text-fg-2 sm:h-11 sm:px-6 sm:text-[14px]">
            Book a Call
          </Link>
        </div>
      </div>
    </div>
  );
}
