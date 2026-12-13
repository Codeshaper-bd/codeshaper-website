"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";

/**
 * Light / Dark for the whole site (owner, 12 Dec 2026). One quiet round
 * button beside Book a Call; the footer strip has the same choice. The icon
 * shows what a press switches TO, and the label says it in words.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "dark" ? "Switch to dark theme" : "Switch to light theme"}
      title={next === "dark" ? "Dark theme" : "Light theme"}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fg/[0.08] bg-card/70 text-fg backdrop-blur-md transition-colors duration-200 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:h-11 lg:w-11 ${className}`}
    >
      {theme === "dark" ? <Sun size={17} strokeWidth={1.75} aria-hidden /> : <Moon size={17} strokeWidth={1.75} aria-hidden />}
    </button>
  );
}
