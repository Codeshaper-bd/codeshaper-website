"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers, BriefcaseBusiness, Newspaper, LayoutGrid, X, type LucideIcon } from "lucide-react";
import MarkSvg from "@/components/brand/MarkSvg";
import { closeChatDock, toggleChatDock, useChatDock } from "@/components/ai-host/store";

// same switch as the root layout's AiHost: without it there is no chat, and the logo is a Home link
const AI = process.env.NEXT_PUBLIC_AI_PROTOTYPE === "1" && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_AI_BACKEND === "gateway");

/**
 * Mobile/tablet (<1024px) bottom tab bar (owner reference, 15 Dec 2026): one
 * frosted-glass surface, Apple style (translucent card colour, blur +
 * saturation, hairline edge, soft top highlight), in the bar's original light
 * colours. In the middle the glass rises into a round bump that cradles a
 * circular chat button. Two tabs each side (Services, Work | Blog, Menu).
 * Fixed to the bottom edge, clear of the home indicator via
 * env(safe-area-inset-bottom).
 *
 * Work and Blog are routes; Services and Menu open the bottom sheet
 * (MobileMenu). The active tab is the open sheet if any, otherwise the
 * current route. Presses scale down slightly, like a native tab bar.
 *
 * The middle button opens/closes the full-screen AI chat (FloatingAiChat);
 * on phones that is the only way in. Without the AI build flag it is the
 * CodeShaper mark linking Home.
 */
type Sheet = null | "menu" | "services";

type Tab =
  | { id: string; label: string; icon: LucideIcon; href: string; match: (p: string) => boolean }
  | { id: string; label: string; icon: LucideIcon; sheet: "menu" | "services" };

const LEFT: Tab[] = [
  { id: "services", label: "Services", icon: Layers, sheet: "services" },
  { id: "work", label: "Work", icon: BriefcaseBusiness, href: "/case-studies", match: (p) => p.startsWith("/case-studies") },
];
const RIGHT: Tab[] = [
  { id: "blog", label: "Blog", icon: Newspaper, href: "/blog", match: (p) => p.startsWith("/blog") },
  { id: "menu", label: "Menu", icon: LayoutGrid, sheet: "menu" },
];

/** The bump: a circle of this radius, centred this far below the top of the glass (px). */
const BUMP_R = 36;
const RISE = 20; // how far the bump rises above the bar

/** Chat bubble with a smile (owner reference): white bubble, brand-violet smile. */
function ChatIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-[30px] w-[30px]" aria-hidden>
      <path fill="#fff" d="M16 3.5C8.82 3.5 3.5 8.6 3.5 15.25c0 2.3.64 4.42 1.77 6.2L4.1 27.1a.9.9 0 0 0 1.1 1.05l5.36-1.43A13.3 13.3 0 0 0 16 27c7.18 0 12.5-5.1 12.5-11.75S23.18 3.5 16 3.5Z" />
      <path fill="none" stroke="#4f46e5" strokeWidth="2.4" strokeLinecap="round" d="M10.75 16.25c1.25 2.1 3.05 3.15 5.25 3.15s4-1.05 5.25-3.15" />
    </svg>
  );
}

/** The round chat button, sitting in the bump (brand violet, as before). */
const CENTER =
  "absolute left-1/2 top-[-12px] grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-b from-[#7b79ff] to-[#4f46e5] shadow-[0_6px_16px_rgba(79,70,229,0.4),inset_0_1px_0_rgba(255,255,255,0.3)] transition-transform duration-150 active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Glass outline: the bar's top edge, and the arc over the bump (middle piece, fixed width). */
const ARC_W = 100;
const ARC = (() => {
  const cx = ARC_W / 2;
  const y = RISE; // the bar's top edge inside the piece
  const dx = Math.sqrt(BUMP_R * BUMP_R - (BUMP_R - RISE) * (BUMP_R - RISE));
  return `M0 ${y + 0.5}H${cx - dx}A${BUMP_R} ${BUMP_R} 0 0 1 ${cx + dx} ${y + 0.5}H${ARC_W}`;
})();

