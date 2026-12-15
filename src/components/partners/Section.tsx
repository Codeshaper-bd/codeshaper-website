import type { ReactNode } from "react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";

/**
 * One /partner-program section: "default" sits on the page background, "white" is the
 * floating white card (owner rhythm: they alternate). Header = eyebrow + title only.
 */
/** Soft washes in the brand pastels (owner, 14 Dec 2026: "soft gradients"); quieter at night. */
const WASHES = {
  lavender: "radial-gradient(55% 60% at 100% 0%, rgba(207,200,255,0.4), transparent 70%), radial-gradient(45% 55% at 0% 100%, rgba(195,225,255,0.35), transparent 70%)",
  peach: "radial-gradient(55% 60% at 0% 0%, rgba(255,207,178,0.35), transparent 70%), radial-gradient(50% 60% at 100% 100%, rgba(207,200,255,0.35), transparent 70%)",
  sky: "radial-gradient(55% 60% at 0% 100%, rgba(195,225,255,0.45), transparent 70%), radial-gradient(45% 55% at 100% 0%, rgba(255,207,178,0.28), transparent 70%)",
} as const;

export default function Section({ id, tone, eyebrow, title, children, anchor, wash }: { id: string; tone: "default" | "white"; eyebrow: string; title: string; children: ReactNode; anchor?: string; wash?: keyof typeof WASHES }) {
  const inner = (
    <section id={anchor} aria-labelledby={id} className={`theme-light relative isolate scroll-mt-24 py-16 lg:py-24 ${tone === "white" ? "overflow-hidden rounded-section bg-canvas" : "bg-light-surface"}`}>
      {wash && <div aria-hidden className="absolute inset-0 -z-10 night:opacity-35" style={{ background: WASHES[wash] }} />}
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <SectionEyebrow>{eyebrow}</SectionEyebrow>
          <SectionTitle id={id} className="max-w-2xl">
            {title}
          </SectionTitle>
        </Reveal>
        <div className="mt-10 lg:mt-14">{children}</div>
      </div>
    </section>
  );
  return tone === "white" ? <div className="bg-light-surface px-3 sm:px-4">{inner}</div> : inner;
}
