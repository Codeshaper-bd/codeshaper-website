"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";
import Image from "next/image";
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
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import ServiceDialogBody, { type Tool } from "./ServiceDialogBody";
import { AgentsVisual, SoftwareVisual, IntegrationVisual, DesignVisual, WebVisual } from "./visuals";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";

/**
 * Services as a simple checkerboard (owner reference, 10 Dec 2026): each of the
 * five service groups is a plain text cell (drawing, name, one line), with a photo
 * between them. Photos: Unsplash (free licence), in public/media/services.
 * Drawings: Liniqo free illustrations (liniqo.com/license: commercial use, no
 * credit), lines thickened for small size, in public/media/services/icons.
 *
 *  · Clicking a text cell opens a detail dialog: headline, focus line, every
 *    service in the group as a link, the tools we use and a mockup. Native
 *    <dialog> + showModal, so Esc, focus trapping and focus return are the
 *    browser's.
 *  · Layout: lg 3 columns (3 × 3), sm 2 columns, mobile one column.
 *
 * Names, routes and service lists come from data/services.ts; only the
 * headline and the dialog's visual live here.
 */

type Palette = { wash: string; dot: string };

/** the photo that follows each service cell; the last service has none (5 + 4 fills 3 × 3) */
const PHOTOS = ["developer", "code-review", "planning", "wireframes"].map((n) => `/media/services/${n}.jpg`);

const CARDS: Record<
  ServiceGroupSlug,
  { headline: string; palette: Palette; visual: ComponentType; tools: Tool[] }
> = {
  "ai-agents-automation": {
    headline: "AI agents that finish real work inside the tools you already use",
    palette: {
      wash: "radial-gradient(90% 110% at 100% 100%, #8676ff 0%, #c08aff 22%, #dcc6ff 42%, rgba(238,230,255,0.6) 60%, rgba(255,255,255,0) 78%), radial-gradient(60% 70% at 0% 100%, rgba(255,143,191,0.55) 0%, rgba(255,255,255,0) 70%)",
      dot: "#7c6cff",
    },
    visual: AgentsVisual,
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

/** The coloured corner behind the mockup in the details pop-up. */
function Wash({ palette }: { palette: Palette }) {
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: palette.wash }} />;
}

export default function ServicesBento({ copy }: { copy?: CopyOf<"servicesBento"> }) {
  const c = homeCopy("servicesBento", copy);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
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

          {/* a checkerboard: service, photo, service… */}
          <ul className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-12">
            {ITEMS.map((item, i) => {
              const photo = PHOTOS[i];
              return (
                <Fragment key={item.group.slug}>
                  <li className="group relative flex flex-col justify-center py-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/media/services/icons/${item.group.slug}.svg`} alt="" width={96} height={96} loading="lazy" className="-ml-2 h-24 w-24" />
                    <h3 className="mt-3 font-urbanist text-[20px] font-bold leading-tight tracking-tight text-ink">{item.group.name}</h3>
                    <SectionDescription className="mt-2.5 max-w-[40ch] text-pretty">{item.headline}.</SectionDescription>
                    {/* the whole cell is this button's hit area (after:inset-0) */}
                    <button
                      type="button"
                      onClick={() => setOpenIdx(i)}
                      aria-haspopup="dialog"
                      aria-label={`${item.group.name}: see details`}
                      className="mt-4 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded font-urbanist text-[13px] font-semibold text-ink outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-aurora-violet/50"
                    >
                      {/* underlines when anywhere on the cell is hovered, since all of it is clickable */}
                      <span className="underline-offset-4 group-hover:underline">See details</span>
                      <ArrowRight size={14} strokeWidth={2} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </li>
                  {photo && (
                    <li aria-hidden className="relative aspect-[5/3] overflow-hidden rounded-[10px] bg-[#f2f2f0] sm:aspect-auto sm:min-h-[230px]">
                      <Image src={photo} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ul>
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
