"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { HOLDS } from "@/lib/partnerContent";
import Section from "./Section";

/**
 * S8 "Who holds what" (owner, 14 Dec 2026): the three programs side by side. Each column opens with
 * its own soft wash (the same colours as its S4 card); hovering or focusing a column lifts it.
 * Phones: one program at a time, chosen with a switch, rows as a list.
 */
type Col = "referral" | "whiteLabel" | "team";
const COLS: { key: Col; id: string; name: string; wash: string }[] = [
  { key: "referral", id: "referral", name: "Referral", wash: "radial-gradient(90% 120% at 15% 0%, rgba(174,159,255,0.5), transparent 70%), radial-gradient(80% 120% at 100% 100%, rgba(195,225,255,0.55), transparent 70%)" },
  { key: "whiteLabel", id: "white-label", name: "White-label", wash: "radial-gradient(90% 120% at 90% 0%, rgba(255,207,178,0.65), transparent 70%), radial-gradient(80% 120% at 0% 100%, rgba(207,200,255,0.5), transparent 70%)" },
  { key: "team", id: "team-extension", name: "Team extension", wash: "radial-gradient(90% 120% at 10% 100%, rgba(195,225,255,0.65), transparent 70%), radial-gradient(80% 120% at 100% 0%, rgba(174,159,255,0.45), transparent 70%)" },
];

export default function WhoHoldsWhat() {
  const [hot, setHot] = useState<Col | null>(null);
  const [phone, setPhone] = useState<Col>("referral");

  return (
    <Section id="holds-heading" tone="white" eyebrow="Who holds what" title="Clear lines in every partnership.">
      {/* desktop: three columns */}
      <Reveal>
        <div className="hidden md:block" onMouseLeave={() => setHot(null)}>
          <div role="table" aria-label="Who holds what, by program" className="grid grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1fr))]">
            <div role="row" className="contents">
              <div role="columnheader">
                <span className="sr-only">Topic</span>
              </div>
              {COLS.map((c) => (
                <div key={c.key} role="columnheader" className="px-2 pb-3" onMouseEnter={() => setHot(c.key)}>
                  <div className={`relative overflow-hidden rounded-2xl border border-hairline-light px-5 py-5 transition-transform duration-300 ${hot === c.key ? "-translate-y-1" : ""}`}>
                    <div aria-hidden className="absolute inset-0 night:opacity-30" style={{ background: c.wash }} />
                    <p className="relative font-urbanist text-[18px] font-bold tracking-tight text-ink">{c.name}</p>
                    <Link href={`/partner-program?type=${c.id}#apply`} className="relative mt-1 inline-flex items-center gap-1 font-urbanist text-[12.5px] font-semibold text-ink-dim hover:text-ink">
                      Apply <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            {HOLDS.map((h, r) => (
              <div key={h.row} role="row" className="contents">
                <span role="rowheader" className={`flex items-center border-t border-hairline-light px-2 py-4 font-urbanist text-[14px] font-semibold text-ink ${r === HOLDS.length - 1 ? "border-b" : ""}`}>
                  {h.row}
                </span>
                {COLS.map((c) => (
                  <span
                    key={c.key}
                    role="cell"
                    onMouseEnter={() => setHot(c.key)}
                    className={`flex items-center border-t border-hairline-light px-5 py-4 font-urbanist text-[14px] leading-snug transition-colors duration-200 ${r === HOLDS.length - 1 ? "border-b" : ""} ${hot === c.key ? "bg-brand-soft text-ink" : "text-ink-mid"}`}
                  >
                    {h[c.key]}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* phones: one program at a time */}
      <div className="md:hidden">
        <div role="tablist" aria-label="Program" className="flex rounded-full border border-hairline-light bg-light-surface p-1">
          {COLS.map((c) => (
            <button
              key={c.key}
              role="tab"
              aria-selected={phone === c.key}
              onClick={() => setPhone(c.key)}
              className={`flex-1 whitespace-nowrap rounded-full px-2 py-2 font-urbanist text-[12.5px] font-semibold transition-colors ${phone === c.key ? "bg-ink text-canvas" : "text-ink-dim"}`}
            >
              {c.key === "team" ? "Team" : c.name}
            </button>
          ))}
        </div>
        <dl key={phone} role="tabpanel" className="mt-5 overflow-hidden rounded-2xl border border-hairline-light motion-safe:animate-[svc-fade-in_300ms_ease-out_both]">
          {HOLDS.map((h, i) => (
            <div key={h.row} className={`px-5 py-3.5 ${i ? "border-t border-hairline-light" : ""}`}>
              <dt className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">{h.row}</dt>
              <dd className="mt-1 font-urbanist text-[15px] text-ink">{h[phone]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
