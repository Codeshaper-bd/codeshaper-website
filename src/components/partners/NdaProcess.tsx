"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Handshake, Lock, Percent, Tag, type LucideIcon } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { LOCKED_TERMS, NDA_STEPS } from "@/lib/partnerContent";
import { usePrefersReducedMotion } from "@/lib/motion";
import Section from "./Section";

const ICONS: Record<string, LucideIcon> = { briefcase: Briefcase, percent: Percent, handshake: Handshake, tag: Tag };

/**
 * "How it works" (S9, owner 14 Dec 2026): the six steps on a line that fills as you scroll
 * (each step lights once the line reaches it; drawn full under reduced motion), beside the
 * terms that are shared only after the mutual NDA.
 */
export default function NdaProcess() {
  const reduced = usePrefersReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  const [fill, setFill] = useState(1);

  useEffect(() => {
    if (reduced) return setFill(1);
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = list.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setFill(Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / r.height)));
    };
    const on = () => raf || (raf = requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const n = NDA_STEPS.length;
  return (
    <Section id="process-heading" anchor="how-it-works" tone="default" wash="sky" eyebrow="How it works" title="A structured, NDA-protected process.">
      <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <ol ref={list} className="relative">
          <span aria-hidden className="absolute bottom-6 left-[19px] top-5 w-px bg-hairline-strong" />
          <span aria-hidden className="absolute left-[19px] top-5 w-px origin-top bg-brand transition-transform duration-150" style={{ bottom: 24, transform: `scaleY(${fill})` }} />
          {NDA_STEPS.map((s, i) => {
            const lit = fill >= i / (n - 1) - 0.02;
            return (
              <li key={s.title} className="relative grid grid-cols-[40px_1fr] gap-4 pb-8 last:pb-0">
                <span className={`relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border font-urbanist text-[13px] font-bold transition-colors duration-300 ${lit ? "border-brand bg-brand text-white shadow-[0_0_0_6px_var(--color-brand-soft)]" : "border-hairline-strong bg-canvas text-ink-dim"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className={`pt-1.5 transition-opacity duration-300 ${lit ? "opacity-100" : "opacity-60"}`}>
                  <h3 className="font-urbanist text-lg font-bold text-ink">{s.title}</h3>
                  <p className="mt-1 max-w-md text-[14px] leading-relaxed text-ink-dim">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <Reveal delay={100} className="lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-[28px] border border-hairline-light bg-canvas/90 shadow-[0_1px_2px_rgba(11,15,25,0.05),0_40px_80px_-44px_rgba(11,15,25,0.4)] backdrop-blur">
            <div className="relative border-b border-hairline-light px-6 py-6 sm:px-7">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(207,200,255,0.45),transparent_70%)] night:opacity-30" />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-canvas">
                <Lock size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="relative mt-4 font-urbanist text-xl font-bold tracking-tight text-ink">Shared after the NDA</h3>
              <p className="relative mt-1 text-[14px] text-ink-dim">What every partnership agrees on, privately.</p>
            </div>
            <ul className="space-y-2.5 p-6 sm:p-7">
              {LOCKED_TERMS.map((t) => {
                const I = ICONS[t.icon] ?? Briefcase;
                return (
                  <li key={t.title} className="flex items-center gap-3.5 rounded-2xl border border-hairline-light bg-light-surface px-4 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-dim">
                      <I size={16} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-urbanist text-[15px] font-bold text-ink">{t.title}</p>
                      <span className="mt-1.5 block h-2 w-28 rounded bg-[repeating-linear-gradient(90deg,var(--color-hairline-strong)_0_26px,transparent_26px_32px)] opacity-70" aria-hidden="true" />
                    </div>
                    <span className="flex items-center gap-1 text-[11.5px] font-semibold text-brand-text">
                      <Lock size={12} strokeWidth={2} aria-hidden="true" /> Locked
                    </span>
                  </li>
                );
              })}
              <li>
                <Link href="#apply" className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-urbanist text-sm font-semibold text-canvas transition-opacity hover:opacity-90">
                  Request NDA &amp; terms
                  <ArrowRight size={15} strokeWidth={1.75} />
                </Link>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
