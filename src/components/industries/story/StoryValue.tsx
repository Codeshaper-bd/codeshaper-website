"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

const WORK_DAYS = 22;

/** A number inside the sentence, with small minus and plus buttons. */
function Num({ value, set, step, min, max, suffix = "", name }: { value: number; set: (v: number) => void; step: number; min: number; max: number; suffix?: string; name: string }) {
  const btn = "grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#0b0f19]/15 bg-white text-ink transition-colors hover:border-[#0b0f19]/40 disabled:opacity-30";
  return (
    <span className="mx-1 inline-flex -translate-y-[2px] items-center gap-1 whitespace-nowrap rounded-full border border-[#0b0f19]/10 bg-light-surface p-1 align-middle leading-none">
      <button type="button" className={btn} aria-label={`Lower ${name}`} disabled={value <= min} onClick={() => set(Math.max(min, value - step))}>
        <Minus size={13} aria-hidden />
      </button>
      <output aria-label={name} className="min-w-[2.2ch] text-center tabular-nums text-ink">
        {value}
        {suffix}
      </output>
      <button type="button" className={btn} aria-label={`Raise ${name}`} disabled={value >= max} onClick={() => set(Math.min(max, value + step))}>
        <Plus size={13} aria-hidden />
      </button>
    </span>
  );
}

/** The visitor's own numbers, written as a sentence. No figures of ours. */
export default function StoryValue({ section: calculator, card = false }: { section: Extract<StorySection, { type: "value" }>; card?: boolean }) {
  const s = surface(card);
  const [perDay, setPerDay] = useState(calculator.perDay);
  const [minutes, setMinutes] = useState(calculator.minutes);
  const [share, setShare] = useState(calculator.share);
  const hours = Math.round((perDay * minutes * (share / 100) * WORK_DAYS) / 60);

  return (
    <div className={s.outer}>
    <section aria-labelledby="value-heading" className={`theme-light ${s.inner}`}>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
        <SectionEyebrow>What it is worth</SectionEyebrow>
        <SectionTitle id="value-heading" size="lg" className="max-w-2xl text-balance">
          {calculator.title || "Work it out with your own numbers."}
        </SectionTitle>

        <div className="mt-12 grid overflow-hidden rounded-[28px] border border-[#0b0f19]/10 bg-white font-urbanist lg:grid-cols-[1.45fr_0.55fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="text-[22px] font-semibold leading-[1.75] tracking-tight text-ink-dim sm:text-[28px]">
              Your team handles
              <Num name={calculator.unit + " a day"} value={perDay} set={setPerDay} step={5} min={5} max={300} />
              <span className="text-ink">{calculator.unit}</span> a day, at
              <Num name="minutes each" value={minutes} set={setMinutes} step={1} min={1} max={30} />
              minutes each. If an assistant takes
              <Num name="share handled by the assistant" value={share} set={setShare} step={10} min={10} max={90} suffix="%" />
              of them,
            </p>
            <p className="mt-8 max-w-lg text-[12.5px] leading-relaxed text-ink-dim">An estimate over {WORK_DAYS} working days from the numbers you enter. The share is your guess: we check it against your real requests before you commit.</p>
          </div>
          <div className="flex flex-col justify-between gap-8 border-t border-[#0b0f19]/10 bg-[#fbfaf8] p-7 sm:p-10 lg:border-l lg:border-t-0">
            <div>
              <p className="text-[14px] font-semibold text-ink-dim">your team gets back</p>
              <p aria-live="polite" className="font-display mt-2 text-[76px] font-bold leading-none tracking-[-0.04em] text-ink tabular-nums sm:text-[92px]">
                {hours}
              </p>
              <p className="mt-2 text-[17px] font-bold text-ink">hours a month</p>
              <p className="mt-1 text-[14px] text-ink-dim">about {Math.max(1, Math.round(hours / 8))} working days</p>
            </div>
            <Link href="/contact" data-booking="message" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0b0f19] px-6 py-3 text-[14px] font-semibold text-white">
              Check this with us <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
