"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import CountUp from "@/components/system/CountUp";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { PARTNER_DEAL, PARTNER_OWNER_INPUTS, TEAM_TERMS } from "@/lib/partnerContent";
import MeshGradient from "@/components/sections/footer/MeshGradient";
import { useTheme } from "@/lib/theme";
import DealFlow from "./DealFlow";

/**
 * S2 "The deal" (owner, 14 Dec 2026), as a partner term sheet: one elevated card with
 * Referral / White-label tabs, the headline figure large and the terms as a ruled list.
 * The white-label rate itself stays private until the owner sets it.
 * Owner, 14 Dec 2026 ("soft gradient, mesh gradient, illustration, animation, images"): the footer's
 * living mesh gradient behind the section (second approved use), the DealFlow illustration beside the
 * sheet, and a glass sheet over the mesh.
 */
type Term = { k: string; v: string; sub?: string };
const d = PARTNER_DEAL;
const v = PARTNER_OWNER_INPUTS;

const SHEETS = {
  referral: {
    label: "Referral",
    figure: <CountUp value={d.rate} suffix="%" duration={1100} />,
    figureText: `${d.rate}%`,
    lede: `of everything your client pays us in their first ${d.months} months.`,
    terms: [
      { k: "Your rate", v: `${d.rate}% → ${d.trustedRate}%`, sub: `${d.trustedRate}% from your third client` },
      { k: "Paid", v: v.payoutDays ? `Within ${v.payoutDays} days` : "After each payment", sub: "of each client payment, with a statement" },
      { k: "Protected", v: v.protectionMonths ? `${v.protectionMonths} months` : "From acceptance", sub: "from the day we accept your introduction" },
      { k: "Minimum", v: "None", sub: "one good introduction is enough" },
    ] as Term[],
    cta: { label: "Apply as referral partner", href: "/partner-program?type=referral#apply" },
  },
  "white-label": {
    label: "White-label",
    figure: <CountUp value={100} suffix="%" duration={1100} />,
    figureText: "100%",
    lede: "of the client relationship stays yours: your contract, your brand, your price.",
    terms: [
      { k: "Your rate", v: "Partner rate", sub: "from your first project, shared after the NDA" },
      { k: "Your margin", v: "You set it", sub: "your price on top of our rate" },
      { k: "Your brand", v: "Only yours", sub: "your client never sees ours" },
      { k: "Minimum", v: "None", sub: "no ladder, no volume commitment" },
    ] as Term[],
    cta: { label: "Apply as white-label partner", href: "/partner-program?type=white-label#apply" },
  },
  "team-extension": {
    label: "Team extension",
    short: "Team",
    figure: <CountUp value={TEAM_TERMS.overlapHours} suffix="h+" duration={900} />,
    figureText: `${TEAM_TERMS.overlapHours}h+`,
    lede: "of overlap with your working day. Our engineers join your team: your stand-ups, your tools, your process.",
    terms: [
      { k: "Your rate", v: "Monthly", sub: "per engineer, shared after the NDA" },
      { k: "Minimum", v: `${TEAM_TERMS.minMonths} months`, sub: `then scale up or down with ${TEAM_TERMS.noticeDays} days notice` },
      { k: "Replacement", v: `Within ${TEAM_TERMS.replaceWeeks} weeks`, sub: "if someone is not the right fit, at no cost" },
      { k: "Your code", v: "Yours", sub: "you own the code and the roadmap" },
    ] as Term[],
    cta: { label: "Apply for team extension", href: "/partner-program?type=team-extension#apply" },
  },
} as const;
type Key = keyof typeof SHEETS;

