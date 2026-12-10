import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import { Icon } from "@/lib/icons";

/** /industries "how we start": answers the buyer's worry that AI is a big, risky project. */
const STEPS = [
  { icon: "target", title: "Pick one task", text: "We look at your week together and choose the one job that eats the most time. That is the first build, with a clear scope." },
  { icon: "users", title: "Run it beside your team", text: "The new tool works next to the old way. Your people check its work, so nothing breaks while everyone learns to trust it." },
  { icon: "refresh-cw", title: "Keep what works, then grow", text: "Once it earns its place we add the next job. The code is yours at every step." },
];

export default function IndustryStart({ card = false }: { card?: boolean }) {
  return (
    <div className={`bg-light-surface ${card ? "p-3 sm:p-4" : ""}`}>
    <section aria-labelledby="start-heading" className={`theme-light py-14 lg:py-20 ${card ? "rounded-[32px] bg-canvas" : ""}`}>
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionEyebrow>How we start</SectionEyebrow>
              <SectionTitle id="start-heading" className="max-w-xl text-balance">
                Start with one task, not a big AI project.
              </SectionTitle>
            </div>
            <Link href="/contact" data-booking="message" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0b0f19] px-6 py-3 font-urbanist text-sm font-semibold text-white transition-colors hover:bg-[#1f2433]">
              Find our first task
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-[22px] border border-[#0b0f19]/10 bg-white p-7">
              <div className="flex items-center justify-between">
                <span aria-hidden className="grid h-11 w-11 place-items-center rounded-lg bg-[#f2f1fb] text-ink">
                  <Icon name={s.icon} size={19} />
                </span>
                <span aria-hidden className="font-urbanist text-[40px] font-bold leading-none tracking-tight text-[#0b0f19]/10">0{i + 1}</span>
              </div>
              <h3 className="mt-8 font-urbanist text-[20px] font-bold tracking-tight text-ink">{s.title}</h3>
              <p className="mt-2.5 font-urbanist text-[14.5px] leading-relaxed text-ink-dim">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
    </div>
  );
}
