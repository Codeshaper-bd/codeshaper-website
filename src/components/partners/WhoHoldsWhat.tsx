import Reveal from "@/components/system/Reveal";
import { HOLDS } from "@/lib/partnerContent";
import Section from "./Section";

export default function WhoHoldsWhat() {
  return (
    <Section id="holds-heading" tone="white" eyebrow="Who holds what" title="Clear lines in every partnership.">
      <Reveal>
        <div className="overflow-x-auto rounded-2xl border border-hairline-light">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-hairline-light bg-light-surface text-[11px] uppercase tracking-[0.16em] text-ink-dim">
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  <span className="sr-only">Topic</span>
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-brand">Referral</th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-brand">White-label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-light">
              {HOLDS.map((h) => (
                <tr key={h.row} className="transition-colors hover:bg-light-surface/60">
                  <th scope="row" className="px-5 py-3.5 font-semibold text-ink">{h.row}</th>
                  <td className="px-5 py-3.5 text-ink-mid">{h.referral}</td>
                  <td className="px-5 py-3.5 text-ink-mid">{h.whiteLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    </Section>
  );
}
