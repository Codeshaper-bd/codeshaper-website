import { Check, X } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/** Data handling as plain rules: what we always do and never do. No certifications are claimed. */
export default function StoryTrust({ section: trust, card = false }: { section: Extract<StorySection, { type: "trust" }>; card?: boolean }) {
  const s = surface(card);
  const list = (items: string[], yes: boolean) => (
    <ul className="border-t border-[#0b0f19]/12">
      {items.map((t) => (
        <li key={t} className="flex gap-3 border-b border-[#0b0f19]/12 py-4 text-[15.5px] leading-snug text-ink">
          <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${yes ? "bg-[#0b0f19] text-white" : "border border-[#0b0f19]/25 text-ink-dim"}`}>
            {yes ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
          </span>
          {t}
        </li>
      ))}
    </ul>
  );

  return (
    <div className={s.outer}>
    <section aria-labelledby="trust-heading" className={`theme-light ${s.inner}`}>
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10">
        <div className="font-urbanist">
          <SectionEyebrow>Data and safety</SectionEyebrow>
          <SectionTitle id="trust-heading" className="text-balance">
            {trust.title}
          </SectionTitle>
          <p className="mt-8 text-[13px] font-semibold text-ink-dim">Built around the rules you follow</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {trust.rules.map((r) => (
              <li key={r} className="rounded-full border border-[#0b0f19]/15 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink">
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-ink-dim">We check the rules with your compliance team at the start. We don&apos;t certify your system for you.</p>
        </div>
        <div className="grid gap-10 font-urbanist sm:grid-cols-2 sm:gap-8">
          <div>
            <h3 className="mb-4 text-[17px] font-bold text-ink">We always</h3>
            {list(trust.always, true)}
          </div>
          <div>
            <h3 className="mb-4 text-[17px] font-bold text-ink">We never</h3>
            {list(trust.never, false)}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
