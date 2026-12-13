"use client";

import { useSyncExternalStore } from "react";

import { THEME_KEY } from "./themeScript";

/** Light or Dark for the whole site; see lib/themeScript.ts. */
export type Theme = "light" | "dark";

const read = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

function apply(t: Theme) {
  const d = document.documentElement;
  d.setAttribute("data-theme", t);
  d.style.colorScheme = t;
}

function saved(): Theme | null {
  try {
    const s = localStorage.getItem(THEME_KEY);
    return s === "light" || s === "dark" ? s : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // no own pick yet: keep following the operating system
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (!saved()) apply(mq.matches ? "dark" : "light");
  };
  mq.addEventListener("change", onSystem);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", onSystem);
  };
}

export function setTheme(t: Theme) {
  apply(t);
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
}

/** The current theme. "light" on the server and during hydration, then the real one. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "light");
}