export default function DealGlance() {
  const [tab, setTab] = useState<Key>("referral");
  const s = SHEETS[tab];
  const ref = useRef<HTMLElement>(null);
  const night = useTheme() === "dark";

  return (
    <div className="bg-light-surface px-3 sm:px-4">
      <section ref={ref} aria-labelledby="deal-heading" className="theme-light relative isolate overflow-hidden rounded-section bg-canvas py-16 lg:py-24">
        {/* the living mesh, soft: strongest behind the sheet, fading to white at the edges */}
        <MeshGradient
          key={night ? "night" : "day"}
          target={ref}
          night={night}
          className="-z-10 [mask-image:radial-gradient(95%_90%_at_62%_55%,black_40%,transparent_88%)] [-webkit-mask-image:radial-gradient(95%_90%_at_62%_55%,black_40%,transparent_88%)]"
        />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-16 lg:px-10">
          <Reveal>
            <SectionEyebrow>The deal</SectionEyebrow>
            <SectionTitle id="deal-heading" className="max-w-md">
              Clear numbers. Paid on time.
            </SectionTitle>
            <p className="mt-5 max-w-md font-urbanist text-[16.5px] leading-relaxed text-ink-dim">
              The same standard terms for every partner, confirmed in writing before your first introduction.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["No fee to join", "Mutual NDA", "Paid on money we receive"].map((t) => (
                <li key={t} className="rounded-full border border-hairline-light bg-canvas/70 px-3.5 py-1.5 font-urbanist text-[13px] font-semibold text-ink backdrop-blur">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-10 lg:mt-12">
              <DealFlow kind={tab} />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative">
              {/* a second sheet behind, for depth */}
              <div aria-hidden className="absolute inset-x-6 -bottom-3 top-6 rounded-[28px] border border-hairline-light bg-canvas/50 backdrop-blur-sm sm:inset-x-10" />

              <article className="relative overflow-hidden rounded-[28px] border border-white/60 night:border-hairline-light bg-canvas/85 backdrop-blur-xl shadow-[0_1px_2px_rgba(11,15,25,0.05),0_40px_80px_-40px_rgba(11,15,25,0.35)]">
                {/* header: the sheet's title and the program switch */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline-light px-6 py-4 sm:px-8">
                  <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Partner term sheet</p>
                  <div
                    role="tablist"
                    aria-label="Program"
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                      const keys = Object.keys(SHEETS) as Key[];
                      const next = keys[(keys.indexOf(tab) + (e.key === "ArrowRight" ? 1 : keys.length - 1)) % keys.length];
                      setTab(next);
                      document.getElementById(`deal-tab-${next}`)?.focus();
                    }}
                    className="flex rounded-full border border-hairline-light bg-light-surface p-1">
                    {(Object.keys(SHEETS) as Key[]).map((k) => (
                      <button
                        key={k}
                        role="tab"
                        id={`deal-tab-${k}`}
                        aria-selected={tab === k}
                        tabIndex={tab === k ? 0 : -1}
                        aria-controls="deal-panel"
                        onClick={() => setTab(k)}
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 font-urbanist text-[13px] font-semibold transition-colors sm:px-4 ${tab === k ? "bg-ink text-canvas shadow-sm" : "text-ink-dim hover:text-ink"}`}
                      >
                        {"short" in SHEETS[k] ? (
                          <>
                            <span className="sm:hidden">{(SHEETS[k] as { short: string }).short}</span>
                            <span className="hidden sm:inline">{SHEETS[k].label}</span>
                          </>
                        ) : (
                          SHEETS[k].label
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div id="deal-panel" role="tabpanel" aria-labelledby={`deal-tab-${tab}`} key={tab} className="motion-safe:animate-[svc-fade-in_300ms_ease-out_both]">
                  <div className="grid gap-6 px-6 pb-8 pt-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end sm:gap-8 sm:px-8 sm:pt-10">
                    <p className="font-urbanist text-[92px] font-bold leading-[0.85] tracking-[-0.055em] text-ink tabular-nums sm:text-[120px]" aria-label={s.figureText}>
                      <span aria-hidden>{s.figure}</span>
                    </p>
                    <p className="max-w-xs pb-2 font-urbanist text-[16px] leading-relaxed text-ink">{s.lede}</p>
                  </div>

                  <dl className="grid border-t border-hairline-light sm:grid-cols-2">
                    {s.terms.map((t, i) => (
                      <div
                        key={t.k}
                        className={`px-6 py-5 sm:px-8 ${i > 0 ? "border-t border-hairline-light" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-hairline-light" : ""}`}
                      >
                        <dt className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">{t.k}</dt>
                        <dd className="mt-1.5">
                          <span className={`block font-urbanist text-[20px] font-bold tracking-tight ${i === 0 ? "text-brand-text" : "text-ink"}`}>{t.v}</span>
                          {t.sub && <span className="mt-0.5 block font-urbanist text-[13px] text-ink-dim">{t.sub}</span>}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-col gap-4 border-t border-hairline-light bg-light-surface px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                    <p className="font-urbanist text-[12.5px] leading-relaxed text-ink-faint">Standard terms. Confirmed in your written partner agreement.</p>
                    <Link href={s.cta.href} className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-urbanist text-[13.5px] font-semibold text-canvas transition-opacity hover:opacity-90">
                      {s.cta.label}
                      <ArrowRight size={15} strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
