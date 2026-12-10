import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { Module, StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/**
 * The diagnosis: the quotable answer, published research about where the
 * industry's time goes (each number links to its source), and one working day
 * with the moments where time leaks. Each moment links to its fix below.
 */
export default function StoryCost({ section, modules, card = true }: { section: Extract<StorySection, { type: "cost" }>; modules: Module[]; card?: boolean }) {
  const s = surface(card);
  const cost = section;
  const answer = { question: section.question, text: section.answer };
  const dayLabel = section.dayLabel;
  return (
    <div className={s.outer}>
      <section aria-labelledby="cost-heading" className={`theme-light overflow-hidden ${s.inner}`}>
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-20">
            <div>
              <SectionEyebrow>Where the day goes</SectionEyebrow>
              <SectionTitle id="cost-heading" size="lg" className="max-w-xl text-balance">
                {cost.title}
              </SectionTitle>
            </div>
            <div className="font-urbanist lg:pb-1">
              <h3 className="text-[15px] font-bold text-ink">{answer.question}</h3>
              <p className="mt-2 text-pretty text-[16px] leading-relaxed text-ink-dim">{answer.text}</p>
            </div>
          </div>

          <ul className="mt-14 grid border-t border-[#0b0f19]/12 font-urbanist sm:grid-cols-3">
            {cost.evidence.map((e, i) => (
              <li key={e.value} className={`flex flex-col border-b border-[#0b0f19]/12 py-7 sm:border-b-0 sm:py-9 ${i > 0 ? "sm:border-l sm:pl-8" : ""} ${i < cost.evidence.length - 1 ? "sm:pr-8" : ""}`}>
                <p className="font-display text-[52px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums lg:text-[64px]">{e.value}</p>
                <p className="mt-4 max-w-[30ch] text-[15px] leading-snug text-ink">{e.label}</p>
                <p className="mt-auto pt-5">
                  <a href={e.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-ink-dim underline decoration-[#0b0f19]/20 underline-offset-[3px] hover:text-ink">
                    {e.source.label}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                </p>
              </li>
            ))}
          </ul>

          {modules.length > 0 && (
          <div className={`mt-14 rounded-[24px] ${s.raised} p-6 font-urbanist sm:p-8 lg:p-10`}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[18px] font-bold text-ink">{dayLabel}</h3>
              <p className="hidden text-[13px] text-ink-dim sm:block">Tap a moment to see what we build for it</p>
            </div>
            <div className="relative mt-8">
            <span aria-hidden className="absolute left-0 right-0 top-[30px] hidden h-px bg-[#0b0f19]/15 lg:block" />
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {modules.map((m, i) => (
                <li key={m.time} className="relative lg:pr-8">
                  <a href={`#build-${i + 1}`} className="group block rounded-xl outline-offset-4">
                    <span className="block text-[13px] font-bold tabular-nums text-ink-dim">{m.time}</span>
                    <span aria-hidden className="relative z-[1] mt-2 hidden h-3 w-3 rounded-full border-2 border-white bg-[#0b0f19] ring-1 ring-[#0b0f19]/20 transition-colors group-hover:bg-brand lg:block" />
                    <span className="mt-2 block text-[17px] font-bold leading-snug text-ink lg:mt-5">{m.moment}</span>
                    <span className="mt-2 block text-[14px] leading-relaxed text-ink-dim">{m.pain}</span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink underline decoration-[#0b0f19]/20 underline-offset-[3px] group-hover:decoration-ink">
                      {m.title}
                      <ArrowDown size={13} aria-hidden />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            </div>
          </div>
          )}
        </div>
      </section>
    </div>
  );
}
