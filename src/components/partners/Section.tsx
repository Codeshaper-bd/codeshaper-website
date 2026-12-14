import type { ReactNode } from "react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";

/**
 * One /partner-program section: "default" sits on the page background, "white" is the
 * floating white card (owner rhythm: they alternate). Header = eyebrow + title only.
 */
export default function Section({ id, tone, eyebrow, title, children, anchor }: { id: string; tone: "default" | "white"; eyebrow: string; title: string; children: ReactNode; anchor?: string }) {
  const inner = (
    <section id={anchor} aria-labelledby={id} className={`theme-light relative scroll-mt-24 py-16 lg:py-24 ${tone === "white" ? "overflow-hidden rounded-[32px] bg-canvas" : "bg-light-surface"}`}>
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
