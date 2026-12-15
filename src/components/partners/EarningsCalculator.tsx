"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { PARTNER_DEAL, PARTNER_OWNER_INPUTS } from "@/lib/partnerContent";

/**
 * S3 "What you could earn" (owner, 14 Dec 2026): two sliders (what each client pays us in their
 * first year, how many clients you introduce) and the referral reward, live. Clients 1–2 earn the
 * base rate, from the third the trusted rate; the bar shows each client's reward as one segment.
 * Referral only: the white-label rate is not public. Always labelled an example.
 */
const d = PARTNER_DEAL;
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; show: string }) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-urbanist text-[14px] font-medium text-ink-dim">
          {label}
        </label>
        <output htmlFor={id} className="font-urbanist text-[22px] font-bold tracking-tight text-ink tabular-nums">
          {show}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="calc-range mt-4 w-full"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />
      <div className="mt-2 flex justify-between font-urbanist text-[12px] text-ink-faint">
        <span>{min >= 1000 ? money(min) : min}</span>
        <span>{max >= 1000 ? money(max) + "+" : max}</span>
      </div>
    </div>
  );
}

export default function EarningsCalculator() {
  const [size, setSize] = useState(30000);
  const [count, setCount] = useState(4);

  const rewards = Array.from({ length: count }, (_, i) => (i < d.trustedFrom - 1 ? d.rate : d.trustedRate) * size / 100);
  const total = rewards.reduce((a, b) => a + b, 0);
  const days = PARTNER_OWNER_INPUTS.payoutDays;

  return (
    <section aria-labelledby="calc-heading" className="theme-light relative isolate overflow-hidden bg-light-surface py-16 lg:py-24">
      {/* a soft wash, quieter than the mesh above */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_15%_20%,rgba(174,159,255,0.3),transparent_70%),radial-gradient(50%_55%_at_90%_85%,rgba(255,207,178,0.32),transparent_70%)] night:opacity-40" />
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <SectionEyebrow>What you could earn</SectionEyebrow>
          <SectionTitle id="calc-heading" className="max-w-2xl">
            Move the sliders. See your reward.
          </SectionTitle>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 grid overflow-hidden rounded-[28px] border border-hairline-light bg-canvas shadow-[0_1px_2px_rgba(11,15,25,0.05),0_40px_80px_-48px_rgba(11,15,25,0.35)] lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* inputs */}
            <div className="space-y-10 border-b border-hairline-light p-7 sm:p-10 lg:border-b-0 lg:border-r">
              <Slider label="What each client pays us in their first year" value={size} min={5000} max={250000} step={5000} onChange={setSize} show={money(size)} />
              <Slider label="Clients you introduce" value={count} min={1} max={12} step={1} onChange={setCount} show={String(count)} />
              <p className="font-urbanist text-[12.5px] leading-relaxed text-ink-faint">
                Example only. Your reward is {d.rate}% ({d.trustedRate}% from your third client) of what each client actually pays us in their first {d.months} months.
              </p>
            </div>

            {/* result */}
            <div className="flex flex-col p-7 sm:p-10">
              <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-text">Your reward in the first year</p>
              <p className="mt-3 font-urbanist text-[56px] font-bold leading-none tracking-[-0.045em] text-ink tabular-nums sm:text-[80px]" aria-live="polite">
                {money(total)}
              </p>

              {/* one segment per client: lighter at the base rate, full brand at the trusted rate */}
              <div className="mt-8 flex h-4 w-full gap-[2px] overflow-hidden rounded-full" aria-hidden>
                {rewards.map((r, i) => (
                  <span
                    key={i}
                    className={`h-full transition-[flex-grow] duration-500 ease-out first:rounded-l-full last:rounded-r-full ${i < d.trustedFrom - 1 ? "bg-brand/45" : "bg-brand"}`}
                    style={{ flexGrow: r }}
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-urbanist text-[12.5px] text-ink-dim">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-brand/45" />
                  Clients 1–{Math.min(count, d.trustedFrom - 1)} at {d.rate}%
                </span>
                {count >= d.trustedFrom && (
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-brand" />
                    Clients {d.trustedFrom}–{count} at {d.trustedRate}%
                  </span>
                )}
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-hairline-light pt-6 sm:grid-cols-3">
                <div>
                  <dt className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">Per client</dt>
                  <dd className="mt-1 font-urbanist text-[20px] font-bold tracking-tight text-ink tabular-nums">{money(total / count)}</dd>
                </div>
                <div>
                  <dt className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">Next client</dt>
                  <dd className="mt-1 font-urbanist text-[20px] font-bold tracking-tight text-ink tabular-nums">{money(((count + 1 >= d.trustedFrom ? d.trustedRate : d.rate) * size) / 100)}</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">Paid</dt>
                  <dd className="mt-1 font-urbanist text-[20px] font-bold tracking-tight text-ink">{days ? `Within ${days} days` : "After payment"}</dd>
                </div>
              </dl>

              <Link href="/partner-program?type=referral#apply" className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3 font-urbanist text-[14px] font-semibold text-canvas transition-opacity hover:opacity-90">
                Apply as referral partner
                <ArrowRight size={15} strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
