import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import type { Phase, StorySection } from "@/lib/industryStory";
import { surface } from "./surface";

/* How a project runs: what the client gets and what we need at each stage.
   Durations are typical, not promised (owner to confirm). */
/** Built-in text, used until Settings › Industry pages has its own. */
export const DEFAULT_PHASES: Phase[] = [
  {
    when: "About 2 weeks",
    title: "Find the first task",
    text: "We sit with your team, follow one task from start to end, and check what your systems let us connect to.",
    get: "A written plan, a fixed price and an honest yes or no",
    need: "One person who knows the work, and sample data",
  },
  {
    when: "A few weeks",
    title: "Build it beside your team",
    text: "It runs on your real systems in a test setup. Your staff use it, correct it and tell us what is wrong.",
    get: "A working tool your team has already tried",
    need: "Short weekly feedback from the people using it",
  },
  {
    when: "Then",
    title: "Go live, then grow",
    text: "We switch it on, watch the logs with you and add the next task only when the first one has proved itself.",
    get: "Everything we built is yours once it is paid for",
    need: "A decision on what to do next, or nothing",
  },
];

/**
 * Phases come from the industry (if it has its own), else Settings › Industry
 * pages, else the built-in text. The industry's first task replaces the first
 * phase's text.
 */
export default function StoryPlan({ section, shared, card = true }: { section: Extract<StorySection, { type: "plan" }>; shared?: Phase[]; card?: boolean }) {
  const s = surface(card);
  const base = section.phases?.length ? section.phases : shared?.length ? shared : DEFAULT_PHASES;
  const phases = base.map((p, i) => (i === 0 && section.firstTask ? { ...p, text: section.firstTask } : p));

  return (
    <div className={s.outer}>
      <section aria-labelledby="plan-heading" className={`theme-light ${s.inner}`}>
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <SectionEyebrow>How we work</SectionEyebrow>
          <SectionTitle id="plan-heading" size="lg" className="max-w-2xl text-balance">
            {section.title || "Start with one task, not a big AI project."}
          </SectionTitle>

          <ol className="mt-14 grid gap-10 font-urbanist lg:grid-cols-3 lg:gap-0">
            {phases.map((p, i) => (
              <li key={p.title} className={`flex flex-col border-t-2 pt-6 lg:pr-10 ${i === 0 ? "border-[#0b0f19]" : "border-[#0b0f19]/12"} ${i > 0 ? "lg:pl-10" : ""}`}>
                <p className="flex items-baseline gap-3 text-[13px] font-bold text-ink-dim">
                  <span className="tabular-nums text-ink">{String(i + 1).padStart(2, "0")}</span>
                  {p.when}
                </p>
                <h3 className="mt-4 text-[22px] font-bold leading-snug tracking-tight text-ink">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-dim">{p.text}</p>
                <dl className="mt-auto space-y-4 pt-7 text-[14px]">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-dim">You get</dt>
                    <dd className="mt-1 font-semibold leading-snug text-ink">{p.get}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-dim">We need</dt>
                    <dd className="mt-1 leading-snug text-ink">{p.need}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
