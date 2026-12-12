"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type Lenis from "lenis";

/**
 * Photo viewer that morphs a picture out of its tile and back
 * (owner's reference: Downloads/morph-gallery.html, ported as is).
 *
 *  · The flight is a WebGL plane cut into a 40 × 40 grid: each point sets
 *    off later the further it is from a leading corner, so the corners land
 *    on different beats and the edges bend on the way.
 *  · Open: the photo flies from its tile to the middle of the screen over a
 *    frosted backdrop; title, caption, a counter, prev/next and Close come
 *    in once it lands. Arrows / swipe slide to the next photo (the leaving
 *    one drains to grey, the arriving one fills with colour). Esc, Close or
 *    a click on the backdrop flies it home to its tile.
 *  · Without WebGL2 the photo simply shows, with the same controls.
 *  · Rendered in a portal on <body>: the tiles live inside a 3D-transformed,
 *    sticky gallery, where position: fixed would not mean the viewport.
 *
 * The caller owns the tiles; it passes a slot(i) getter so the flight can
 * start from (and land on) wherever tile i is on screen right now.
 */

export type MorphItem = {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  /** zoom into the picture (1 = none), to crop a baked-in frame the way its tile does */
  zoom?: number;
};
export type MorphViewerHandle = { open: (index: number) => void };

/* ── shaders (from the reference) ──────────────────────────────────── */

const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_view;
uniform float u_progress;
uniform vec2 u_lead;
uniform float u_spread;
out vec2 v_uv;
out float v_t;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
  vec2 c = a_uv * 2.0 - 1.0;
  float reach = abs(u_lead.x) + abs(u_lead.y);
  float behind = reach > 0.0 ? clamp(0.5 - 0.5 * dot(u_lead, c) / reach, 0.0, 1.0) : 0.0;
  float t = ease(clamp(u_progress * (1.0 + u_spread) - behind * u_spread, 0.0, 1.0));
  vec2 a = u_from.xy + a_uv * u_from.zw;
  vec2 b = u_to.xy + a_uv * u_to.zw;
  vec2 p = mix(a, b, t);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_t = t;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_t;
uniform sampler2D u_image;
uniform vec2 u_imageSize;
uniform vec4 u_from;
uniform vec4 u_to;
uniform float u_radius;
uniform vec3 u_tint;
uniform vec2 u_tintRange;
uniform float u_screen;
uniform float u_zoom;
out vec4 color;

vec2 cover(vec2 uv, float box) {
  float image = u_imageSize.x / u_imageSize.y;
  vec2 scale = image > box ? vec2(box / image, 1.0) : vec2(1.0, image / box);
  return uv * scale + (1.0 - scale) * 0.5;
}

