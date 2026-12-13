import { Building2, User, Users, type LucideIcon } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { AUDIENCES } from "@/lib/partnerContent";
import Section from "./Section";

const ICONS: Record<string, LucideIcon> = { user: User, "building-2": Building2, users: Users };

export default function Audiences() {
  return (
    <Section id="audiences-heading" tone="default" eyebrow="Who it's for" title="People and businesses your clients already trust.">
      <div className="grid gap-5 md:grid-cols-3">
        {AUDIENCES.map((a, i) => {
          const I = ICONS[a.icon] ?? Users;
          return (
            <Reveal key={a.title} delay={i * 60}>
              <div className="h-full rounded-2xl border border-hairline-light bg-canvas p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline-light text-ink-dim">
                  <I size={17} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-urbanist text-lg font-bold text-ink">{a.title}</h3>
                <ul className="mt-3 space-y-1.5 text-[14px] text-ink-dim">
                  {a.examples.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
                <p className="mt-5 w-fit rounded-full bg-brand-soft px-3 py-1 text-[12px] font-semibold text-brand">{a.fit}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
