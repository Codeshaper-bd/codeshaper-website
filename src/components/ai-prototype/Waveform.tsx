"use client";

import { useEffect, useRef, useState } from "react";

const BARS = 56;

/** The last few seconds of loudness, newest on the right. It draws only what is measured. */
export default function Waveform({ level }: { level: number }) {
  const [bars, setBars] = useState<number[]>(() => Array(BARS).fill(0));
  const latest = useRef(level);
  latest.current = level;
  useEffect(() => {
    const t = window.setInterval(() => setBars((b) => [...b.slice(1), latest.current]), 90);
    return () => clearInterval(t);
  }, []);
  return (
    <div aria-hidden data-waveform data-peak={Math.max(...bars).toFixed(2)} className="flex h-9 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden px-2 max-sm:h-11">
      {bars.map((v, i) => (
        <span key={i} className="w-[2.5px] shrink-0 rounded-full bg-brand" style={{ height: `${Math.max(3, Math.min(1, v) * 28)}px`, opacity: v > 0.05 ? 0.95 : 0.35 }} />
      ))}
    </div>
  );
}
