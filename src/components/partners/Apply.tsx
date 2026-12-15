import { Suspense } from "react";
import Reveal from "@/components/system/Reveal";
import { PARTNER_OWNER_INPUTS } from "@/lib/partnerContent";
import OwnerInput from "./OwnerInput";
import PartnerForm from "./PartnerForm";
import Section from "./Section";

const NEXT = ["We review your application", "A 30-minute fit call", "Mutual NDA and your terms"];

export default function Apply() {
  const days = PARTNER_OWNER_INPUTS.replyBusinessDays;
  const replyText = days ? `within ${days} business days` : "soon";
  return (
    <Section id="apply-heading" anchor="apply" tone="white" wash="peach" eyebrow="Apply" title="Let's grow together.">
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink-dim">
            Tell us about you and your clients. We reply within <OwnerInput value={days} unit="business days" />.
          </p>
          <ol className="mt-8 space-y-4">
            {NEXT.map((n, i) => (
              <li key={n} className="flex items-center gap-3.5 text-[15px] text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft font-urbanist text-[12px] font-bold text-brand">{String(i + 1).padStart(2, "0")}</span>
                {n}
              </li>
            ))}
          </ol>
          <ul className="mt-10 flex flex-wrap gap-2">
            {["No fee to join", "Mutual NDA", "Any of three programs"].map((t) => (
              <li key={t} className="rounded-full border border-hairline-light bg-canvas/70 px-3.5 py-1.5 font-urbanist text-[13px] font-semibold text-ink backdrop-blur">
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <div className="rounded-[28px] border border-[#0b0f19]/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(11,15,25,0.04),0_30px_60px_-40px_rgba(11,15,25,0.35)] sm:p-8">
            <Suspense fallback={<div className="min-h-96" />}>
              <PartnerForm replyText={replyText} />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
