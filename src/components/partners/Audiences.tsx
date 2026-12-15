import { Building2, User, Users, type LucideIcon } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { AUDIENCES } from "@/lib/partnerContent";
import Section from "./Section";

const ICONS: Record<string, LucideIcon> = { user: User, "building-2": Building2, users: Users };
/** each audience opens with its own soft colour (owner, 14 Dec 2026: soft gradients) */
const TINT = [
  "radial-gradient(90% 100% at 0% 0%, rgba(207,200,255,0.55), transparent 70%)",
  "radial-gradient(90% 100% at 100% 0%, rgba(255,207,178,0.55), transparent 70%)",
  "radial-gradient(90% 100% at 50% 0%, rgba(195,225,255,0.6), transparent 70%)",
];

export default function Audiences() {
  return (
    <Section id="audiences-heading" tone="default" wash="lavender" eyebrow="Who it's for" title="People and businesses your clients already trust.">
      <div className="grid gap-5 md:grid-cols-3">
        {AUDIENCES.map((a, i) => {
          const I = ICONS[a.icon] ?? Users;
          return (
            <Reveal key={a.title} delay={i * 70}>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-hairline-light bg-canvas p-7 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(11,15,25,0.35)]">
                <div aria-hidden className="absolute inset-x-0 top-0 h-40 night:opacity-30" style={{ background: TINT[i % TINT.length] }} />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-hairline-light bg-canvas/90 text-ink shadow-sm backdrop-blur transition-transform duration-300 group-hover:scale-105">
                  <I size={20} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3 className="relative mt-6 font-urbanist text-[22px] font-bold tracking-tight text-ink">{a.title}</h3>
                <ul className="relative mt-4 space-y-2.5">
                  {a.examples.map((e) => (
                    <li key={e} className="flex items-center gap-2.5 font-urbanist text-[14.5px] text-ink-mid">
                      <span aria-hidden className="h-1 w-1 rounded-full bg-ink-faint" />
                      {e}
                    </li>
                  ))}
                </ul>
                <p className="relative mt-6 w-fit rounded-full bg-brand-soft px-3 py-1 font-urbanist text-[12px] font-semibold text-brand-text">{a.fit}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
