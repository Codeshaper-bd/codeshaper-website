"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setTheme, useTheme, type Theme } from "@/lib/theme";

/**
 * The footer's scene: two independent choices (owner, 12 Dec 2026).
 *  · Day / Night IS the site's theme (lib/theme.ts): Night darkens the whole
 *    site, and the footer shows its night landscape.
 *  · Snowfall is an on/off extra in BOTH themes: snow on the roofs and falling
 *    flakes in the footer landscape. Kept in this browser (cs-landscape-scene).
 * `scene` is the combined look, for the palette and the `night:` variant.
 */
export type Scene = "day" | "night" | "snow" | "nightSnow";
const KEY = "cs-landscape-scene";

type Ctx = { scene: Scene; theme: Theme; snow: boolean; setTheme: (t: Theme) => void; setSnow: (on: boolean) => void };
const SceneCtx = createContext<Ctx>({ scene: "day", theme: "light", snow: false, setTheme: () => {}, setSnow: () => {} });

export function FooterSceneProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const [snow, set] = useState(false);
  useEffect(() => {
    try {
      set(localStorage.getItem(KEY) === "snow");
    } catch {
      /* storage blocked */
    }
  }, []);
  const setSnow = (on: boolean) => {
    set(on);
    try {
      localStorage.setItem(KEY, on ? "snow" : "day");
    } catch {
      /* storage blocked */
    }
  };
  const scene: Scene = theme === "dark" ? (snow ? "nightSnow" : "night") : snow ? "snow" : "day";
  return <SceneCtx.Provider value={{ scene, theme, snow, setTheme, setSnow }}>{children}</SceneCtx.Provider>;
}

export const useFooterScene = () => useContext(SceneCtx);

/** Night with or without snow: the dark footer (stars, mesh, light text). */
export const isNight = (s: Scene) => s === "night" || s === "nightSnow";