void main() {
  vec2 size = mix(u_from.zw, u_to.zw, v_t);
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alpha <= 0.0) discard;

  float box = mix(u_from.z / u_from.w, u_to.z / u_to.w, v_t);
  vec2 uv = (cover(v_uv, box) - 0.5) / u_zoom + 0.5;
  vec3 c = texture(u_image, uv).rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 bright = mix(u_tint, mix(u_tint, vec3(1.0), 0.82), smoothstep(0.08, 0.9, lum));
  vec3 screen = mix(u_tint, vec3(1.0), dot(c, vec3(0.2126, 0.7152, 0.0722)));
  vec3 duo = u_screen > 0.5 ? screen : bright;
  float tinted = mix(u_tintRange.x, u_tintRange.y, smoothstep(0.62, 1.0, v_t));
  color = vec4(mix(c, duo, tinted) * alpha, alpha);
}`;

const ROWS = 40;
const COLS = 40;

type Rect = { x: number; y: number; w: number; h: number };
type DrawStyle = {
  lead?: [number, number];
  spread?: number;
  radius?: number;
  tint?: string;
  tintAtStart?: number;
  tintAtEnd?: number;
  duotone?: "bright" | "screen";
  zoom?: number;
};
type Morph = {
  resize: (w: number, h: number) => void;
  clear: () => void;
  draw: (img: HTMLImageElement, from: Rect, to: Rect, progress: number, style?: DrawStyle) => void;
  dispose: () => void;
};

const hex = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function createMorph(canvas: HTMLCanvasElement): Morph | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const compile = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const points: number[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
      points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const count = points.length / 2;

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uni = {
    from: u("u_from"),
    to: u("u_to"),
    view: u("u_view"),
    progress: u("u_progress"),
    lead: u("u_lead"),
    spread: u("u_spread"),
    imageSize: u("u_imageSize"),
    radius: u("u_radius"),
    tint: u("u_tint"),
    tintRange: u("u_tintRange"),
    screen: u("u_screen"),
    zoom: u("u_zoom"),
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures = new Map<HTMLImageElement, WebGLTexture>();
  const texture = (img: HTMLImageElement) => {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;
    let tex = textures.get(img);
    if (!tex) {
      tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textures.set(img, tex);
    } else gl.bindTexture(gl.TEXTURE_2D, tex);
    return { w, h };
  };

  let view = { w: 1, h: 1 };
  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      view = { w: width, h: height };
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(img, from, to, progress, style = {}) {
      const size = texture(img);
      if (!size) return;
      const { lead = [1, -1], spread = 0.55, radius = 10, tint = "#000000", tintAtStart = 1, tintAtEnd = 0, duotone = "bright", zoom = 1 } = style;
      gl.uniform4f(uni.from, from.x, from.y, from.w, from.h);
      gl.uniform4f(uni.to, to.x, to.y, to.w, to.h);
      gl.uniform2f(uni.view, view.w, view.h);
      gl.uniform1f(uni.progress, progress);
      gl.uniform2f(uni.lead, lead[0], lead[1]);
      gl.uniform1f(uni.spread, spread);
      gl.uniform2f(uni.imageSize, size.w, size.h);
      gl.uniform1f(uni.radius, radius);
      gl.uniform3f(uni.tint, ...hex(tint));
      gl.uniform2f(uni.tintRange, tintAtStart, tintAtEnd);
      gl.uniform1f(uni.screen, duotone === "screen" ? 1 : 0);
      gl.uniform1f(uni.zoom, zoom);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      textures.clear();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

/* ── the viewer ────────────────────────────────────────────────────── */

const SETTINGS = { tint: "#000000", duration: 1.1, spread: 0.6 };
/** Tile corner radius, in px, so the plane leaves and lands with the tile's own shape. */
const RADIUS = 12;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const boxRect = (el: Element): Rect => {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height };
};
const leadFor = (r: Rect): [number, number] => [
  r.x + r.w / 2 < window.innerWidth / 2 ? 1 : -1,
  r.y + r.h / 2 < window.innerHeight / 2 ? 1 : -1,
];
const BTN =
  "grid size-11 place-items-center rounded-full bg-[#0c0c10] text-white transition-[transform,background-color,opacity] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#34343b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c0c10] active:scale-95";

type Props = { items: MorphItem[]; slot: (index: number) => HTMLElement | null };

const MorphViewer = forwardRef<MorphViewerHandle, Props>(function MorphViewer({ items, slot }, ref) {
  const [mounted, setMounted] = useState(false);
  const [openUI, setOpenUI] = useState(false);
  const [settled, setSettled] = useState(false);
  const [uiIndex, setUiIndex] = useState(0);
  const [hasGl, setHasGl] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const api = useRef<{ show: (i: number) => void }>({ show: () => {} });
  const ctl = useRef<{ step: (d: number) => void; hide: () => void }>({ step: () => {}, hide: () => {} });
  const swipe = useRef({ x: 0, y: 0, used: false });
  // latest props for the long-lived controller below
  const live = useRef({ items, slot });
  live.current = { items, slot };

  useEffect(() => setMounted(true), []);

  useImperativeHandle(ref, () => ({ open: (i: number) => api.current.show(i) }), []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    const backdrop = backdropRef.current;
    if (!canvas || !backdrop) return;

    const morph = createMorph(canvas);
    setHasGl(!!morph);
    const pictures = new Map<string, HTMLImageElement>();
    const picture = (i: number) => {
      const src = live.current.items[i].src;
      let img = pictures.get(src);
      if (!img) {
        img = new Image();
        img.decoding = "async";
        img.src = src;
        pictures.set(src, img);
      }
      return img;
    };
    const count = () => live.current.items.length;
    const zoomOf = (i: number) => live.current.items[i].zoom ?? 1;

    const fit = (i: number): Rect => {
      const img = picture(i);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const aspect = img.naturalWidth ? img.naturalWidth / img.naturalHeight : 4 / 3;
      const w = Math.min(vw - Math.max(32, vw * 0.12), (vh - Math.max(136, vh * 0.24)) * aspect);
      const h = w / aspect;
      return { x: (vw - w) / 2, y: (vh - h) / 2 - vh * 0.03, w, h };
    };

    const view = { mode: "closed" as "closed" | "opening" | "open" | "sliding" | "closing", index: 0, opened: 0, next: 0, dir: 1, queued: 0, p: 0, from: 0, target: 0, start: -1 };
    let frame = 0;
    let still = "";
    let reduced = false;
    let returnFocus: HTMLElement | null = null;
    const lenis = () => (window as Window & { __lenis?: Lenis }).__lenis;
    const rootEl = document.documentElement;

    const resize = () => morph?.resize(window.innerWidth, window.innerHeight);
    resize();
    window.addEventListener("resize", resize);

    const setSlotHidden = (i: number, hidden: boolean) => {
      const el = live.current.slot(i);
      if (el) el.style.visibility = hidden ? "hidden" : "";
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };

    const lock = () => {
      rootEl.style.paddingRight = `${window.innerWidth - rootEl.clientWidth}px`;
      rootEl.style.overflow = "hidden";
      lenis()?.stop();
    };
    const unlock = () => {
      rootEl.style.overflow = "";
      rootEl.style.paddingRight = "";
      lenis()?.start();
    };

    function show(i: number) {
      if (view.mode !== "closed" || i < 0 || i >= count()) return;
      Object.assign(view, { mode: "opening", index: i, opened: i, queued: 0, from: 0, target: 1, start: -1 });
      returnFocus = document.activeElement as HTMLElement | null;
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setUiIndex(i);
      setOpenUI(true);
      setSettled(false);
      setSlotHidden(i, true);
      lock();
      window.addEventListener("keydown", onKey);
      still = "";
      // the picture must be decoded before its first frame
      const img = picture(i);
      const go = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
        closeRef.current?.focus({ preventScroll: true });
      };
      if (img.complete && img.naturalWidth) go();
      else img.decode().then(go, go);
    }

    function step(dir: number) {
      if (view.mode === "sliding" || view.mode === "opening") view.queued = dir;
      if (view.mode !== "open") return;
      const next = (view.index + dir + count()) % count();
      picture(next);
      Object.assign(view, { mode: "sliding", next, dir, start: -1 });
      setUiIndex(next);
    }

    function hide() {
      if (view.mode === "sliding") view.index = view.next;
      else if (view.mode !== "open" && view.mode !== "opening") return;
      // the photo on screen goes home to its own tile
      setSlotHidden(view.opened, false);
      setSlotHidden(view.index, true);
      view.opened = view.index;
      Object.assign(view, { mode: "closing", queued: 0, from: view.p, target: 0, start: -1 });
      setSettled(false);
    }

    function finish() {
      morph?.clear();
      setSlotHidden(view.index, false);
      unlock();
      view.mode = "closed";
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      setOpenUI(false);
      backdrop!.style.opacity = "0";
      // focus the tile the photo landed in (it may differ from the one opened), else where it came from
      (live.current.slot(view.index) ?? returnFocus)?.focus({ preventScroll: true });
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const { duration, spread, tint } = SETTINGS;
      if (view.start < 0) view.start = now;

      if (view.mode === "opening" || view.mode === "closing") {
        const t = reduced ? 1 : clamp01((now - view.start) / (duration * 1000));
        view.p = view.from + (view.target - view.from) * t;
        const el = live.current.slot(view.index);
        const home = el ? boxRect(el) : fit(view.index);
        backdrop!.style.opacity = String(easeInOut(clamp01(view.p / 0.8)));
        if (morph) {
          morph.clear();
          // the tiles are in colour, so the photo leaves and lands in colour
          morph.draw(picture(view.index), home, fit(view.index), view.p, {
            tint,
            lead: leadFor(home),
            spread,
            radius: RADIUS,
            tintAtStart: 0,
            tintAtEnd: 0,
            duotone: "screen",
            zoom: zoomOf(view.index),
          });
        }
        still = "";
        if (t < 1) return;
        if (view.mode === "opening") {
          view.mode = "open";
          setSettled(true);
          const queued = view.queued;
          view.queued = 0;
          if (queued) step(queued);
          return;
        }
        finish();
        return;
      }

      if (view.mode === "sliding") {
        const t = reduced ? 1 : clamp01((now - view.start) / (duration * 750));
        const vw = window.innerWidth;
        const away = (r: Rect, side: number): Rect => ({ ...r, x: side > 0 ? vw + 24 : -r.w - 24 });
        const out = fit(view.index);
        const inn = fit(view.next);
        const style: DrawStyle = { tint, lead: [-view.dir, 0], spread: spread * 0.4, radius: RADIUS, duotone: "screen" };
        if (morph) {
          morph.clear();
          morph.draw(picture(view.index), out, away(out, -view.dir), t, { ...style, tintAtStart: 0, tintAtEnd: 1, zoom: zoomOf(view.index) });
          morph.draw(picture(view.next), away(inn, view.dir), inn, t, { ...style, tintAtStart: 1, tintAtEnd: 0, zoom: zoomOf(view.next) });
        }
        still = "";
        if (t < 1) return;
        view.index = view.next;
        view.mode = "open";
        const queued = view.queued;
        view.queued = 0;
        if (queued) step(queued);
        return;
      }

      const key = `${view.index}|${window.innerWidth}x${window.innerHeight}`;
      if (morph && key !== still) {
        const r = fit(view.index);
        morph.clear();
        morph.draw(picture(view.index), r, r, 1, { tint, radius: RADIUS, tintAtStart: 0, tintAtEnd: 0, zoom: zoomOf(view.index) });
        still = key;
      }
    }

    api.current = { show };
    ctl.current = { step, hide };

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey);
      if (view.mode !== "closed") unlock();
      morph?.dispose();
    };
  }, [mounted]);

  if (!mounted) return null;
  const it = items[uiIndex];
  const fallbackZoom = it.zoom ?? 1;

  return createPortal(
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[301] size-full ${openUI ? "" : "invisible"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-roledescription="carousel"
        aria-label={it.title ?? it.alt}
        hidden={!openUI}
        className="theme-light fixed inset-0 z-[300] touch-none"
        onPointerDown={(e) => Object.assign(swipe.current, { x: e.clientX, y: e.clientY, used: false })}
        onPointerUp={(e) => {
          const dx = e.clientX - swipe.current.x;
          const dy = e.clientY - swipe.current.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            swipe.current.used = true;
            ctl.current.step(dx < 0 ? 1 : -1);
          }
        }}
      >
        <button
          ref={backdropRef}
          type="button"
          aria-label="Close"
          tabIndex={-1}
          style={{ opacity: hasGl ? 0 : 1 }}
          onClick={() => {
            if (swipe.current.used) swipe.current.used = false;
            else ctl.current.hide();
          }}
          className="absolute inset-0 cursor-zoom-out bg-[rgba(244,243,240,0.92)] backdrop-blur-md"
        />
        {!hasGl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={it.src}
            alt={it.alt}
            style={{ transform: `scale(${fallbackZoom})` }}
            className="pointer-events-none absolute inset-x-[6vw] bottom-[18vh] top-[6vh] m-auto max-h-[76vh] rounded-[12px] object-contain"
          />
        )}
        <div
          className={`pointer-events-none absolute inset-x-[6vw] bottom-[3vh] z-[302] flex items-end justify-between gap-6 text-[#0c0c10] dark:text-fg transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
            settled || !hasGl ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <div key={uiIndex} className="mg-in min-w-0" style={{ animationDelay: "0.15s" }}>
            {it.title && (
              <p className="truncate font-urbanist text-[clamp(1.25rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em]">
                {it.title}
              </p>
            )}
            {it.caption && <p className="mt-1 truncate text-[14px] opacity-60">{it.caption}</p>}
          </div>
          <div className="pointer-events-auto flex shrink-0 items-center gap-2.5">
            <p aria-live="polite" className="mr-2 text-[14px] tabular-nums opacity-60">
              <span className="sr-only">Photo </span>
              {uiIndex + 1}
              <span aria-hidden="true"> / </span>
              <span className="sr-only"> of </span>
              {items.length}
            </p>
            <button type="button" aria-label="Previous photo" className={BTN} onClick={() => ctl.current.step(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            <button type="button" aria-label="Next photo" className={BTN} onClick={() => ctl.current.step(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={() => ctl.current.hide()}
          className={`absolute right-[4vw] top-[3vh] z-[302] h-10 rounded-full bg-[#0c0c10] px-4 text-[14px] font-medium text-white transition-[transform,background-color,opacity] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#34343b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c0c10] ${
            settled || !hasGl ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          Close
        </button>
      </div>
      <style>{`@keyframes mg-in{from{opacity:0;transform:translateY(8px)}}.mg-in{animation:mg-in .7s cubic-bezier(.19,1,.22,1) both}@media (prefers-reduced-motion:reduce){.mg-in{animation:none}}`}</style>
    </>,
    document.body,
  );
});

export default MorphViewer;
