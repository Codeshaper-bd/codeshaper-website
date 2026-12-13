import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { PROGRAMS } from "@/lib/partnerContent";
import Section from "./Section";

const ROWS: { key: "forWho" | "youDo" | "weDo" | "owner" | "earn"; label: string }[] = [
  { key: "forWho", label: "For" },
  { key: "youDo", label: "You" },
  { key: "weDo", label: "We" },
  { key: "owner", label: "The client" },
  { key: "earn", label: "You earn" },
];

export default function Programs() {
  return (
    <Section id="programs-heading" tone="white" eyebrow="Two programs" title="Refer a client, or sell under your own brand.">
      <div className="grid gap-5 lg:grid-cols-2">
        {PROGRAMS.map((p, i) => (
          <Reveal key={p.id} delay={i * 80}>
            <article className="flex h-full flex-col rounded-3xl border border-hairline-light bg-light-surface p-7 lg:p-9">
              <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{p.name}</p>
              <h3 className="mt-2 font-urbanist text-2xl font-bold tracking-tight text-ink">{p.tagline}</h3>
              <dl className="mt-6 flex-1 divide-y divide-hairline-light border-y border-hairline-light">
                {ROWS.map((r) => (
                  <div key={r.key} className="grid grid-cols-[96px_1fr] gap-4 py-3.5 text-[14px]">
                    <dt className="font-medium text-ink-dim">{r.label}</dt>
                    <dd className="text-ink">{p[r.key]}</dd>
                  </div>
                ))}
              </dl>
              <Link href={`/partner-program?type=${p.id}#apply`} className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-hairline-strong bg-canvas px-6 py-3 font-urbanist text-sm font-semibold text-ink transition-colors hover:border-ink">
                {p.cta}
                <ArrowRight size={15} strokeWidth={1.75} />
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
