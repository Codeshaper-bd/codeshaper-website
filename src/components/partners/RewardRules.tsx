import { Check } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { PARTNER_OWNER_INPUTS, REWARD_RULES } from "@/lib/partnerContent";
import OwnerInput from "./OwnerInput";
import Section from "./Section";

export default function RewardRules() {
  const v = PARTNER_OWNER_INPUTS;
  return (
    <Section id="rewards-heading" tone="white" eyebrow="How rewards work" title="No fine print. The rules, up front.">
      <Reveal>
        <ul className="divide-y divide-hairline-light border-y border-hairline-light">
          {REWARD_RULES.map((r) => (
            <li key={r.rule} className="grid gap-1 py-4 sm:grid-cols-[28px_1fr_auto] sm:items-center sm:gap-4">
              <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-green-600/10 text-green-700 sm:flex" aria-hidden="true">
                <Check size={13} strokeWidth={2.5} />
              </span>
              <span className="font-urbanist text-[16px] font-semibold text-ink">{r.rule}</span>
              <span className="text-[13.5px] text-ink-dim sm:text-right">
                {typeof r.note === "string" ? (
                  r.note
                ) : "days" in r.note ? (
                  <>
                    within <OwnerInput value={v.payoutDays} unit="days" /> of each client payment
                  </>
                ) : (
                  <>
                    for <OwnerInput value={v.protectionMonths} unit="months" />
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
