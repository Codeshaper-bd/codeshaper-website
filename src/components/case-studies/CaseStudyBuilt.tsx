"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { GalleryImage } from "@/lib/caseStudies";

/**
 * S4, what we built: the real screens in a browser frame on the project's
 * wash (pick a screen below it), then everything that was delivered as a
 * checklist. Stock placeholder pictures are never shown.
 */
export default function CaseStudyBuilt({
  screens,
  deliverables = [],
  wash,
  domain,
  accent,
  accentText,
}: {
  screens: GalleryImage[];
  deliverables?: string[];
  wash: string;
  domain?: string;
  accent: string;
  accentText: string;
}) {
  const [active, setActive] = useState(0);
  const shown = screens[active];

  return (
    <div>
      {screens.length > 0 && (
        <figure>
          <div className="relative overflow-hidden rounded-[24px] border border-hairline-light bg-light-raised p-[4%] pb-0">
            <div aria-hidden className="absolute inset-0 dark:opacity-30" style={{ background: wash }} />
            <div className="relative overflow-hidden rounded-t-[14px] border border-b-0 border-fg/[0.08] bg-canvas shadow-[0_24px_60px_-28px_rgba(16,15,26,0.35)]">
              {/* browser bar */}
              <div className="flex items-center gap-3 border-b border-hairline-light px-4 py-2.5">
                <span aria-hidden className="flex gap-1.5">
                  <i className="h-2.5 w-2.5 rounded-full bg-fg/[0.12]" />
                  <i className="h-2.5 w-2.5 rounded-full bg-fg/[0.12]" />
                  <i className="h-2.5 w-2.5 rounded-full bg-fg/[0.12]" />
                </span>
                {domain && (
                  <span className="mx-auto truncate rounded-full bg-fg/[0.05] px-4 py-1 font-urbanist text-[11.5px] text-ink-faint">
                    {domain}
                  </span>
                )}
                <span aria-hidden className="w-[42px]" />
              </div>
              <div className="relative aspect-[16/10]">
                {screens.map((s, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={s.src}
                    src={s.src}
                    alt={s.caption}
                    loading="lazy"
                    aria-hidden={i !== active}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 motion-reduce:transition-none ${
                      i === active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* screen picker + caption */}
          <figcaption className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-urbanist text-[13.5px] leading-snug text-ink-dim sm:max-w-[60%]" aria-live="polite">
              {shown.caption}
            </p>
            {screens.length > 1 && (
              <div className="flex shrink-0 gap-2" role="group" aria-label="Choose a screen">
                {screens.map((s, i) => {
                  const on = i === active;
                  return (
                    <button
                      key={s.src}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-pressed={on}
                      aria-label={`Screen ${i + 1}: ${s.caption}`}
                      className={`relative h-12 w-[76px] overflow-hidden rounded-lg border transition-[border-color,opacity] duration-200 ${
                        on ? "opacity-100" : "border-hairline-light opacity-60 hover:opacity-100"
                      }`}
                      style={on ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` } : undefined}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                    </button>
                  );
                })}
              </div>
            )}
          </figcaption>
        </figure>
      )}

      {deliverables.length > 0 && (
        <div className={screens.length ? "mt-10" : ""}>
          <h3 className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
            Delivered
            <span className="ml-2 tabular-nums" style={{ color: accentText }}>{deliverables.length}</span>
          </h3>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {deliverables.map((d) => (
              <li key={d} className="flex items-start gap-3 border-t border-hairline-light py-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${accent}1f`, color: accentText }}
                >
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <span className="font-urbanist text-[14px] leading-relaxed text-ink">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
