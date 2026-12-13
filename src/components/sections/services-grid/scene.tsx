"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MousePointer2 } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/motion";

/** true while the card is on screen (set by PlayOnView) */
export const PlayContext = createContext(false);

/**
 * A looping product demo. `durations[i]` is how long step i stays (ms); the
 * last one is the finished screen. The server and reduced motion get the
 * finished screen; off screen the timeline waits where it is.
 */
export function useScene(durations: readonly number[]) {
  const active = useContext(PlayContext);
  const reduced = usePrefersReducedMotion();
  const last = durations.length - 1;
  const [step, setStep] = useState(last);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!active || reduced || live) return;
    setStep(0);
    setLive(true);
  }, [active, reduced, live]);

  useEffect(() => {
    if (!active || reduced || !live) return;
    const t = setTimeout(() => setStep((v) => (v >= last ? 0 : v + 1)), durations[step]);
    return () => clearTimeout(t);
  }, [active, reduced, live, step, last, durations]);

  return { step: reduced ? last : step, live: live && !reduced };
}

/** fades a piece in when its moment comes; its space is always reserved */
export const show = (on: boolean) => `transition-[opacity,translate] duration-500 ${on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`;

/** text typed character by character, without moving anything around it */
export function Typed({ text, on, live, speed = 35, caret }: { text: string; on: boolean; live: boolean; speed?: number; caret?: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on || !live) {
      setN(0);
      return;
    }
    const t = setInterval(() => setN((v) => (v < text.length ? v + 1 : v)), speed);
    return () => clearInterval(t);
  }, [on, live, text, speed]);
  const typed = !on ? "" : live ? text.slice(0, n) : text;
  return (
    <span className="relative block">
      <span className="invisible">{text}</span>
      <span className="absolute inset-0">
        {typed}
        {caret && on && live && <span className="ml-px inline-block h-[1em] w-px translate-y-[2px] bg-current" />}
      </span>
    </span>
  );
}

/** the pointer of the person using the screen: glides onto its target, then presses */
export function Cursor({ on, pressed, className }: { on: boolean; pressed: boolean; className: string }) {
  return (
    <span className={`absolute z-20 transition-[opacity,translate,scale] duration-700 ease-out ${on ? "translate-x-0 translate-y-0 opacity-100" : "translate-x-10 translate-y-8 opacity-0"} ${pressed ? "scale-75" : "scale-100"} ${className}`}>
      <MousePointer2 size={18} className="fill-fg text-card drop-shadow" />
    </span>
  );
}
