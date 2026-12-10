"use client";

import { useEffect, useState } from "react";

/** Steps through `count` items on its own; stops while the pointer or keyboard is on it, and under reduced motion. */
export function useCycle(count: number, ms: number) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, held]);
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };
  return { active, setActive, hold };
}
