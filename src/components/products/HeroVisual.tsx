"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * /products hero, right side (wide screens only): the owner's picture, any
 * shape, fitted into a 4:3 space. It rises in once, drifts very slightly and
 * leans towards the pointer; the shadow follows the picture's own outline, so
 * a transparent PNG sits straight on the background. With reduced motion it
 * stays still. Shown instead of the product deck once the owner adds a picture.
 */
export default function HeroVisual({ src }: { src: string }) {
  const reduced = usePrefersReducedMotion();
  const drift = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [lean, setLean] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setShown(true);
    if (reduced) return;
    const a = drift.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-10px)" }], { duration: 3600, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
    return () => a?.cancel();
  }, [reduced]);

  return (
    <div
      onPointerMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        setLean({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      onPointerLeave={() => setLean({ x: 0, y: 0 })}
      className={`aspect-[4/3] w-[370px] transition-[opacity,translate] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
    >
      <div ref={drift} className="h-full">
        <div
          className="grid h-full place-items-center transition-transform duration-500 ease-out"
          style={{ transform: `perspective(1100px) rotateY(${lean.x * 7}deg) rotateX(${lean.y * -7}deg)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="CodeShaper software on screen" className="h-auto max-h-full w-auto max-w-full rounded-xl drop-shadow-[0_28px_34px_rgba(35,26,94,0.28)]" />
        </div>
      </div>
    </div>
  );
}
