import Reveal from "@/components/system/Reveal";
import { SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import ServiceIllustration from "@/components/services/ServiceIllustration";

/**
 * MVP Sprint, "Our MVP development process" (owner, 14 Dec 2026): six steps
 * round a circle, clockwise from the top right, the words outside it (right
 * side left-aligned, left side right-aligned). Adjusted the same day (owner:
 * keep the circle; realistic icons, more room, better words): each node holds
 * a service-card drawing (ServiceIllustration). Timings come from the MVP
 * Sprint timeline in the CMS content; no invented figures.
 * Below xl the circle and its words would not fit side by side, so the steps
 * become a list with a line down it.
 */
export type CycleStep = { art: string; when: string; title: string; body: string };

const STEPS: CycleStep[] = [
  {
    art: "ux-research",
    when: "Before we start",
    title: "Free consultation",
    body: "A call with a delivery lead about your idea, your users and your constraints.",
  },
  {
    art: "product-discovery",
    when: "Days 1–5",
    title: "Discovery & scope lock",
    body: "Goals, success metrics and core user journeys, with scope locked into must-have, should-have and later.",
  },
  {
    art: "ui-ux-design",
    when: "Weeks 1–2",
    title: "Design & prototype",
    body: "Flows, UI for the core screens and a clickable prototype you can test with real users.",
  },
  {
    art: "web-application-development",
    when: "Weeks 2–10",
    title: "Build in weekly increments",
    body: "A working demo every week, your feedback, then the next increment, with QA running alongside.",
  },
  {
    art: "/engagement/end-to-end-delivery",
    when: "Final 1–2 weeks",
    title: "Harden & launch",
    body: "Bug fixing, a performance baseline and the launch checklist, then the production release.",
  },
  {
    art: "cro",
    when: "At launch",
    title: "Handover & v2 plan",
    body: "Code, design files and documentation handed over, with a v2 roadmap shaped by real users.",
  },
];

const R = 180; // the circle's radius, px
const ANGLES = [-60, 0, 60, 120, 180, 240]; // clockwise from the top right

function Node({ art }: { art: string }) {
  return (
    <span className="flex h-[92px] w-[92px] items-center justify-center rounded-full border border-hairline-light bg-canvas shadow-[0_14px_32px_-20px_rgba(11,15,25,0.35)]">
      <ServiceIllustration slug={art} className="h-[58px] w-[70px] translate-y-1" />
    </span>
  );
}

function Words({ step, i, align = "left" }: { step: CycleStep; i: number; align?: "left" | "right" }) {
  return (
    <>
      <p className={`flex items-center gap-2 font-urbanist text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint ${align === "right" ? "justify-end" : ""}`}>
        <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
        <span aria-hidden className="h-px w-3 bg-hairline-light" />
        {step.when}
      </p>
      <h3 className="mt-2 font-urbanist text-[18px] font-bold leading-snug text-ink">{step.title}</h3>
      <p className="mt-1.5 font-urbanist text-[14px] leading-relaxed text-ink-dim">{step.body}</p>
    </>
  );
}

type CycleProps = { steps?: CycleStep[]; title?: string; description?: string; centre?: [string, string] };

export default function MvpProcessCycle({
  steps = STEPS,
  title = "From first call to a live product, in six clear steps.",
  description = "One accountable lead and a demo every week, so you always know where your MVP stands and what happens next.",
  centre = ["6 steps", "idea to launch, then v2"],
}: CycleProps = {}) {
  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <section className="rounded-section bg-canvas px-6 py-16 lg:py-24" aria-labelledby="process-heading">
        {/* the hero's container: 1200px inside the card's 24px padding */}
        <div className="mx-auto max-w-[1200px]">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Our Process</p>
            <SectionTitle as="h2" id="process-heading" className="text-balance">
              {title}
            </SectionTitle>
            <SectionDescription className="mx-auto mt-5 max-w-xl">
              {description}
            </SectionDescription>
          </Reveal>

          {/* wide screens: the circle */}
          <Reveal delay={100} className="relative mx-auto mt-20 hidden h-[520px] max-w-[1080px] xl:block">
            <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-hairline-light" style={{ width: R * 2, height: R * 2 }} />
            <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-hairline-light" style={{ width: R * 2 - 70, height: R * 2 - 70 }} />
            <div aria-hidden className="absolute left-1/2 top-1/2 w-44 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="font-urbanist text-[34px] font-bold leading-none tracking-tight text-ink">{centre[0]}</p>
              <p className="mt-2 font-urbanist text-[13px] font-medium text-ink-faint">{centre[1]}</p>
            </div>
            <ol>
              {steps.map((s, i) => {
                const a = (ANGLES[i] * Math.PI) / 180;
                const x = Math.round(R * Math.cos(a));
                const y = Math.round(R * Math.sin(a));
                const right = i < 3;
                return (
                  // a zero-size point on the circle: the node centres on it, the words sit beside it
                  <li key={s.title} className="absolute h-0 w-0" style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}>
                    <div className="absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
                      <Node art={s.art} />
                    </div>
                    <div className={`absolute top-0 w-[270px] -translate-y-1/2 ${right ? "left-[72px] text-left" : "right-[72px] text-right"}`}>
                      <Words step={s} i={i} align={right ? "left" : "right"} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </Reveal>

          {/* phones, tablets and laptops: a list */}
          <ol className="relative mx-auto mt-14 max-w-xl xl:hidden">
            <span aria-hidden className="absolute bottom-12 left-[46px] top-12 w-px bg-hairline-light" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <Reveal delay={i * 60} className="flex items-start gap-6 pb-10">
                  <span className="relative shrink-0">
                    <Node art={s.art} />
                  </span>
                  <div className="pt-3">
                    <Words step={s} i={i} />
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
