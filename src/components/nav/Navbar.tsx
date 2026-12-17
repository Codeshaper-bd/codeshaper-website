"use client";

import MarkSvg from "@/components/brand/MarkSvg";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import * as Nav from "@radix-ui/react-navigation-menu";
import { ArrowRight, ChevronDown, Phone } from "lucide-react";
import { HEADER_BUTTON, HEADER_ITEMS, type MenuLink } from "@/lib/navigation";
/*
 * The menus' insides (mega panels, dropdown rows, the mobile sheet) and the
 * icon map they use are loaded when first needed, not with the page: none of
 * it is in the server HTML anyway (closed menus render nothing). preloadMenus
 * starts the download as soon as the pointer reaches the bar, so opening a
 * menu never waits.
 */
const loadMega = () => import("./MegaPanel");
const loadIndustries = () => import("./IndustriesMegaPanel");
const loadDropdown = () => import("./DropdownLinks");
const loadMobile = () => import("./MobileMenu");
const MegaPanel = dynamic(loadMega, { ssr: false });
const IndustriesMegaPanel = dynamic(loadIndustries, { ssr: false });
const DropdownLinks = dynamic(loadDropdown, { ssr: false });
const MobileMenu = dynamic(loadMobile, { ssr: false });
let menusPreloaded = false;
const preloadMenus = () => {
  if (menusPreloaded) return;
  menusPreloaded = true;
  void loadMega();
  void loadIndustries();
  void loadDropdown();
};
import MobileTabBar from "./MobileTabBar";
import Magnetic from "@/components/system/Magnetic";
import ThemeToggle from "@/components/nav/ThemeToggle";

/**
 * Header.
 *
 * Desktop (≥1024px) has two states of ONE navigation (one Radix root, so
 * menus, ids and focus behave identically in both):
 *
 *  · top  — full-width (container-fluid) bar at the top of the document.
 *           No background, border, shadow or blur; it sits on the hero and
 *           scrolls away with it (absolute, not fixed), so it never floats
 *           over content.
 *  · dock — once the page's first section (the hero) has scrolled past,
 *           the navigation rises from the bottom of the viewport as a
 *           compact floating dock. Scrolling back up sinks the dock and the
 *           full bar is waiting at the top again.
 *
 * The switch is a short choreography, not a jump: the outgoing dock sinks
 * (nav-dock-out), the mode flips, the incoming state animates in
 * (nav-dock-in with staggered items, or nav-top-in). Because the top bar
 * is already off-screen when docking happens, it reads as the nav leaving
 * the top and arriving at the bottom.
 *
 * Mega panels (Services, Industries) are `position: fixed` and placed from
 * the live bar position: below the bar at the top, above the dock when
 * docked. Nothing between them and the viewport carries a transform or
 * filter once animations finish, so they always resolve against the
 * viewport. Compact dropdowns open downward at the top, upward in the dock.
 *
 * Mobile (<1024px): a minimal transparent top bar (logo + Book a Call)
 * that scrolls away, plus an iOS-style bottom tab bar and bottom sheet
 * (MobileTabBar, MobileMenu).
 */
const DESKTOP = "(min-width: 1024px)";
const DOCK_MIN_SCROLL = 160; // never dock while the top bar could still be on screen
const DOCK_AT = 0.35; // dock once the hero's bottom passes 35% of the viewport

const triggerCls =
  "group relative z-[1] flex select-none items-center gap-1 rounded-full px-3.5 py-[7px] font-urbanist text-[15px] font-semibold text-ink-dim outline-none transition-colors hover:text-ink focus-visible:bg-card/70 focus-visible:text-ink data-[state=open]:text-ink data-[current]:bg-card/80 data-[current]:text-ink data-[current]:shadow-[inset_0_1px_0_#fff,0_1px_3px_rgba(11,15,25,0.08)]";
