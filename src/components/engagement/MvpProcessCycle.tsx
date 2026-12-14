import Reveal from "@/components/system/Reveal";
import { SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import { Icon } from "@/lib/icons";

/**
 * MVP Sprint, "Our MVP development process" (owner, 14 Dec 2026): six steps
 * round a circle, clockwise from the top right, the words outside it (right
 * side left-aligned, left side right-aligned). Below lg the circle would not
 * fit beside the words, so the steps become a numbered list with a line down it.
 */
const STEPS = [
  { icon: "message-circle", title: "Consultation", body: "A call with our delivery lead to understand your idea, your goals and your constraints." },
  { icon: "search", title: "Discovery", body: "We test the idea, map the core user journeys and lock the MVP scope and milestones." },
  { icon: "pen-tool", title: "Design & prototyping", body: "Wireframes, UI for the core flows and a clickable prototype you can put in front of users." },
  { icon: "code-2", title: "MVP development", body: "Built in weekly increments, with a demo and your feedback every week." },
  { icon: "rocket", title: "Product launch", body: "Hardening, the pre-launch checklist, then the production release when you are ready." },
  { icon: "trending-up", title: "Handover & growth", body: "Documentation, a v2 roadmap, and support as you grow, if you want us to stay on." },
];

const R = 150; // the circle's radius, px
const ANGLES = [-60, 0, 60, 120, 180, 240]; // clockwise from the top right

function Node({ icon }: { icon: string }) {
  return (
    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-hairline-light bg-canvas text-brand shadow-[0_8px_24px_-16px_rgba(11,15,25,0.35)]">
      <Icon name={icon} size={22} />
    </span>
  );
}

export default function MvpProcessCycle() {
  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <section className="rounded-[32px] bg-canvas py-14 lg:py-20" aria-labelledby="process-heading">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Our Process</p>
            <SectionTitle as="h2" id="process-heading">
              Our MVP development process
            </SectionTitle>
            <SectionDescription className="mx-auto mt-4 max-w-xl">From the first call to launch and beyond, in six steps.</SectionDescription>
          </Reveal>

          {/* desktop: the circle */}
          <Reveal delay={100} className="relative mx-auto mt-14 hidden h-[430px] max-w-[940px] lg:block">
            <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-hairline-light" style={{ width: R * 2, height: R * 2 }} />
            <p aria-hidden className="absolute left-1/2 top-1/2 w-40 -translate-x-1/2 -translate-y-1/2 text-center font-urbanist text-[13px] font-semibold leading-snug text-ink-faint">
              Idea → launch → v2
            </p>
            <ol>
              {STEPS.map((s, i) => {
                const a = (ANGLES[i] * Math.PI) / 180;
                const x = Math.round(R * Math.cos(a));
                const y = Math.round(R * Math.sin(a));
                const right = x >= 0 && i < 3;
                return (
                  // a zero-size point on the circle: the node centres on it, the words sit 48px to its side
                  <li key={s.title} className="absolute h-0 w-0" style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}>
                    <div className="absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
                      <Node icon={s.icon} />
                    </div>
                    <div
                      className={`absolute top-0 w-[250px] -translate-y-1/2 ${right ? "left-12 text-left" : "right-12 text-right"}`}
                    >
                      <h3 className="font-urbanist text-[17px] font-bold text-ink">{s.title}</h3>
                      <p className="mt-1.5 font-urbanist text-[13.5px] leading-relaxed text-ink-dim">{s.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Reveal>

          {/* phones and tablets: a list */}
          <ol className="relative mx-auto mt-10 max-w-lg lg:hidden">
            <span aria-hidden className="absolute bottom-8 left-8 top-8 w-px bg-hairline-light" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <Reveal delay={i * 60} className="flex gap-5 pb-8">
                  <span className="relative shrink-0">
                    <Node icon={s.icon} />
                  </span>
                  <div className="pt-2">
                    <h3 className="font-urbanist text-[17px] font-bold text-ink">{s.title}</h3>
                    <p className="mt-1.5 font-urbanist text-[13.5px] leading-relaxed text-ink-dim">{s.body}</p>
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
