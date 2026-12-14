"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";

/**
 * MVP Sprint, "How do we do it?" (owner, 14 Dec 2026): an accordion of the
 * work on the left, a photo on a soft panel on the right (below lg the photo
 * comes first; one open at a time, hairlines between, no cards). Uses the FAQ's open/close animation
 * (`.faq-panel` in globals.css).
 */
const STEPS = [
  {
    title: "Prototyping & user testing",
    body: "We turn the core idea into a clickable prototype and walk you through it. Then we put it in front of potential users, collect what they say, and refine it before any code is written.",
  },
  {
    title: "UI/UX design",
    body: "We design the screens for your core journeys: clear flows, a simple interface and dev-ready specs, so the build starts without guesswork.",
  },
  {
    title: "MVP design",
    body: "Together we sort every idea into must-have, should-have and later, then shape the smallest version of the product that real users can actually use.",
  },
  {
    title: "Product testing",
    body: "QA runs alongside the build: critical flows are tested every week, and nothing reaches production without passing the release checklist.",
  },
  {
    title: "Product management",
    body: "One delivery lead owns the plan, runs the weekly demos and keeps scope changes transparent, so you always know what is done, what is next and why.",
  },
];

export default function MvpHowWeDoIt() {
  const [open, setOpen] = useState(0);
  return (
    <section className="bg-light-surface py-14 lg:py-20" aria-labelledby="how-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
        <Reveal className="lg:order-2">
          <div className="relative pb-10 pr-10 sm:pb-12 sm:pr-14">
            <div aria-hidden className="absolute bottom-0 right-0 h-[88%] w-3/5 rounded-2xl border border-hairline-light bg-canvas" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-hairline-light">
              <Image
                src="/media/services/planning.jpg"
                alt="A team lead sketching a product plan on a whiteboard while colleagues follow along"
                fill
                sizes="(min-width: 1024px) 460px, 100vw"
                className="object-cover object-[58%_center]"
              />
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="mb-5 font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">How We Work</p>
            <SectionTitle as="h2" id="how-heading" className="max-w-xl">
              How do we do it?
            </SectionTitle>
          </Reveal>
          <Reveal delay={100}>
            <ul className="mt-8 border-t border-hairline-light">
              {STEPS.map((s, i) => {
                const isOpen = open === i;
                return (
                  <li key={s.title} className="border-b border-hairline-light">
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? -1 : i)}
                        aria-expanded={isOpen}
                        aria-controls={`how-panel-${i}`}
                        className="flex w-full items-center justify-between gap-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aurora-violet"
                      >
                        <span className={`font-urbanist text-[17px] font-bold transition-colors duration-300 ${isOpen ? "text-brand" : "text-ink"}`}>{s.title}</span>
                        {isOpen ? (
                          <Minus size={18} strokeWidth={1.5} className="shrink-0 text-brand" aria-hidden />
                        ) : (
                          <Plus size={18} strokeWidth={1.5} className="shrink-0 text-ink-dim" aria-hidden />
                        )}
                      </button>
                    </h3>
                    <div id={`how-panel-${i}`} className="faq-panel" data-open={isOpen}>
                      <div>
                        <p className="max-w-lg pb-6 font-urbanist text-[14px] leading-relaxed text-ink-dim">{s.body}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
