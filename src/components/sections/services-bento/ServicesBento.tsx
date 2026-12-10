"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  SiFigma,
  SiFramer,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiTypescript,
  SiWordpress,
  SiWebflow,
  SiShopify,
  SiDocker,
  SiKubernetes,
  SiPostgresql,
  SiPython,
  SiLangchain,
  SiHuggingface,
} from "react-icons/si";
import { SERVICE_GROUPS, servicesInGroup, type ServiceGroupSlug } from "@/data/services";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import ExpandIcon from "@/components/system/ExpandIcon";
import ServiceDialogBody, { type Tool } from "./ServiceDialogBody";
import { AgentsVisual, SoftwareVisual, IntegrationVisual, DesignVisual, WebVisual } from "./visuals";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";

/**
 * Services as a bento of product cards (Stripe "Payments" pattern).
 *
 *  · Each of the five service groups is a card: its name as the title and a
 *    small, realistic mockup of what we ship in that group, on a soft
 *    corner wash taken from the hero palettes.
 *  · Clicking a card (or its + button) opens a detail dialog: headline,
 *    focus line, every service in the group as a link, the tools we use,
 *    and the same mockup at full size. Native <dialog> + showModal, so Esc,
 *    focus trapping and focus return are the browser's.
 *  · Layout: lg 3 columns (agents spans 2 → 2 + 1, then 1 + 1 + 1);
 *    md 2 columns (agents full width, then pairs); mobile one column.
 *
 * Names, routes and service lists come from data/services.ts; only the
 * headline (shown in the dialog) and the visual live here.
 */

type Palette = { wash: string; dot: string };

const CARDS: Record<
  ServiceGroupSlug,
  { headline: string; palette: Palette; visual: ComponentType; span?: string; tools: Tool[] }
> = {
  "ai-agents-automation": {
    headline: "AI agents that finish real work inside the tools you already use",
    palette: {
      wash: "radial-gradient(90% 110% at 100% 100%, #8676ff 0%, #c08aff 22%, #dcc6ff 42%, rgba(238,230,255,0.6) 60%, rgba(255,255,255,0) 78%), radial-gradient(60% 70% at 0% 100%, rgba(255,143,191,0.55) 0%, rgba(255,255,255,0) 70%)",
      dot: "#7c6cff",
    },
    visual: AgentsVisual,
    span: "md:col-span-2",
    tools: [{ icon: SiPython, name: "Python", bg: "#3776AB" }, { icon: SiLangchain, name: "LangChain", bg: "#1C3C3C" }, { icon: SiHuggingface, name: "Hugging Face", bg: "#FFD21E", fg: "#1d2130" }],
  },
  "ai-software-development": {
    headline: "SaaS products and MVPs, built to scale",
    palette: {
      wash: "radial-gradient(110% 80% at 50% 105%, #4f6bff 0%, #8676ff 18%, #c08aff 36%, #eee6ff 58%, rgba(255,255,255,0) 80%)",
      dot: "#4f6bff",
    },
    visual: SoftwareVisual,
    tools: [{ icon: SiReact, name: "React", bg: "#61DAFB", fg: "#1d2130" }, { icon: SiNextdotjs, name: "Next.js", bg: "#000000" }, { icon: SiNodedotjs, name: "Node.js", bg: "#5FA04E" }, { icon: SiTypescript, name: "TypeScript", bg: "#3178C6" }],
  },
  "ai-integration-infrastructure": {
    headline: "Connect AI to your systems and data, securely",
    palette: {
      wash: "radial-gradient(100% 80% at 100% 100%, #4f9be0 0%, #8cc1f2 26%, #bfddfb 46%, rgba(227,239,253,0.6) 64%, rgba(255,255,255,0) 82%)",
      dot: "#1b78cc",
    },
    visual: IntegrationVisual,
    tools: [{ icon: SiDocker, name: "Docker", bg: "#2496ED" }, { icon: SiKubernetes, name: "Kubernetes", bg: "#326CE5" }, { icon: SiPostgresql, name: "PostgreSQL", bg: "#4169E1" }],
  },
  "ui-ux-product-design": {
    headline: "Product design people understand at first use",
    palette: {
      wash: "radial-gradient(90% 90% at 30% 100%, #ff8fbf 0%, #f09cc6 20%, #d6a9ff 40%, #e9d5ff 58%, rgba(246,238,253,0.6) 72%, rgba(255,255,255,0) 86%)",
      dot: "#e96aa8",
    },
    visual: DesignVisual,
    tools: [{ icon: SiFigma, name: "Figma", bg: "#F24E1E" }, { icon: SiFramer, name: "Framer", bg: "#0055FF" }],
  },
  "websites-commerce": {
    headline: "Websites and stores that rank, get cited and convert",
    palette: {
      wash: "radial-gradient(100% 85% at 0% 100%, #ffa26c 0%, #ffa98a 18%, #ffc970 34%, #ffe3ba 52%, rgba(255,244,232,0.6) 68%, rgba(255,255,255,0) 84%)",
      dot: "#f08a3e",
    },
    visual: WebVisual,
    tools: [{ icon: SiWordpress, name: "WordPress", bg: "#21759B" }, { icon: SiWebflow, name: "Webflow", bg: "#146EF5" }, { icon: SiShopify, name: "Shopify", bg: "#7AB55C" }],
  },
};

