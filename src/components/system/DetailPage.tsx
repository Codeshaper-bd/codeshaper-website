import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/lib/icons";
import Breadcrumbs, { type Crumb } from "./Breadcrumbs";
import { SectionEyebrow, SectionTitle, SectionDescription } from "./SectionHeading";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import DotField from "@/components/sections/human-ai-flow/DotField";
import FirstSentence from "@/components/system/FirstSentence";

export type RelatedLink = { title: string; description: string; href: string; icon: string };

/**
 * Shared template for leaf detail pages (one service, one industry, one
 * engagement model): breadcrumb, icon + H1 + intro, an optional list of
 * supporting facts (e.g. industry "systems we build"), a CTA into /contact,
 * and a "related" grid back to sibling pages in the same category.
 */
export default function DetailPage({
  breadcrumbs,
  icon,
  eyebrow,
  title,
  intro,
  facts,
  ctaLabel = "Talk about this",
  related,
  relatedTitle = "Related",
  hero,
  children,
}: {
  breadcrumbs: Crumb[];
  icon: string;
  eyebrow: string;
  title: string;
  intro: string;
  facts?: string[];
  ctaLabel?: string;
  related: RelatedLink[];
  relatedTitle?: string;
  /** Replaces the standard hero (industry pages have their own, with a photo). */
  hero?: React.ReactNode;
  /** Extra sections between the intro and the related links. */
  children?: React.ReactNode;
}) {
  return (
    <>
      {hero ?? (
      <div className="bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
      <section className="page-hero theme-light relative isolate overflow-hidden rounded-b-[28px] sm:rounded-b-[32px] bg-canvas pb-16 pt-32 lg:pb-20 lg:pt-36">
        <HeroBackdrop />
        <div className="mx-auto max-w-7xl px-6 lg:px-10 [&>*]:max-w-3xl">
          <Breadcrumbs items={breadcrumbs} />
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-hairline text-ink-dim">
            <Icon name={icon} size={20} />
          </span>
          <SectionEyebrow>{eyebrow}</SectionEyebrow>
          <SectionTitle as="h1" size="lg">
            {title}
          </SectionTitle>
          <SectionDescription className="mt-5"><FirstSentence>{intro}</FirstSentence></SectionDescription>

          {facts && facts.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {facts.map((fact) => (
                <li
                  key={fact}
                  className="rounded-full border border-hairline bg-canvas-raised px-4 py-2 font-urbanist text-[13px] text-ink-dim"
                >
                  {fact}
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 font-urbanist text-[13px] sm:mt-10 sm:px-6 sm:py-3 sm:text-sm font-semibold text-on-fg transition-colors hover:bg-fg-hover"
          >
            {ctaLabel}
            <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>
      </section>
      </div>
      )}

      {children}

      {related.length > 0 && (
        <section className="theme-light relative overflow-clip bg-light-surface py-16 lg:py-24">
        <DotField className="[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]" />
          <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
            <p className="mb-6 font-urbanist text-[11px] font-medium uppercase tracking-[0.2em] text-ink-faint">
              {relatedTitle}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  className="group flex items-start gap-3 rounded-[18px] border border-fg/[0.07] bg-card p-5 shadow-[0_1px_2px_rgba(11,15,25,0.03)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-fg/[0.12] hover:shadow-[0_18px_40px_-28px_rgba(11,15,25,0.35)]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-dim">
                    <Icon name={r.icon} size={15} />
                  </span>
                  <span>
                    <span className="block font-urbanist text-[14px] font-semibold text-ink">{r.title}</span>
                    <span className="mt-0.5 block font-urbanist text-[12.5px] leading-relaxed text-ink-dim">{r.description}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
