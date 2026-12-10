"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MarkSvg from "@/components/brand/MarkSvg";
import { SectionEyebrow, SectionTitle, SectionDescription } from "@/components/system/SectionHeading";
import { Icon } from "@/lib/icons";
import type { IndustryLink } from "@/lib/navigation";
import { useCycle } from "./useCycle";

/**
 * /industries, under the hero (owner, 10 Dec 2026): the same three crafts go
 * in, CodeShaper shapes them, and what comes out depends on the industry you
 * pick. The right-hand side is each industry's own list from the CMS.
 */
const CRAFTS = [
  { icon: "pen-tool", title: "Product design", href: "/services/ui-ux-product-design" },
  { icon: "code-2", title: "Software development", href: "/services/ai-software-development" },
  { icon: "sparkles", title: "AI and automation", href: "/services/ai-agents-automation" },
];

// three rows of 84px with 20px between: their middles, as the connectors see them
const ROWS = [42, 146, 250];
const H = 292;

/** Dotted curves between a column of three cards and the middle. */
function Wires({ side }: { side: "in" | "out" }) {
  return (
    <svg aria-hidden viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="hidden h-[292px] w-full lg:block">
      {ROWS.map((y) => {
        const d = side === "in" ? `M0 ${y} C 55 ${y}, 45 146, 100 146` : `M0 146 C 55 146, 45 ${y}, 100 ${y}`;
        return (
          <g key={y}>
            <path d={d} fill="none" stroke="#dcdcea" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <path className="flow-dots" d={d} fill="none" stroke="#6557e8" strokeWidth={4} strokeDasharray="0.1 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
    </svg>
  );
}

const CARD = "flex h-[84px] items-center gap-4 rounded-xl border border-[#0b0f19]/10 bg-white px-5 font-urbanist";
const CHIP = "grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#f2f1fb] text-ink";

export default function IndustryFlow({ industries }: { industries: IndustryLink[] }) {
  const { active, setActive, hold } = useCycle(industries.length, 3200);
  const ind = industries[active];

  return (
    <section aria-labelledby="industry-flow-heading" className="theme-light bg-light-surface px-3 sm:px-4">
      <style>{`
        @keyframes flow-dots { to { stroke-dashoffset: -28 } }
        .flow-dots { animation: flow-dots 1.4s linear infinite }
        @keyframes flow-in { from { opacity: 0; transform: translateX(10px) } }
        .flow-in { animation: flow-in .45s ease-out both }
        @media (prefers-reduced-motion: reduce) { .flow-dots, .flow-in { animation: none } }
      `}</style>
      <div className="rounded-[28px] bg-white py-14 sm:rounded-[32px] lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <SectionEyebrow className="mx-auto">How it connects</SectionEyebrow>
            <SectionTitle id="industry-flow-heading" className="text-balance">
              One team, shaped to your industry.
            </SectionTitle>
            <SectionDescription className="mt-4">Pick an industry and see what the same three skills turn into.</SectionDescription>
          </div>

          <div {...hold}>
            <div role="group" aria-label="Choose an industry" className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2">
              {industries.map((x, i) => (
                <button
                  key={x.href}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={`rounded-full border px-3.5 py-1.5 font-urbanist text-[13px] font-medium transition-colors ${i === active ? "border-[#0b0f19] bg-[#0b0f19] text-white" : "border-[#0b0f19]/10 text-ink-dim hover:border-[#0b0f19]/30 hover:text-ink"}`}
                >
                  {x.label}
                </button>
              ))}
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-[300px_1fr_190px_1fr_300px] lg:items-center lg:gap-0">
              <ul aria-label="What we bring" className="grid gap-5">
                {CRAFTS.map((c) => (
                  <li key={c.title}>
                    <Link href={c.href} className={`${CARD} transition-colors hover:border-[#6557e8]/50`}>
                      <span className={CHIP}>
                        <Icon name={c.icon} size={19} />
                      </span>
                      <span className="text-[16px] font-bold text-ink">{c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Wires side="in" />
              <div className="flex flex-col items-center py-2 text-center">
                <span aria-hidden className="grid h-28 w-28 place-items-center rounded-full border border-[#6557e8]/20 bg-white shadow-[0_0_0_12px_rgba(101,87,232,0.06),0_24px_40px_-24px_rgba(97,95,255,0.6)]">
                  <MarkSvg premium id="flow-mark" className="h-16 w-16" />
                </span>
                <p className="mt-5 font-urbanist text-[15px] font-bold text-ink">CodeShaper</p>
              </div>
              <Wires side="out" />
              <ul aria-label={`What we build for ${ind.label}`} aria-live="off" className="grid gap-5">
                {ind.systems.slice(0, 3).map((s, i) => (
                  <li key={`${ind.href}-${s}`} className={`flow-in ${CARD}`} style={{ animationDelay: `${i * 80}ms` }}>
                    <span className={CHIP}>
                      <Icon name={ind.icon} size={19} />
                    </span>
                    <span className="text-[16px] font-bold text-ink">{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center font-urbanist text-[15px] text-ink-dim">
              <span>{ind.outcome}.</span>
              <Link href={ind.href} className="group inline-flex items-center gap-1.5 font-semibold text-ink">
                See {ind.label}
                <ArrowRight size={15} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
