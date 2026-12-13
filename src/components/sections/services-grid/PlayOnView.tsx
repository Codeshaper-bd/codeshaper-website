"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PlayContext } from "./scene";

/**
 * A card that runs its scene only while it is on screen (services-grid.module.css
 * pauses everything under data-play="off"), so a visitor sees each scene start
 * and off-screen loops cost nothing.
 */
export default function PlayOnView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} data-play={on ? "on" : "off"} className={className}>
      <PlayContext.Provider value={on}>{children}</PlayContext.Provider>
    </article>
  );
}
