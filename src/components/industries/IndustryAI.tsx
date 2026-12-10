import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import FounderNote from "@/components/blog/FounderNote";
import { INDUSTRY_AI } from "@/lib/industryAI";

/**
 * Founder quotes for industry pages, by slug. Only words a founder has actually
 * approved go here. Until then the live site shows no quote; the dev server
 * shows the draft below, clearly marked, so it can be reviewed.
 */
const APPROVED_QUOTES: Record<string, { by: "founder" | "cofounder"; quote: string }> = {};

const DRAFT =
  "Before we add AI to any business, we ask which task your team repeats every day and would happily hand over. We start there, keep a person in charge of the final decision, and grow it only once it has proved itself.";

export default function IndustryAI({ slug, name }: { slug: string; name: string }) {
  const items = INDUSTRY_AI[slug];
  if (!items) return null;
  const approved = APPROVED_QUOTES[slug];
  const draft = !approved && process.env.NODE_ENV !== "production";

  return (
    <section aria-labelledby="ai-heading" className="theme-light bg-light-surface py-14 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
          <Reveal>
            <SectionEyebrow>AI for {name}</SectionEyebrow>
            <SectionTitle id="ai-heading" className="text-balance">
              Where AI helps, and where to start.
            </SectionTitle>
            <SectionDescription className="mt-4 max-w-md">
              Four jobs AI can take off your team. Begin with one, check it against how you work today, then add the next. Your people keep the final say.
            </SectionDescription>
          </Reveal>
          <ol className="grid gap-4 sm:grid-cols-2">
            {items.map(([title, what], i) => (
              <li key={title} className={`rounded-[22px] border p-6 ${i === 0 ? "border-[#6557e8]/30 bg-gradient-to-br from-[#f3f1ff] to-[#e4ecfd]" : "border-[#0b0f19]/10 bg-white"}`}>
                <div className="flex items-center justify-between gap-3">
                  <span aria-hidden className="font-urbanist text-[13px] font-bold tabular-nums text-ink-dim">0{i + 1}</span>
                  {i === 0 && <span className="rounded-full bg-[#0b0f19] px-3 py-1 font-urbanist text-[11px] font-semibold text-white">Start here</span>}
                </div>
                <h3 className="mt-6 font-urbanist text-[18px] font-bold leading-snug tracking-tight text-ink">{title}</h3>
                <p className="mt-2 font-urbanist text-[14px] leading-relaxed text-ink-dim">{what}</p>
              </li>
            ))}
          </ol>
        </div>

        {approved && <FounderNote by={approved.by} quote={approved.quote} />}
        {draft && (
          <div className="relative">
            <FounderNote by="cofounder" quote={DRAFT} />
            <p className="absolute -top-3 left-6 rounded-full bg-[#fef3c7] px-3 py-1 font-urbanist text-[11px] font-semibold text-[#92400e]">Draft quote, not approved. Hidden on the live site.</p>
          </div>
        )}
      </div>
    </section>
  );
}
