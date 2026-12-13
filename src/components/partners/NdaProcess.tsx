import Link from "next/link";
import { ArrowRight, Briefcase, Handshake, Lock, Percent, Tag, type LucideIcon } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { LOCKED_TERMS, NDA_STEPS } from "@/lib/partnerContent";
import Section from "./Section";

const ICONS: Record<string, LucideIcon> = { briefcase: Briefcase, percent: Percent, handshake: Handshake, tag: Tag };
/** Steps up to and including the NDA are open to anyone. */
const OPEN_STEPS = 3;

export default function NdaProcess() {
  return (
    <Section id="process-heading" anchor="how-it-works" tone="default" eyebrow="How it works" title="A structured, NDA-protected process.">
      <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <ol>
          {NDA_STEPS.map((s, i) => {
            const open = i < OPEN_STEPS;
            const last = i === NDA_STEPS.length - 1;
            return (
              <Reveal key={s.title} delay={i * 50}>
                <li className="relative grid grid-cols-[40px_1fr] gap-4 pb-7">
                  {!last && <span className={`absolute bottom-0 left-[19px] top-11 w-px ${open && i < OPEN_STEPS - 1 ? "bg-brand" : "bg-hairline-strong"}`} aria-hidden="true" />}
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full border font-urbanist text-[13px] font-bold ${open ? "border-brand bg-brand text-white" : "border-hairline-strong bg-canvas text-ink-dim"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="font-urbanist text-lg font-bold text-ink">{s.title}</h3>
                    <p className="mt-1 max-w-md text-[14px] leading-relaxed text-ink-dim">{s.body}</p>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>

        <Reveal delay={100} className="lg:sticky lg:top-28">
          <div className="rounded-3xl border border-hairline-light bg-canvas p-6 sm:p-7">
            <h3 className="font-urbanist text-xl font-bold tracking-tight text-ink">Shared after the NDA</h3>
            <p className="mt-1 text-[14px] text-ink-dim">What every partnership agrees on, privately.</p>
            <ul className="mt-5 space-y-2.5">
              {LOCKED_TERMS.map((t) => {
                const I = ICONS[t.icon] ?? Briefcase;
                return (
                  <li key={t.title} className="flex items-center gap-3.5 rounded-2xl border border-hairline-light bg-light-surface px-4 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-dim">
                      <I size={16} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-urbanist text-[15px] font-bold text-ink">{t.title}</p>
                      <span className="mt-1.5 block h-2 w-28 rounded bg-[repeating-linear-gradient(90deg,#e6e6ec_0_26px,transparent_26px_32px)]" aria-hidden="true" />
                    </div>
                    <span className="flex items-center gap-1 text-[11.5px] font-semibold text-brand">
                      <Lock size={12} strokeWidth={2} aria-hidden="true" /> Locked
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href="#apply" className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-urbanist text-sm font-semibold text-canvas transition-transform duration-300 hover:scale-[1.02]">
              Request NDA &amp; terms
              <ArrowRight size={15} strokeWidth={1.75} />
            </Link>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
