import { Check, X } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { GOOD_FIT, NOT_A_FIT } from "@/lib/partnerContent";
import Section from "./Section";

export default function FitLists() {
  return (
    <Section id="fit-heading" tone="white" wash="lavender" eyebrow="Fit" title="We're selective about who we grow with.">
      <div className="grid gap-5 md:grid-cols-2">
        <Reveal>
          <div className="relative h-full overflow-hidden rounded-3xl border border-brand/25 bg-canvas p-7 shadow-[0_30px_60px_-40px_rgba(97,95,255,0.45)]">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_80%_at_0%_0%,rgba(174,159,255,0.3),transparent_70%)] night:opacity-40" />
            <h3 className="relative font-urbanist text-xl font-bold text-ink">Good fit</h3>
            <ul className="relative mt-5 space-y-3">
              {GOOD_FIT.map((t) => (
                <li key={t} className="flex gap-3 text-[14.5px] text-ink-mid">
                  <Check size={17} strokeWidth={2} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <div className="h-full rounded-3xl border border-hairline-light bg-light-surface/80 p-7 backdrop-blur">
            <h3 className="font-urbanist text-xl font-bold text-ink">Not a fit</h3>
            <ul className="mt-5 space-y-3">
              {NOT_A_FIT.map((t) => (
                <li key={t} className="flex gap-3 text-[14.5px] text-ink-mid">
                  <X size={17} strokeWidth={2} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