const dockTriggerCls =
  "group flex select-none items-center gap-1 rounded-full px-3.5 py-2 font-urbanist text-[15px] font-semibold text-ink-dim outline-none transition-[background-color,box-shadow,color] duration-200 hover:bg-card/75 hover:text-ink hover:shadow-[inset_0_1px_0_#fff,0_1px_3px_rgba(11,15,25,0.08)] focus-visible:bg-card/75 focus-visible:text-ink data-[state=open]:bg-card/80 data-[state=open]:text-ink data-[state=open]:shadow-[inset_0_1px_0_#fff,0_1px_3px_rgba(11,15,25,0.08)] data-[current]:bg-card/80 data-[current]:text-ink data-[current]:shadow-[inset_0_1px_0_#fff,0_1px_3px_rgba(11,15,25,0.08)]";

type Mode = "top" | "dock";
type Phase = "idle" | "entering" | "leaving";

/** Is the visitor on this link's page, or one under it? */
const within = (path: string, href: string) => href !== "/" && (path === href || path.startsWith(`${href}/`));

export default function Navbar() {
  const pathname = usePathname() ?? "/";
  const [mode, setMode] = useState<Mode>("top");
  const [phase, setPhase] = useState<Phase>("idle");
  const [openValue, setOpenValue] = useState("");
  const [sheet, setSheet] = useState<null | "menu" | "services">(null);
  const [sheetUsed, setSheetUsed] = useState(false);
  // the sheet is mounted (closed) once the page is idle, out of the first load, so its slide-in still animates
  useEffect(() => {
    if (sheet) return setSheetUsed(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    if (w.requestIdleCallback) {
      const h = w.requestIdleCallback(() => setSheetUsed(true), { timeout: 4000 });
      return () => w.cancelIdleCallback?.(h);
    }
    const t = window.setTimeout(() => setSheetUsed(true), 2500);
    return () => window.clearTimeout(t);
  }, [sheet]);
  const barRef = useRef<HTMLDivElement>(null);
  // glass capsule: the white pill that slides behind the hovered link
  const pillRef = useRef<HTMLSpanElement>(null);
  const movePill = useCallback((e: React.SyntheticEvent) => {
    const pill = pillRef.current;
    const target = (e.target as HTMLElement).closest<HTMLElement>("a, button");
    const box = e.currentTarget as HTMLElement;
    if (!pill || !target || !box.contains(target) || target.closest(".mega-panel, .dropdown-panel")) return;
    const b = box.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const first = pill.style.opacity !== "1";
    if (first) pill.style.transition = "opacity 300ms"; // appear in place, then slide
    pill.style.width = `${r.width}px`;
    pill.style.transform = `translateX(${r.left - b.left}px)`;
    pill.style.opacity = "1";
    if (first) requestAnimationFrame(() => (pill.style.transition = ""));
  }, []);
  const hidePill = useCallback((e: React.SyntheticEvent) => {
    const box = e.currentTarget as HTMLElement;
    if (e.type === "blur" && box.contains((e as React.FocusEvent).relatedTarget as Node)) return;
    if (pillRef.current) pillRef.current.style.opacity = "0";
  }, []);
  const wantDock = useRef(false);
  const modeRef = useRef<Mode>("top");
  modeRef.current = mode;

  // ── dock decision ────────────────────────────────────────────
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    let raf = 0;
    let heroBottom = 0;

    const measure = () => {
      const hero = document.querySelector("main")?.firstElementChild as HTMLElement | null;
      heroBottom = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 0;
    };

    const evaluate = () => {
      raf = 0;
      const y = window.scrollY;
      const dock =
        mq.matches && y > DOCK_MIN_SCROLL && y > heroBottom - window.innerHeight * DOCK_AT;
      if (dock === wantDock.current) return;
      wantDock.current = dock;
      setOpenValue(""); // never carry an open menu across a mode change
      if (!mq.matches) {
        // below desktop the dock is display:none, so its exit animation
        // would never end: reset straight to the top bar
        setMode("top");
        setPhase("idle");
      } else if (dock) {
        setMode("dock");
        setPhase("entering");
      } else if (modeRef.current === "dock") {
        setPhase("leaving"); // the dock sinks first; onAnimationEnd flips the mode
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(evaluate);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    evaluate();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    // page content (images, fonts) can change the hero's height after load
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
      ro.disconnect();
    };
  }, []);

  const onBarAnimationEnd = (e: React.AnimationEvent) => {
    if (e.target !== e.currentTarget) return; // ignore the staggered items
    if (phase === "leaving") {
      setMode("top");
      // the bar is only worth animating in if it's actually on screen
      setPhase(window.scrollY < 140 ? "entering" : "idle");
    } else if (phase === "entering") {
      setPhase("idle");
    }
  };

  // ── mega panel placement (fixed, from the live bar position) ──
  const placePanels = useCallback(() => {
    const bar = barRef.current;
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty("--nav-panel-top", `${Math.round(r.bottom + 12)}px`);
    root.style.setProperty("--nav-panel-bottom", `${Math.round(window.innerHeight - r.top + 12)}px`);
  }, []);
  useLayoutEffect(() => {
    if (openValue) placePanels();
  }, [openValue, mode, placePanels]);

  // At the top the bar scrolls with the page while the panel is fixed, so
  // close an open menu once the page moves away from it.
  useEffect(() => {
    if (!openValue || mode !== "top") return;
    const startY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 48) setOpenValue("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [openValue, mode]);

  const megaOpen = openValue === "services" || openValue === "industries";
  const docked = mode === "dock";
  // pages can make room for the dock (e.g. the case study fact sheet): html[data-nav-dock]
  useEffect(() => {
    const root = document.documentElement;
    if (docked) root.dataset.navDock = "";
    else delete root.dataset.navDock;
    return () => {
      delete root.dataset.navDock;
    };
  }, [docked]);
  const megaPos = docked
    ? "top-[var(--nav-panel-top,96px)] max-h-[calc(100vh-var(--nav-panel-top,96px)-24px)] overflow-y-auto"
    : "top-[var(--nav-panel-top,100px)]";
  const tc = docked ? dockTriggerCls : triggerCls;

  const animCls =
    phase === "leaving" ? "nav-dock-out" : phase === "entering" ? (docked ? "nav-dock-in" : "nav-top-in") : "";

  // Staggered dock items get --i; the top bar ignores it.
  const item = (i: number) => (docked ? { className: "dock-item", style: { "--i": i } as CSSProperties } : {});

  return (
    <>
      {/* Scrim — mega panel only; compact dropdowns don't dim the page */}
      <div
        aria-hidden
        className={`nav-scrim fixed inset-0 z-30 ${megaOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <header
        data-site-header
        className={`theme-light z-50 font-urbanist ${
          docked
            ? "pointer-events-none fixed inset-x-0 top-5 hidden justify-center px-4 lg:flex"
            : "absolute inset-x-0 top-[calc(10px+var(--intro-shift,0px))] px-3 sm:px-4"
        }`}
      >
        <div
          ref={barRef}
          onAnimationEnd={onBarAnimationEnd}
          className={
            docked
              ? `pointer-events-auto relative rounded-full ${animCls}`
              : `mx-auto w-full max-w-7xl ${animCls}`
          }
        >
          {docked && (
            // Apple-style liquid glass (globals.css .dock-glass); a background
            // layer, never a filter on an ancestor of the fixed mega panels
            <span aria-hidden className="dock-glass pointer-events-none absolute inset-0 rounded-full" />
          )}
          <div
            className={
              docked
                ? "relative flex h-[60px] items-center gap-1 pl-2 pr-2"
                : "relative flex h-16 items-center justify-between px-3 sm:px-5 lg:px-10"
            }
          >
            {/* Desktop top bar: transparent (owner preference), no bar,
                border or shadow. The glass lives in the details: the hover
                pill behind links, the glossy CTA and the frosted menus. */}
            <Link
              href="/"
              aria-label="CodeShaper home"
              {...item(0)}
              className={`group/logo relative flex shrink-0 items-center ${docked ? "dock-item mr-1 rounded-full p-1.5 transition-colors duration-200 hover:bg-card/70" : ""}`}
            >
              {docked ? (
                <MarkSvg premium pearls className="h-8 w-8 drop-shadow-[0_3px_8px_rgba(97,95,255,0.35)]" id="dock-mark-mask" />
              ) : (
                // The brand mark (the same mark the hero intro assembles in
                // 3D; it flies here and lands in this slot) + the wordmark.
                // The cursor bar blinks like a live prompt; a ring ripples
                // out once when the intro mark lands (HeroIntro.tsx).
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <span className="relative block h-8 w-8 sm:h-9 sm:w-9" data-header-mark>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#615fff]/40 opacity-0"
                      data-header-ring
                    />
                    <MarkSvg premium pearls className="relative h-full w-full drop-shadow-[0_4px_10px_rgba(97,95,255,0.35)] transition-[filter,transform] duration-300 ease-out group-hover/logo:-translate-y-px group-hover/logo:drop-shadow-[0_6px_14px_rgba(97,95,255,0.5)]" id="header-mark-mask" />
                  </span>
                  <span className="font-display text-[20px] font-extrabold leading-none tracking-[-0.02em] text-fg sm:text-[23px]" data-nav-wordmark>
                    CodeShaper
                  </span>
                </span>
              )}
            </Link>

            {docked && <span aria-hidden className="dock-item mx-1 h-6 w-px bg-fg/[0.09] shadow-[1px_0_0_rgba(255,255,255,0.75)]" style={{ "--i": 1 } as CSSProperties} />}

            {/* Top: the links sit in one floating glass capsule (a strong blur
                with boosted colour, a light top edge, a soft shadow; at least
                55% white so the text stays legible over any colour; nearly
                solid where backdrop blur is unsupported). Only the capsule is
                blurred, never each link. A white pill slides behind the
                hovered link. The glass is a background LAYER, not the
                capsule itself: a backdrop-filter on an ancestor would become
                the containing block of the fixed mega panels inside. */}
            <div
              className={
                docked
                  ? "block"
                  : "relative mx-auto hidden rounded-full p-1 lg:block"
              }
              data-nav-capsule={docked ? undefined : ""}
              onPointerOver={docked ? undefined : movePill}
              onFocus={docked ? undefined : movePill}
              onPointerLeave={docked ? undefined : hidePill}
              onBlur={docked ? undefined : hidePill}
            >
              {!docked && (
                <span
                  ref={pillRef}
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-1 h-[calc(100%-8px)] rounded-full border border-card/90 bg-card/75 opacity-0 shadow-[inset_0_1px_0_#fff,0_2px_8px_-2px_rgba(50,40,120,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.07)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              )}
              <Nav.Root value={openValue} onValueChange={setOpenValue} onPointerEnter={preloadMenus} onFocus={preloadMenus}>
                <Nav.List className={`flex items-center ${docked ? "gap-0.5" : "gap-0.5"}`}>
                  {HEADER_ITEMS.map((it, i) => {
                    if (it.type === "group") return <DropdownItem key={i} current={it.links.some((l) => within(pathname, l.href))} id={it.label.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `group-${i}`} label={it.label} links={it.links} docked={docked} triggerClassName={tc} order={2 + i} />;
                    if (it.type === "link")
                      return (
                        <Nav.Item key={i} {...item(2 + i)}>
                          <Nav.Link asChild active={within(pathname, it.href)}>
                            <Link href={it.href} className={tc} data-current={within(pathname, it.href) || undefined}>
                              {it.label}
                            </Link>
                          </Nav.Link>
                        </Nav.Item>
                      );
                    return (
                      <Nav.Item key={i} value={it.type} {...item(2 + i)}>
                        <Nav.Trigger className={tc} data-current={within(pathname, `/${it.type}`) || undefined}>
                          {it.label}
                          <ChevronDown
                            size={13}
                            strokeWidth={1.75}
                            className={`transition-transform duration-200 group-data-[state=open]:rotate-180`}
                          />
                        </Nav.Trigger>
                        <Nav.Content
                          className={`mega-panel fixed left-1/2 z-40 w-[min(calc(100vw-32px),1200px)] -translate-x-1/2 data-[state=closed]:hidden ${megaPos}`}
                          style={{ position: "fixed" }}
                        >
                          {it.type === "services" ? <MegaPanel /> : <IndustriesMegaPanel />}
                        </Nav.Content>
                      </Nav.Item>
                    );
                  })}
                </Nav.List>
              </Nav.Root>
            </div>

            {docked && <span aria-hidden className="dock-item mx-1.5 h-6 w-px bg-fg/[0.09] shadow-[1px_0_0_rgba(255,255,255,0.75)]" style={{ "--i": 2 + HEADER_ITEMS.length } as CSSProperties} />}

            <div {...item(3 + HEADER_ITEMS.length)} className={`relative flex items-center gap-2 sm:gap-3 ${docked ? "dock-item" : ""}`} data-nav-cta={docked ? undefined : ""}>
              {/* phones: in the Menu sheet instead (MobileMenu), no room here */}
              <ThemeToggle className={docked ? "lg:h-10! lg:w-10!" : "max-sm:hidden"} />
              {docked ? (
                <Link
                  href={HEADER_BUTTON.href}
                  className="cta-glossy inline-flex h-10 items-center rounded-full px-5 font-urbanist text-[15px] font-semibold text-white"
                >
                  {HEADER_BUTTON.label}
                </Link>
              ) : (
                <>
                {/* phones: a small round icon; the hero's full-width button is the main action there (owner, 15 Dec 2026) */}
                <Link
                  href={HEADER_BUTTON.href}
                  aria-label="Let’s Talk"
                  title="Let’s Talk"
                  className="cta-glossy grid size-[34px] place-items-center rounded-full text-white sm:hidden"
                >
                  <Phone size={15} strokeWidth={2} aria-hidden />
                </Link>
                <Magnetic className="max-sm:hidden">
                  <Link
                    href={HEADER_BUTTON.href}
                    className="cta-glossy group inline-flex h-[34px] items-center gap-1 whitespace-nowrap rounded-full px-3.5 font-urbanist text-[13px] font-semibold text-white sm:h-10 sm:gap-1.5 sm:px-5 sm:text-base lg:h-11 lg:pl-5 lg:pr-4"
                  >
                    {HEADER_BUTTON.label}
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                      aria-hidden
                      // phones: a compact pill, as the reference the owner shared (15 Dec 2026)
                      className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 sm:size-4"
                    />
                  </Link>
                </Magnetic>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <MobileTabBar active={sheet} onOpen={setSheet} />
      {/* the mobile sheet is fetched at idle time (or on first open), then kept */}
      {sheetUsed && <MobileMenu open={sheet !== null} section={sheet === "services" ? "services" : null} onClose={() => setSheet(null)} />}
    </>
  );
}

/**
 * Compact dropdown: a small panel anchored to its trigger — one column of
 * icon + label rows. Opens downward from the top bar, upward from the dock.
 */
function DropdownItem({
  id,
  label,
  links,
  docked,
  triggerClassName,
  order,
  current,
}: {
  id: string;
  label: string;
  links: MenuLink[];
  docked: boolean;
  triggerClassName: string;
  order: number;
  current: boolean;
}) {
  return (
    <Nav.Item
      value={id}
      className={`relative ${docked ? "dock-item" : ""}`}
      style={docked ? ({ "--i": order } as CSSProperties) : undefined}
    >
      <Nav.Trigger className={triggerClassName} data-current={current || undefined}>
        {label}
        <ChevronDown
          size={13}
          strokeWidth={1.75}
          className={`transition-transform duration-200 group-data-[state=open]:rotate-180`}
        />
      </Nav.Trigger>
      <Nav.Content
        className={`dropdown-panel absolute left-1/2 z-40 w-[264px] -translate-x-1/2 p-2 ${
          docked ? "top-full mt-5" : "top-full mt-3"
        }`}
      >
        <DropdownLinks links={links} />
      </Nav.Content>
    </Nav.Item>
  );
}
