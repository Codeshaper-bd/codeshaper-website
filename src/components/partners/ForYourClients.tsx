import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { Icon } from "@/lib/icons";
import { ENGAGEMENT_MODELS, SERVICE_GROUPS, servicePath } from "@/data/services";
import Section from "./Section";

/** What partners can offer: our real service groups and engagement models (data/services.ts). */
export default function ForYourClients() {
  return (
    <Section id="clients-heading" tone="default" wash="peach" eyebrow="What your clients get" title="Everything we build, and five ways to work with us.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SERVICE_GROUPS.map((g, i) => (
          <Reveal key={g.slug} delay={i * 50}>
            <Link href={servicePath(g.slug)} className="group flex h-full flex-col rounded-2xl border border-hairline-light bg-canvas/90 p-5 backdrop-blur transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-hairline-strong hover:shadow-[0_24px_48px_-30px_rgba(11,15,25,0.35)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
                <Icon name={g.icon} size={16} />
              </span>
              <h3 className="mt-4 font-urbanist text-[15.5px] font-bold leading-snug text-ink">{g.name}</h3>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-dim">{g.focus}</p>
              <ArrowUpRight size={15} className="mt-3 text-ink-faint transition-colors group-hover:text-ink" aria-hidden="true" />
            </Link>
          </Reveal>
        ))}
      </div>
      <Reveal delay={150}>
        <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="Engagement models">
          {ENGAGEMENT_MODELS.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="inline-flex items-center gap-2 rounded-full border border-hairline-light bg-canvas px-4 py-2 text-[13px] font-medium text-ink-mid transition-colors hover:border-hairline-strong hover:text-ink">
                {m.label}
                <span className="text-ink-faint">· {m.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