export default function MobileTabBar({ active, onOpen }: { active: Sheet; onOpen: (s: Sheet) => void }) {
  const pathname = usePathname() ?? "/";
  const homeOn = active === null && pathname === "/";
  const chatOn = useChatDock();
  const open = (sheet: Sheet) => {
    if (sheet) closeChatDock();
    onOpen(sheet);
  };

  const renderTab = (t: Tab) => {
    const on = "sheet" in t ? active === t.sheet : active === null && t.match(pathname);
    const cls = `flex h-full w-full flex-col items-center justify-center gap-[5px] text-[11px] font-semibold tracking-[0.01em] transition-[color,transform] duration-150 active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink ${
      on ? "text-ink" : "text-[#6b7080] dark:text-content-muted"
    }`;
    const icon = <t.icon size={22} strokeWidth={on ? 2.2 : 1.8} aria-hidden />;
    return (
      <li key={t.id} className="flex-1">
        {"sheet" in t ? (
          <button type="button" className={cls} aria-expanded={on} aria-haspopup="dialog" onClick={() => open(on ? null : t.sheet)}>
            {icon}
            {t.label}
          </button>
        ) : (
          <Link
            href={t.href}
            className={cls}
            aria-current={on ? "page" : undefined}
            onClick={() => {
              closeChatDock();
              onOpen(null);
            }}
          >
            {icon}
            {t.label}
          </Link>
        )}
      </li>
    );
  };

  return (
    <nav aria-label="Primary" className="theme-light fixed inset-x-0 bottom-0 z-50 font-urbanist lg:hidden">
      <div className="relative mx-auto max-w-[560px] pb-[env(safe-area-inset-bottom)]">
        {/* the glass: one surface, masked to the bar plus a circle rising in the middle, so the blur has no seams */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 bg-card/70 backdrop-blur-2xl backdrop-saturate-[1.8] dark:bg-card/85"
          style={{
            top: -RISE,
            maskImage: `linear-gradient(#000, #000), radial-gradient(circle ${BUMP_R}px at 50% ${BUMP_R}px, #000 calc(100% - 0.5px), transparent 100%)`,
            maskSize: `100% calc(100% - ${RISE}px), 100% 100%`,
            maskPosition: "bottom, top",
            maskRepeat: "no-repeat",
            WebkitMaskImage: `linear-gradient(#000, #000), radial-gradient(circle ${BUMP_R}px at 50% ${BUMP_R}px, #000 calc(100% - 0.5px), transparent 100%)`,
            WebkitMaskSize: `100% calc(100% - ${RISE}px), 100% 100%`,
            WebkitMaskPosition: "bottom, top",
            WebkitMaskRepeat: "no-repeat",
          }}
        >
          {/* glass sheen: a soft light along the top */}
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white/50 to-transparent dark:from-white/[0.04]" />
        </div>
        {/* hairline edge along the glass outline */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 flex" style={{ top: -RISE, height: RISE + 1 }}>
          <div className="mt-auto h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
          <svg viewBox={`0 0 ${ARC_W} ${RISE + 1}`} width={ARC_W} height={RISE + 1} className="shrink-0 overflow-visible">
            <path d={ARC} fill="none" strokeWidth="1" className="stroke-black/[0.08] dark:stroke-white/[0.08]" />
          </svg>
          <div className="mt-auto h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
        </div>

        <ul className="relative flex h-16 items-stretch">
          {LEFT.map(renderTab)}
          <li className="relative shrink-0" style={{ width: ARC_W }}>
            {AI ? (
              <button
                type="button"
                aria-label={chatOn ? "Close CodeShaper AI chat" : "Ask CodeShaper AI"}
                aria-expanded={chatOn}
                aria-haspopup="dialog"
                onClick={() => {
                  onOpen(null);
                  toggleChatDock();
                }}
                className={CENTER}
              >
                {chatOn ? <X size={26} strokeWidth={2.4} className="text-white" aria-hidden /> : <ChatIcon />}
              </button>
            ) : (
              <Link href="/" aria-label="Home" aria-current={homeOn ? "page" : undefined} onClick={() => onOpen(null)} className={CENTER}>
                <MarkSvg className="h-8 w-8 text-white" id="tabbar-mark-mask" />
              </Link>
            )}
          </li>
          {RIGHT.map(renderTab)}
        </ul>
      </div>
    </nav>
  );
}
