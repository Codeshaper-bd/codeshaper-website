"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import MarkSvg from "@/components/brand/MarkSvg";
import type { Founder } from "@/lib/founders";
import FloatingAiChat from "./FloatingAiChat";
import { closeChatDock, openChatDock, useAi, useChatDock } from "./store";

/**
 * Clean, modern professional AI launcher shown on the homepage once the
 * visitor scrolls past the hero prompt (desktop only). Clicking opens the
 * floating chat widget at the bottom-right corner. On phones the pill is
 * hidden: the CodeShaper logo in the bottom tab bar opens the chat instead,
 * on every page.
 */
export default function StickyAiLauncher({ founders }: { founders: Founder[] }) {
  const path = usePathname();
  const { open: workspaceOpen } = useAi();
  const [visible, setVisible] = useState(false);
  const chatOpen = useChatDock();

  useEffect(() => {
    if (path !== "/") {
      setVisible(false);
      return;
    }

    let heroInView = true;
    const target = document.querySelector("#hero-brief")?.closest("form") ?? document.querySelector("[data-hero]");

    const sync = () => {
      const scrolledPast = window.scrollY > 360;
      setVisible(!heroInView && scrolledPast);
    };

    const io =
      target && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              heroInView = entry.isIntersecting;
              sync();
            },
            { threshold: 0.05 },
          )
        : null;

    if (target && io) {
      io.observe(target);
    } else {
      heroInView = false;
    }

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, [path]);

  useEffect(() => {
    if (workspaceOpen) closeChatDock();
  }, [workspaceOpen]);

  const showButton = visible && !workspaceOpen && !chatOpen;

  return (
    <>
      <div
        className={`theme-light fixed bottom-6 right-6 z-40 max-lg:hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          showButton ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0"
        }`}
        aria-hidden={!showButton}
      >
        <button
          type="button"
          tabIndex={showButton ? 0 : -1}
          onClick={openChatDock}
          aria-label="Ask CodeShaper AI"
          className="flex items-center gap-2.5 rounded-full border border-[#0f172a]/10 bg-white/95 py-1.5 pl-1.5 pr-4 text-[#0f172a] shadow-[0_10px_28px_-6px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)] backdrop-blur-xl active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#615fff] focus-visible:ring-offset-2"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#615fff] text-white shadow-[0_2px_8px_rgba(97,95,255,0.35)]">
            <MarkSvg id="cs-sticky-ai-mark" className="h-[18px] w-[18px]" />
          </span>

          <span className="font-urbanist text-[13.5px] font-semibold tracking-[-0.01em] text-[#0f172a]">
            Ask AI
          </span>

          <Sparkles size={13} aria-hidden className="text-[#615fff]" />
        </button>
      </div>

      <FloatingAiChat open={chatOpen && !workspaceOpen} founders={founders} onClose={closeChatDock} />
    </>
  );
}