// a group without its own artwork is on the services page, not here
const ITEMS = SERVICE_GROUPS.filter((g) => CARDS[g.slug]).map((g) => ({
  group: g,
  ...CARDS[g.slug],
  services: servicesInGroup(g.slug),
}));

/**
 * The card's corner wash. Plain gradient only: the old feTurbulence grain on
 * mix-blend-overlay made the browser re-blend the whole card on every frame
 * of the looping mockups (the main source of scroll lag in this section).
 */
function Wash({ palette }: { palette: Palette }) {
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: palette.wash }} />;
}

export default function ServicesBento({ copy }: { copy?: CopyOf<"servicesBento"> }) {
  const c = homeCopy("servicesBento", copy);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // The mockups loop forever in CSS; pause every one of them while the
  // section is off screen so they cost nothing when nobody is looking.
  const sectionRef = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openIdx !== null) {
      if (!d.open) d.showModal();
      // the scroll container is focusable too; start on Close, like a native sheet
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      document.body.style.overflow = "hidden";
    } else if (d.open) {
      d.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [openIdx]);

  const close = useCallback(() => setOpenIdx(null), []);
  // the dialog fills the viewport; a click on its empty area (not the panel) closes it
  const onBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) close();
  };

  const active = openIdx !== null ? ITEMS[openIdx] : null;

  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <section
        ref={sectionRef}
        data-anim={playing ? "on" : "off"}
        className="svc-bento theme-light relative overflow-hidden rounded-[32px] bg-canvas py-16 lg:py-24"
        aria-labelledby="services-heading"
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
                <SectionTitle id="services-heading" className="max-w-xl">
                  {c.title}
                </SectionTitle>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Link
                  href="/services"
                  className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-aurora-violet px-5 py-2.5 font-urbanist text-[13px] font-semibold text-white transition-[background-color,transform] duration-300 hover:scale-[1.02] hover:bg-aurora-violet-dark"
                >
                  {c.button}
                  <ArrowRight size={14} strokeWidth={1.75} />
                </Link>
              </div>
          </div>

          <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-4">
            {ITEMS.map((item, i) => {
              const Visual = item.visual;
              return (
                <li key={item.group.slug} className={item.span ?? ""}>
                  {/* a click anywhere opens the details; keyboard users get the button inside */}
                  <article
                    onClick={() => setOpenIdx(i)}
                    className="group relative flex h-[460px] cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#0b0f19]/[0.07] bg-white shadow-[0_1px_2px_rgba(11,15,25,0.04)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#0b0f19]/[0.14] hover:shadow-[0_24px_44px_-28px_rgba(11,15,25,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:h-[480px]"
                  >
                    <Wash palette={item.palette} />

                    <div className="relative z-10 p-6 sm:p-7">
                      <div className="flex items-center justify-between gap-4">
                        {/* the service's own name is the card's title (owner, 10 Dec 2026: no second headline) */}
                        <h3 className="flex flex-wrap items-center gap-2 font-urbanist text-[20px] font-semibold leading-tight tracking-[-0.01em] text-ink">
                          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.palette.dot }} />
                          {item.group.name}
                          {item.group.flagship && (
                            <span className="rounded-full bg-[#0b0f19] px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white">
                              New
                            </span>
                          )}
                        </h3>
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`${item.group.name}: see details`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#0b0f19]/[0.08] bg-white text-[#5b4fd6] outline-none after:absolute after:inset-0 after:rounded-[20px] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-aurora-violet/50"
                        >
                          <ExpandIcon />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <span className="flex -space-x-1.5">
                          {item.tools.map((t) => (
                            <span
                              key={t.name}
                              title={t.name}
                              className="grid h-6 w-6 place-items-center rounded-full ring-2 ring-white"
                              style={{ background: t.bg, color: t.fg ?? "#fff" }}
                            >
                              <t.icon aria-hidden size={11} />
                            </span>
                          ))}
                        </span>
                        <span className="inline-flex items-center gap-1 font-urbanist text-[13px] font-semibold text-ink underline-offset-4 group-hover:underline">
                          See {item.services.length} services
                          <ArrowRight size={14} strokeWidth={2} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>

                    <div aria-hidden className="pointer-events-none relative min-h-0 flex-1 select-none">
                      <Visual />
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>

          {/* for the visitor who has read the cards and still cannot choose */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-4 lg:mt-10">
            <p className="font-urbanist text-[15px] font-semibold text-ink">{c.helpText}</p>
            <Link
              href="/contact"
              data-booking
              className="inline-flex items-center gap-2 rounded-full bg-[#0b0f19] px-5 py-2.5 font-urbanist text-[13px] font-semibold text-white transition-colors hover:bg-[#1f2433]"
            >
              {c.helpButton}
              <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        onClose={close}
        aria-labelledby={active ? "svc-dialog-title" : undefined}
        className="svc-dialog fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0"
      >
        {active && (
          <div
            data-lenis-prevent
            onClick={onBackdrop}
            className="theme-light h-full overflow-y-auto overscroll-contain px-3 py-3 sm:px-6 sm:py-10 lg:py-14"
          >
            <div className="svc-dialog-panel">
              <ServiceDialogBody
                group={active.group}
                headline={active.headline}
                services={active.services}
                tools={active.tools}
                dot={active.palette.dot}
                Visual={active.visual}
                wash={<Wash palette={active.palette} />}
                onClose={close}
              />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
