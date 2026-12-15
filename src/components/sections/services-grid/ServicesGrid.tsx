"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import ExpandIcon from "@/components/system/ExpandIcon";
import ServiceDialogBody from "../services-bento/ServiceDialogBody";
import { PlayContext } from "./scene";
import { cardDetail, type CardKey } from "./details";
import { servicePath } from "@/data/services";
import PlayOnView from "./PlayOnView";
import { gridBody, gridDisplay } from "./fonts";
import { AgentsVisual, CommerceVisual, OpsVisual, ProductVisual, SecureVisual, SoftwareVisual } from "./visuals";
import s from "./services-grid.module.css";

/**
 * Services bento (homepage "Our services" and /services), after the owner's reference (13 Dec 2026): five product
 * cards and a full-width "run it" strip. White cards in the light theme, the
 * reference's deep cards in the dark theme.
 */

type Card = {
  key: CardKey;
  title: string;
  line: string;
  accent: string;
  badge?: string;
  glow: string;
  tinted?: boolean;
  span?: string;
  visual: ComponentType;
  cta?: ReactNode;
};

const CARDS: Card[] = [
  {
    key: "agents",
    title: "AI Agents & Automation",
    line: "Agents, RAG and MCP integrations · See services",
    glow: "100% 100%",
    accent: "#7c6cff",
    badge: "New",
    span: "md:col-span-2",
    visual: AgentsVisual,
  },
  {
    key: "secure",
    title: "Secure & Rescue",
    line: "Built it with AI? Ship it safely · See 6 services",
    glow: "60% 108%",
    tinted: true,
    accent: "#14b8a6",
    badge: "New",
    visual: SecureVisual,
    cta: (
      <Link
        href="/contact"
        data-booking
        className="relative z-20 inline-flex w-fit items-center gap-2 rounded-full bg-teal-300 px-5 py-2.5 text-[13px] max-sm:py-2 max-sm:px-4 max-sm:text-[13px] font-semibold text-[#06231f] transition-transform duration-300 hover:scale-[1.03]"
      >
        Get a 5-day audit <ArrowRight size={14} strokeWidth={2} aria-hidden />
      </Link>
    ),
  },
  {
    key: "software",
    title: "Custom & Enterprise Software",
    line: "ERP, CRM, portals and internal tools",
    glow: "50% 55%",
    accent: "#4f8ff0",
    visual: SoftwareVisual,
  },
  {
    key: "product",
    title: "Product, SaaS & Mobile",
    line: "Web, iOS, Android and desktop · Design included",
    glow: "10% 105%",
    accent: "#ec6fae",
    visual: ProductVisual,
  },
  {
    key: "commerce",
    title: "Agentic Ecommerce",
    line: "AI shopping agents for Shopify stores",
    glow: "50% 110%",
    accent: "#f08a3e",
    visual: CommerceVisual,
  },
];

const RUN_CHIPS = [
  { label: "AI Ops & Evals", href: servicePath("llmops") },
  { label: "Support & Maintenance", href: servicePath("website-maintenance") },
  { label: "Managed Cloud", href: servicePath("cloud-devops") },
  { label: "Fractional CTO", href: "/contact" },
];

const RUN_ACCENT = "#f5a524";

const SHELL = `group/card cursor-pointer ${s.card} relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgba(11,15,25,0.04),0_24px_48px_-36px_rgba(11,15,25,0.3)] transition-[border-color] duration-300 dark:shadow-none`;

const accentVar = (accent: string) => ({ "--accent": accent }) as CSSProperties;

