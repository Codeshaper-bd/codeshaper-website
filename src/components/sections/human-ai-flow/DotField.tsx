"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/**
 * Dotted-grid background on a canvas.
 *  · Mouse: dots around the cursor grow and tint violet, with soft rings
 *    rippling outward from it (a "wave" that follows the pointer).
 *  · `pulse(x, y)`: one ring that travels across the grid from a point
 *    (page coordinates), used when the flow hands work to a new step.
 * Performance:
 *  · Static base grid is pre-rendered once per resize onto an offscreen
 *    canvas and blitted in a single drawImage() call per frame.
 *  · Per-frame loop only visits dots inside the active hover/pulse bounds
 *    instead of iterating the entire viewport.
 *  · Off-screen sections pause via IntersectionObserver.
 *  · Reduced motion: static dots only.
 */
export type DotFieldHandle = { pulse: (clientX: number, clientY: number) => void };

const GAP = 20;
const BASE = { r: 0.9, a: 0.13 };
const ACCENT = [91, 79, 214] as const; // #5b4fd6
const HOVER_R = 170;
const HOVER_R_SQ = HOVER_R * HOVER_R;
const PULSE_MS = 1800;
const PULSE_MAX_R = 620;
const PULSE_BAND = 38;

const DotField = forwardRef<DotFieldHandle, { className?: string }>(function DotField({ className = "" }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<DotFieldHandle>({ pulse: () => {} });
  useImperativeHandle(ref, () => ({ pulse: (x, y) => api.current.pulse(x, y) }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const baseCanvas = document.createElement("canvas");
    const baseCtx = baseCanvas.getContext("2d", { alpha: true });

    let w = 0;
    let h = 0;
    let ox = GAP / 2;
    let oy = GAP / 2;
    let raf = 0;
    let visible = true;
    let rectDirty = true;
    let rectLeft = 0;
    let rectTop = 0;

    const mouse = { x: -9999, y: -9999, inside: false, k: 0 };
    const pulses: { x: number; y: number; t0: number }[] = [];

    const readRect = () => {
      if (!rectDirty) return;
      const r = canvas.getBoundingClientRect();
      rectLeft = r.left;
      rectTop = r.top;
      rectDirty = false;
    };

    const renderBaseGrid = (dpr: number) => {
      if (!baseCtx || w <= 0 || h <= 0) return;
      baseCanvas.width = Math.round(w * dpr);
      baseCanvas.height = Math.round(h * dpr);
      baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseCtx.clearRect(0, 0, w, h);
      baseCtx.fillStyle = `rgba(11,15,25,${BASE.a})`;
      baseCtx.beginPath();
      for (let y = oy; y < h; y += GAP) {
        for (let x = ox; x < w; x += GAP) {
          baseCtx.moveTo(x + BASE.r, y);
          baseCtx.arc(x, y, BASE.r, 0, Math.PI * 2);
        }
      }
      baseCtx.fill();
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      rectLeft = r.left;
      rectTop = r.top;
      rectDirty = false;
      ox = (w % GAP) / 2 + GAP / 2;
      oy = (h % GAP) / 2 + GAP / 2;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderBaseGrid(dpr);
      draw(performance.now());
    };

    function drawDot(x: number, y: number, e: number) {
      const r = BASE.r + e * 1.9;
      const a = BASE.a + e * 0.7;
      ctx!.fillStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},${a.toFixed(3)})`;
      ctx!.beginPath();
      ctx!.arc(x, y, r, 0, Math.PI * 2);
      ctx!.fill();
    }

    function draw(now: number) {
      if (w <= 0 || h <= 0) return;
      ctx!.clearRect(0, 0, w, h);
      ctx!.drawImage(baseCanvas, 0, 0, w, h);

      // Prune expired pulses in-place
      let write = 0;
      for (let i = 0; i < pulses.length; i++) {
        if (now - pulses[i].t0 < PULSE_MS) {
          pulses[write++] = pulses[i];
        }
      }
      pulses.length = write;

      const hasMouse = mouse.k > 0.01;
      const hasPulses = pulses.length > 0;
      if (!hasMouse && !hasPulses) return;

      const t = now / 1000;

      // Fast path: mouse hover only (visit only dots inside the hover bounding box)
      if (hasMouse && !hasPulses) {
        const minX = Math.max(ox, ox + Math.floor((mouse.x - HOVER_R - ox) / GAP) * GAP);
        const maxX = Math.min(w, mouse.x + HOVER_R);
        const minY = Math.max(oy, oy + Math.floor((mouse.y - HOVER_R - oy) / GAP) * GAP);
        const maxY = Math.min(h, mouse.y + HOVER_R);

        for (let y = minY; y <= maxY; y += GAP) {
          const dy = y - mouse.y;
          const dy2 = dy * dy;
          for (let x = minX; x <= maxX; x += GAP) {
            const dx = x - mouse.x;
            const d2 = dx * dx + dy2;
            if (d2 >= HOVER_R_SQ) continue;
            const d = Math.sqrt(d2);
            const fall = 1 - d / HOVER_R;
            const wave = 0.55 + 0.45 * Math.sin(d / 13 - t * 5);
            const e = fall * fall * wave * mouse.k;
            if (e > 0.02) drawDot(x, y, e);
          }
        }
        return;
      }

      // Pulse path: compute bounding box covering active pulses + optional mouse
      let minX = w;
      let maxX = 0;
      let minY = h;
      let maxY = 0;
      if (hasMouse) {
        minX = Math.min(minX, mouse.x - HOVER_R);
        maxX = Math.max(maxX, mouse.x + HOVER_R);
        minY = Math.min(minY, mouse.y - HOVER_R);
        maxY = Math.max(maxY, mouse.y + HOVER_R);
      }
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        const radius = ((now - p.t0) / PULSE_MS) * PULSE_MAX_R + PULSE_BAND;
        minX = Math.min(minX, p.x - radius);
        maxX = Math.max(maxX, p.x + radius);
        minY = Math.min(minY, p.y - radius);
        maxY = Math.max(maxY, p.y + radius);
      }
      const startX = Math.max(ox, ox + Math.floor((minX - ox) / GAP) * GAP);
      const endX = Math.min(w, maxX);
      const startY = Math.max(oy, oy + Math.floor((minY - oy) / GAP) * GAP);
      const endY = Math.min(h, maxY);

      for (let y = startY; y <= endY; y += GAP) {
        for (let x = startX; x <= endX; x += GAP) {
          let e = 0;
          if (hasMouse) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < HOVER_R_SQ) {
              const d = Math.sqrt(d2);
              const fall = 1 - d / HOVER_R;
              const wave = 0.55 + 0.45 * Math.sin(d / 13 - t * 5);
              e = Math.max(e, fall * fall * wave * mouse.k);
            }
          }
          for (let i = 0; i < pulses.length; i++) {
            const p = pulses[i];
            const age = (now - p.t0) / PULSE_MS;
            const radius = age * PULSE_MAX_R;
            const d = Math.hypot(x - p.x, y - p.y);
            const band = 1 - Math.min(1, Math.abs(d - radius) / PULSE_BAND);
            if (band > 0) e = Math.max(e, band * (1 - age) * 0.9);
          }
          if (e > 0.02) drawDot(x, y, e);
        }
      }
    }

    const tick = (now: number) => {
      mouse.k += ((mouse.inside ? 1 : 0) - mouse.k) * 0.08;
      draw(now);
      if (visible && (mouse.k > 0.01 || pulses.length > 0)) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (!raf && !reduced && visible) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      rectDirty = true;
    };

    const host = canvas.parentElement!;
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse" || !visible) return;
      readRect();
      mouse.x = ev.clientX - rectLeft;
      mouse.y = ev.clientY - rectTop;
      mouse.inside = true;
      wake();
    };
    const onLeave = () => {
      mouse.inside = false;
      wake();
    };
    api.current.pulse = (cx, cy) => {
      if (reduced || !visible) return;
      readRect();
      pulses.push({ x: cx - rectLeft, y: cy - rectTop, t0: performance.now() });
      wake();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        } else if (visible && (mouse.k > 0.01 || pulses.length > 0)) {
          wake();
        }
      },
      { rootMargin: "100px 0px" }
    );
    io.observe(canvas);

    if (!reduced) {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
});

export default DotField;
