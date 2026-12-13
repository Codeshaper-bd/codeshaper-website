import { Check, X } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { GOOD_FIT, NOT_A_FIT } from "@/lib/partnerContent";
import Section from "./Section";

export default function FitLists() {
  return (
    <Section id="fit-heading" tone="white" eyebrow="Fit" title="We're selective about who we grow with.">
      <div className="grid gap-5 md:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-3xl border border-brand/25 bg-brand-soft/40 p-7">
            <h3 className="font-urbanist text-xl font-bold text-ink">Good fit</h3>
            <ul className="mt-5 space-y-3">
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
          <div className="h-full rounded-3xl border border-hairline-light bg-light-surface p-7">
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