/** the only way into a card's pop-up */
function Expand({ label, onOpen, className = "relative -mr-3 -mt-0.5" }: { label: string; onOpen: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${label}: see details`}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      className={`${className} z-20 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-card text-ink-dim transition-colors group-hover/card:border-[var(--accent)] group-hover/card:text-ink`}
    >
      <ExpandIcon />
    </button>
  );
}

function Title({ accent, badge, tinted, children }: { accent: string; badge?: string; tinted?: boolean; children: ReactNode }) {
  return (
    <h3 className="flex min-w-0 items-start gap-2.5 text-[17px] font-bold leading-tight tracking-[-0.01em] text-ink sm:gap-3 sm:text-[22px]">
      <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 rounded-full sm:mt-2" style={{ background: accent }} />
      <span className="min-w-0 truncate sm:overflow-visible sm:whitespace-normal">
        {children}
        {badge && <span className={`ml-2.5 inline-block align-middle rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tinted ? "bg-teal-300 text-[#06231f]" : "bg-fg text-on-fg"}`}>{badge}</span>}
      </span>
    </h3>
  );
}

type Words = { eyebrow: string; title: string; button: string; helpText: string; helpButton: string };

type Props = {
  exploreHref: string;
  headingId?: string;
  /** CMS words; without them the reference's own are shown */
  copy?: Words;
  /** the homepage's framed section: a white card in light, seamless navy in dark */
  framed?: boolean;
};

export default function ServicesGrid({ exploreHref, headingId = "pillars-heading", copy, framed }: Props) {
  const [open, setOpen] = useState<CardKey | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      document.body.style.overflow = "hidden";
    } else if (d.open) {
      d.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // the whole card is a real link to its service page, so it works even before
  // the lazy section has woken; only the expand icon opens the pop-up
  const pageFor = (key: CardKey) => servicePath(cardDetail(key).group.slug);

  const active = open ? cardDetail(open) : null;
  const activeCard = CARDS.find((c) => c.key === open);
  const ActiveVisual = open === "run" ? OpsVisual : activeCard?.visual;
  const activeAccent = activeCard?.accent ?? RUN_ACCENT;
  // the card's own demo, playing inside the pop-up; one component per opening
  const DialogVisual = useMemo(
    () =>
      function CardDemo() {
        if (!ActiveVisual) return null;
        return (
          <PlayContext.Provider value={true}>
            <div className="h-full" style={accentVar(activeAccent)}>
              <ActiveVisual />
            </div>
          </PlayContext.Provider>
        );
      },
    [ActiveVisual, activeAccent],
  );

  const section = (
    <section
      className={`${framed ? "overflow-hidden rounded-section bg-canvas py-8 sm:py-16 dark:rounded-none dark:bg-light-surface" : "bg-light-surface py-16"} lg:pb-24 lg:pt-[92px]`}
      aria-labelledby={headingId}
    >
    <div className="mx-auto max-w-[1248px] px-4 sm:px-6">
      <Reveal>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-current" /> {copy?.eyebrow ?? "Our services"}
            </p>
            <h2 id={headingId} className="max-w-[760px] text-balance mt-3 text-[28px] font-bold leading-[1.12] tracking-[-0.01em] text-ink sm:text-[44px] sm:leading-[51px]">
              {copy?.title ?? (
                <>
                  One team to build, secure <br className="hidden lg:block" />
                  and run your AI product.
                </>
              )}
            </h2>
          </div>
          <a
            href={exploreHref}
            className="hidden h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-fg px-5 sm:inline-flex text-[14px] font-semibold text-on-fg transition-[background-color,transform] duration-300 hover:scale-[1.02] hover:bg-fg-hover"
          >
            {copy?.button ?? "Explore all services"} →
          </a>
        </div>
      </Reveal>

      <ul className="mt-6 grid grid-cols-1 gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:mt-10 xl:grid-cols-3">
        {CARDS.map((card, i) => {
          const Visual = card.visual;
          return (
            <li key={card.title} className={card.span}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <div className="h-full" style={{ ...accentVar(card.accent), "--glow": card.glow } as CSSProperties}>
                  <PlayOnView className={`${SHELL} ${card.tinted ? s.tinted : ""} ${card.span ? "sm:h-[480px]" : i === 1 ? "sm:h-[480px] md:h-[500px] xl:h-[480px]" : "sm:h-[470px] md:h-[480px] xl:h-[470px]"}`}>
                    <Link href={pageFor(card.key)} aria-hidden tabIndex={-1} className="absolute inset-0 z-10" />
                    <div className="relative p-4 pb-0 pr-12 sm:p-7 sm:pb-0 sm:pr-7">
                      <div className="flex items-start justify-between gap-2">
                        <Title accent={card.accent} badge={card.badge} tinted={card.tinted}>
                          {card.title}
                        </Title>
                        <Expand label={card.title} onOpen={() => setOpen(card.key)} className="absolute right-3 top-3 sm:relative sm:right-auto sm:top-auto sm:-mr-3 sm:-mt-0.5" />
                      </div>
                      <Link href={pageFor(card.key)} className="relative z-20 mt-2 inline-block text-[13px] font-semibold leading-snug text-ink-dim underline-offset-4 transition-colors hover:text-ink group-hover/card:text-ink group-hover/card:underline">
                        {card.line} →
                      </Link>
                    </div>
                    {/* each mockup places itself in the space under the heading */}
                    <div aria-hidden className={`pointer-events-none relative min-h-0 flex-1 select-none ${card.cta ? "px-4 pt-3 sm:px-7" : ""}`}>
                      <Visual />
                    </div>
                    {card.cta && <div className="relative z-20 w-fit px-4 pb-4 pt-5 sm:px-7 sm:pb-7 sm:pt-6">{card.cta}</div>}
                  </PlayOnView>
                </div>
              </Reveal>
            </li>
          );
        })}

        <li className="md:col-span-2 xl:col-span-3">
          <Reveal>
            <div style={{ ...accentVar(RUN_ACCENT), "--glow": "100% 40%", "--glow-mix": "16%", "--glow-size": "55% 100%" } as CSSProperties}>
              <PlayOnView className={SHELL}>
                <Link href={pageFor("run")} aria-hidden tabIndex={-1} className="absolute inset-0 z-10" />
                <div className="absolute right-3 top-3 z-20 sm:right-7 sm:top-[18px]">
                  <Expand label="Run & Govern" onOpen={() => setOpen("run")} />
                </div>
                <div className="relative grid gap-6 p-4 sm:gap-8 sm:p-8 xl:min-h-[250px] xl:grid-cols-[minmax(0,1fr)_674px] xl:items-center xl:gap-5">
                  <div>
                    <Title accent={RUN_ACCENT}>Run &amp; Govern</Title>
                    <p className={`${s.display} mt-3 text-[24px] font-bold leading-[1.2] tracking-tight text-ink sm:max-w-[400px] sm:text-[26px]`}>
                      Launch is day one. We stay to run, monitor and improve it.
                    </p>
                    <div className="relative z-20 mt-4 flex w-fit flex-wrap items-center gap-2">
                      {RUN_CHIPS.map((c) => (
                        <Link key={c.label} href={c.href} className="rounded-full border border-fg/15 px-3 py-1 text-[12px] font-semibold text-ink-dim transition-colors hover:border-[var(--accent)] hover:text-ink">
                          {c.label}
                        </Link>
                      ))}
                      <Link href={pageFor("run")} className="px-2 text-[13px] font-semibold text-amber-700 underline-offset-4 hover:underline group-hover/card:underline dark:text-amber-300">
                        See 6 services →
                      </Link>
                    </div>
                  </div>
                  <div aria-hidden>
                    <OpsVisual />
                  </div>
                </div>
              </PlayOnView>
            </div>
          </Reveal>
        </li>
      </ul>

      <div className="mt-6 flex justify-center sm:hidden">
        <a
          href={exploreHref}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-fg/10 bg-card px-4 text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
        >
          {copy?.button ?? "Explore all services"} →
        </a>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:mt-11 sm:flex-row sm:gap-4">
        <p className="text-[15px] font-semibold text-ink">{copy?.helpText ?? "Not sure which one you need?"}</p>
        <Link href="/contact" data-booking className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-[13px] font-semibold text-on-fg max-sm:py-2 max-sm:px-4 max-sm:text-[13px] transition-colors hover:bg-fg-hover">
          {copy?.helpButton ?? "Book a free call"} <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
        </Link>
      </div>
    </div>
    </section>
  );

  return (
    <div className={`${s.root} theme-light ${gridBody.variable} ${gridDisplay.variable} ${framed ? `${s.framed} bg-light-surface p-3 sm:p-4 dark:p-0` : ""}`}>
      {section}

      <dialog ref={dialogRef} onClose={close} aria-labelledby={active ? "svc-dialog-title" : undefined} className="svc-dialog fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0">
        {active && (
          // the dialog fills the screen; a click beside the panel closes it
          <div data-lenis-prevent onClick={(e) => e.target === e.currentTarget && close()} className="theme-light h-full overflow-y-auto overscroll-contain px-3 py-3 sm:px-6 sm:py-10 lg:py-14">
            <div className="svc-dialog-panel">
              <ServiceDialogBody
                {...active}
                dot={activeAccent}
                visualClass={open === "run" ? "h-auto p-3 pb-4" : "h-[300px] sm:h-[380px]"}
                wash={<div className="absolute inset-0" style={{ background: `radial-gradient(90% 80% at 70% 110%, color-mix(in srgb, ${activeAccent} 30%, transparent), transparent)` }} />}
                Visual={DialogVisual}
                onClose={close}
              />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
