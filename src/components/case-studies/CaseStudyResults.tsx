"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import type { ProofStat } from "@/lib/caseStudyProof";

/** "$10M" → "$", 10, "M"; ranges ("8–10 weeks") and words are not counted. */
function parse(v: string) {
  if (/\d\s*[–-]\s*\d/.test(v)) return null;
  const m = v.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  return m ? { pre: m[1], n: parseFloat(m[2]), post: m[3], dp: (m[2].split(".")[1] ?? "").length } : null;
}

function Figure({ stat, run, accentText, first }: { stat: ProofStat; run: boolean; accentText: string; first: boolean }) {
  const p = parse(stat.value);
  const [shown, setShown] = useState(p ? 0 : 1);
  useEffect(() => {
    if (!run || !p) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(1); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setShown(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);
  const text = p ? `${p.pre}${(p.n * shown).toFixed(p.dp)}${p.post}` : stat.value;
  return (
    <div className="border-t border-hairline-light pt-5">
      <p
        className="font-urbanist text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[48px]"
        style={first ? { color: accentText } : undefined}
        aria-label={stat.value}
      >
        <span aria-hidden className={first ? "" : "text-ink"}>{text}</span>
      </p>
      <p className="mt-3 font-urbanist text-[14px] font-semibold text-ink">{stat.label}</p>
      {stat.note && <p className="mt-0.5 font-urbanist text-[12.5px] text-ink-faint">{stat.note}</p>}
      {stat.source && (
        <a href={stat.source.href} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 font-urbanist text-[12.5px] font-semibold text-ink-dim underline-offset-4 transition-colors hover:text-ink hover:underline">
          Source: {stat.source.label} <ArrowUpRight size={12} aria-hidden />
        </a>
      )}
    </div>
  );
}

function List({ title, items, accent, accentText }: { title: string; items: string[]; accent: string; accentText: string }) {
  return (
    <div>
      <h3 className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">{title}</h3>
      <ul className="mt-3">
        {items.map((r) => (
          <li key={r} className="flex items-start gap-3 border-t border-hairline-light py-3">
            <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${accent}1f`, color: accentText }}>
              <Check size={12} strokeWidth={2.5} />
            </span>
            <span className="font-urbanist text-[14px] leading-relaxed text-ink">{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * S8, results: the measurable figures large (counting up once when they come
 * into view), then what changed in delivery and what people noticed, then
 * what comes next. Every part shows only when it is real.
 */
export default function CaseStudyResults({
  figures,
  operational = [],
  qualitative = [],
  next = [],
  accent,
  accentText,
}: {
  figures: ProofStat[];
  operational?: string[];
  qualitative?: string[];
  next?: string[];
  accent: string;
  accentText: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div>
      {figures.length > 0 && (
        <div ref={ref} className={`grid gap-x-8 gap-y-8 ${figures.length > 1 ? "sm:grid-cols-2" : ""} ${figures.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {figures.map((f, i) => (
            <Figure key={f.label} stat={f} run={run} accentText={accentText} first={i === 0} />
          ))}
        </div>
      )}

      {(operational.length > 0 || qualitative.length > 0) && (
        <div className={`grid gap-x-8 gap-y-10 sm:grid-cols-2 ${figures.length ? "mt-12" : ""}`}>
          {operational.length > 0 && <List title="What changed in delivery" items={operational} accent={accent} accentText={accentText} />}
          {qualitative.length > 0 && <List title="What people noticed" items={qualitative} accent={accent} accentText={accentText} />}
        </div>
      )}

      {next.length > 0 && (
        <div className="mt-12 rounded-[24px] border border-hairline-light bg-light-raised p-6 sm:p-7">
          <h3 className="flex items-center gap-2 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
            What&apos;s next
            <ArrowUpRight size={13} strokeWidth={2} style={{ color: accentText }} aria-hidden />
          </h3>
          <ol className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {next.map((n, i) => (
              <li key={n} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 shrink-0 font-urbanist text-[11px] font-semibold tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-urbanist text-[14px] leading-relaxed text-ink-dim">{n}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
