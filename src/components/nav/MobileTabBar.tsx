"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { ServicesIcon, WorkIcon, ContactIcon, MenuIcon } from "./TabIcons";

type TabIcon = (p: { on?: boolean }) => React.ReactNode;
import MarkSvg from "@/components/brand/MarkSvg";
import { closeChatDock, toggleChatDock, useChatDock } from "@/components/ai-host/store";

// same switch as the root layout's AiHost: without it there is no chat, and the logo is a Home link
const AI = process.env.NEXT_PUBLIC_AI_PROTOTYPE === "1" && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_AI_BACKEND === "gateway");

/**
 * Mobile/tablet (<1024px) bottom tab bar (owner reference, 15 Dec 2026): a
 * floating frosted-glass pill (Apple style: translucent, blurred, saturated), inset from the screen edges, icon over label, the
 * active tab's icon in a soft light pill. In the middle a round "Ask AI"
 * button (the animated AI orb in a glass ring) rises a little above the bar.
 * Two tabs each side (Services, Work | Contact, Menu). Clear of the home
 * indicator via env(safe-area-inset-bottom).
 *
 * Work and Contact are routes; Services and Menu open the bottom sheet
 * (MobileMenu). The active tab is the open sheet if any, otherwise the
 * current route. Presses scale down slightly, like a native tab bar.
 *
 * The middle button opens/closes the full-screen AI chat (FloatingAiChat);
 * on phones that is the only way in. Without the AI build flag it is the
 * CodeShaper mark linking Home.
 */
type Sheet = null | "menu" | "services";

type Tab =
  | { id: string; label: string; icon: TabIcon; href: string; match: (p: string) => boolean }
  | { id: string; label: string; icon: TabIcon; sheet: "menu" | "services" };

const LEFT: Tab[] = [
  { id: "services", label: "Services", icon: ServicesIcon, sheet: "services" },
  { id: "work", label: "Work", icon: WorkIcon, href: "/case-studies", match: (p) => p.startsWith("/case-studies") },
];
const RIGHT: Tab[] = [
  { id: "contact", label: "Contact", icon: ContactIcon, href: "/contact", match: (p) => p.startsWith("/contact") },
  { id: "menu", label: "Menu", icon: MenuIcon, sheet: "menu" },
];

/**
 * The AI button (owner, 15 Dec 2026): the CodeShaper mark on a deep indigo
 * disc, inside a turning gradient ring (violet, cyan, pink) with a soft glow,
 * the look of today's assistant buttons (Meta AI's ring, Apple Intelligence's
 * glow), made with our own mark. The mark's cursor blinks like a live prompt.
 * CSS only (globals.css `.ai-orb`); still under reduced motion.
 */
function AiOrb({ open }: { open: boolean }) {
  return (
    <>
      <span aria-hidden className="ai-orb__glow" />
      <span aria-hidden className="ai-orb__ring" />
      <span aria-hidden className="ai-orb__disc">
        {open ? <X size={22} strokeWidth={2.4} className="text-white" aria-hidden /> : <MarkSvg className="ai-orb__mark h-[26px] w-[26px] text-white" id="tabbar-ai-mark" />}
      </span>
    </>
  );
}

/** The round middle button: rises above the bar inside a ring of the bar's colour. */
const CENTER =
  "relative grid size-[50px] place-items-center rounded-full liquid-glass-ring transition-transform duration-150 active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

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
    const cls = `flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold tracking-[0.01em] transition-[color,transform] duration-150 active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink ${
      on ? "text-ink" : "text-[#3f4452] dark:text-content-muted"
    }`;
    const icon = (
      <span className={`grid h-7 w-11 place-items-center rounded-full transition-colors duration-200 ${on ? "liquid-glass-pill" : ""}`}>
        <t.icon on={on} />
      </span>
    );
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
    <nav aria-label="Primary" className="theme-light fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] font-urbanist lg:hidden">
      <div className="liquid-glass relative mx-auto max-w-[520px] rounded-[20px]">
        <ul className="relative z-[1] flex h-[60px] items-stretch px-1">
          {LEFT.map(renderTab)}
          <li className="relative flex w-[72px] shrink-0 flex-col items-center justify-end pb-[7px]">
            <span className="absolute left-1/2 top-[-18px] -translate-x-1/2">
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
                  className={`${CENTER} ai-orb`}
                  data-open={chatOn || undefined}
                >
                  <AiOrb open={chatOn} />
                </button>
              ) : (
                <Link href="/" aria-label="Home" aria-current={homeOn ? "page" : undefined} onClick={() => onOpen(null)} className={`${CENTER} bg-gradient-to-b from-[#7b79ff] to-[#4f46e5]`}>
                  <MarkSvg className="h-7 w-7 text-white" id="tabbar-mark-mask" />
                </Link>
              )}
            </span>
            <span aria-hidden className={`text-[11px] font-semibold tracking-[0.01em] ${chatOn ? "text-ink" : "text-[#3f4452] dark:text-content-muted"}`}>
              {AI ? "Ask AI" : "Home"}
            </span>
          </li>
          {RIGHT.map(renderTab)}
        </ul>
      </div>
    </nav>
  );
}
