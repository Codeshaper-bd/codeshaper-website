"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import type { Solution } from "@/lib/caseStudies";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * S3, challenge → solution. The brief's challenges and what was at risk,
 * then each problem paired with what we did and why it worked: a list of
 * problems beside one open answer on wide screens (tabs), an accordion on
 * phones. Every answer stays in the page for search engines.
 */
export default function CaseStudyChallenges({
  challenge = [],
  risk,
  solutions = [],
  accent,
  accentText,
}: {
  challenge?: string[];
  risk?: string;
  solutions?: Solution[];
  accent: string;
  accentText: string;
}) {
  const [active, setActive] = useState(0);
  const [openM, setOpenM] = useState(0); // phones: -1 = all closed
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = solutions.length;
  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(active + 1, true); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(active - 1, true); }
    if (e.key === "Home") { e.preventDefault(); go(0, true); }
    if (e.key === "End") { e.preventDefault(); go(n - 1, true); }
  };

  const answer = (s: Solution, i: number) => (
    <div key={i} className="motion-safe:animate-[svc-fade-in_300ms_ease-out_both]">
      <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: accentText }}>
        What we did
      </p>
      <p className="mt-2 font-urbanist text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[21px]">
        {s.decision}
      </p>
      <div className="mt-6 flex items-start gap-3 border-t border-hairline-light pt-5">
        <span
          aria-hidden
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
        />
        <p className="font-urbanist text-[14px] leading-relaxed text-ink-dim">
          <span className="font-semibold text-ink">Why it worked. </span>
          {s.whyItWorked}
        </p>
      </div>
    </div>
  );

  return (
    <div>
      {challenge.length > 0 && (
        <>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {challenge.map((c, i) => (
              <li key={c} className="flex items-start gap-3 border-t border-hairline-light pt-3">
                <span className="mt-0.5 w-5 shrink-0 font-urbanist text-[11px] font-semibold tabular-nums text-ink-faint">{pad(i + 1)}</span>
                <span className="font-urbanist text-[14.5px] leading-relaxed text-ink-dim">{c}</span>
              </li>
            ))}
          </ul>
          {risk && (
            <p
              className="mt-6 rounded-2xl px-5 py-4 font-urbanist text-[14px] leading-relaxed text-ink-dim"
              style={{ backgroundColor: `${accent}12` }}
            >
              <span className="font-semibold text-ink">What was at risk: </span>
              {risk}
            </p>
          )}
        </>
      )}

      {n > 0 && (
        <div className={challenge.length ? "mt-12" : ""}>
          <h3 className="flex items-center gap-2 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
            How we solved it
            <ArrowDown size={12} strokeWidth={2} aria-hidden />
          </h3>

          {/* wide screens: problems as tabs beside the open answer */}
          <div className="mt-5 hidden overflow-hidden rounded-[24px] border border-hairline-light bg-light-raised lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div role="tablist" aria-orientation="vertical" aria-label="Problems we solved" className="border-r border-hairline-light p-2" onKeyDown={onKey}>
              {solutions.map((s, i) => {
                const on = i === active;
                return (
                  <button
                    key={s.problem}
                    ref={(el) => { tabs.current[i] = el; }}
                    type="button"
                    role="tab"
                    id={`${id}-tab-${i}`}
                    aria-selected={on}
                    aria-controls={`${id}-panel-${i}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                    className={`group relative flex w-full items-start gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors duration-200 ${
                      on ? "bg-canvas" : "hover:bg-fg/[0.03]"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`absolute inset-y-3 left-0 w-[3px] rounded-full transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`}
                      style={{ backgroundColor: accent }}
                    />
                    <span
                      className="mt-0.5 font-urbanist text-[11px] font-semibold tabular-nums transition-colors"
                      style={on ? { color: accentText } : undefined}
                    >
                      <span className={on ? "" : "text-ink-faint"}>{pad(i + 1)}</span>
                    </span>
                    <span className={`font-urbanist text-[14px] leading-snug transition-colors ${on ? "font-semibold text-ink" : "text-ink-dim group-hover:text-ink"}`}>
                      {s.problem}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative flex flex-col p-8">
              <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(80% 70% at 100% 0%, ${accent}14, transparent 70%)` }} />
              {solutions.map((s, i) => (
                <div
                  key={s.problem}
                  role="tabpanel"
                  id={`${id}-panel-${i}`}
                  aria-labelledby={`${id}-tab-${i}`}
                  hidden={i !== active}
                  className="relative flex-1"
                >
                  <p className="font-urbanist text-[12.5px] leading-snug text-ink-faint">
                    <span className="tabular-nums">{pad(i + 1)} / {pad(n)}</span>
                    <span className="mx-2">·</span>
                    {s.problem}
                  </p>
                  <div className="mt-6">{answer(s, i)}</div>
                </div>
              ))}
              <div className="relative mt-8 flex items-center gap-2">
                <button type="button" onClick={() => go(active - 1)} aria-label="Previous problem" className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-light bg-card text-ink-dim transition-colors hover:border-fg/[0.2] hover:text-ink">
                  <ArrowLeft size={15} strokeWidth={1.75} />
                </button>
                <button type="button" onClick={() => go(active + 1)} aria-label="Next problem" className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-light bg-card text-ink-dim transition-colors hover:border-fg/[0.2] hover:text-ink">
                  <ArrowRight size={15} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* phones and tablets: one open at a time */}
          <div className="mt-5 divide-y divide-hairline-light overflow-hidden rounded-[20px] border border-hairline-light bg-light-raised lg:hidden">
            {solutions.map((s, i) => {
              const on = i === openM;
              return (
                <div key={s.problem}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setOpenM(on ? -1 : i)}
                    className="flex w-full items-start gap-3 px-5 py-4 text-left"
                  >
                    <span className="mt-0.5 font-urbanist text-[11px] font-semibold tabular-nums" style={{ color: on ? accentText : undefined }}>
                      <span className={on ? "" : "text-ink-faint"}>{pad(i + 1)}</span>
                    </span>
                    <span className={`flex-1 font-urbanist text-[14.5px] leading-snug ${on ? "font-semibold text-ink" : "text-ink-dim"}`}>{s.problem}</span>
                    <span aria-hidden className={`mt-1 text-ink-faint transition-transform duration-200 ${on ? "rotate-45" : ""}`}>+</span>
                  </button>
                  <div hidden={!on} className="px-5 pb-5 pl-[52px]">
                    {answer(s, i)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
