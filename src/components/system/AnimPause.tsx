"use client";

import { useEffect } from "react";

const SELECTOR = "section, footer";
const ATTR = "data-offscreen";

export default function AnimPause() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          (entry.target as HTMLElement).toggleAttribute(ATTR, !entry.isIntersecting);
        }
      },
      { rootMargin: "-10% 0px" }
    );
    let scheduled = 0;
    const scan = () => {
      scheduled = 0;
      for (const el of document.querySelectorAll(SELECTOR)) {
        if (!(el as HTMLElement).hasAttribute("data-anim-pause")) {
          (el as HTMLElement).setAttribute("data-anim-pause", "");
          io.observe(el);
        }
      }
    };
    scan();
    const mo = new MutationObserver(() => {
      if (!scheduled) scheduled = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      if (scheduled) cancelAnimationFrame(scheduled);
    };
  }, []);

  return null;
}
