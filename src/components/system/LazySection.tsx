"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent } from "react";

/**
 * A homepage section whose CODE loads on approach, not at page load.
 *
 * LazyHydrate defers the hydration work; this also defers the download: each
 * section below the first screen is its own chunk (dynamic import), fetched
 * only when it comes within `rootMargin` of the viewport. Its icon libraries
 * (react-icons in Services and Tech Stack), physics, canvases and data come
 * with it, so none of that is downloaded, parsed or run during the first load.
 *
 *  · Server: the section renders in full (React.lazy resolves during SSR),
 *    so the HTML is complete, readable and indexable.
 *  · Client, at load: the wrapper keeps that server HTML as-is (an empty
 *    dangerouslySetInnerHTML with suppressHydrationWarning) without loading
 *    or hydrating the section.
 *  · Client, on approach: it starts the download and, while the chunk
 *    arrives, shows the same server HTML as the Suspense fallback, so the
 *    section never blinks; then the live section takes over.
 *
 * The page passes a name (a server component cannot pass functions) and,
 * optionally, the section's words from the CMS as plain data.
 */
const LOADERS = {
  servicesBento: () => import("@/components/sections/services-grid/HomeServices"),
  humanAiFlow: () => import("@/components/sections/human-ai-flow/HumanAiFlow"),
  industries: () => import("@/components/sections/Industries"),
  caseStudies: () => import("@/components/sections/CaseStudiesFeatured"),
  testimonials: () => import("@/components/sections/Testimonials"),
  engagementModels: () => import("@/components/sections/EngagementModels"),
  techStack: () => import("@/components/sections/TechStack"),
  aboutStudio: () => import("@/components/sections/AboutStudio"),
  faq: () => import("@/components/sections/FAQ"),
  impactWorkflow: () => import("@/components/sections/ImpactWorkflow"),
  atAGlance: () => import("@/components/sections/AtAGlance"),
  leadership: () => import("@/components/sections/Leadership"),
// eslint-disable-next-line @typescript-eslint/no-explicit-any
} satisfies Record<string, () => Promise<{ default: ComponentType<any> }>>;

export type SectionName = keyof typeof LOADERS;

const SECTIONS = Object.fromEntries(Object.entries(LOADERS).map(([name, load]) => [name, lazy(load)])) as unknown as Record<
  SectionName,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  LazyExoticComponent<ComponentType<any>>
>;

/**
 * While a section is still asleep, the browser may skip its style, layout
 * and paint entirely when it is off screen (content-visibility: auto), with
 * a placeholder height. Removed as soon as the section wakes, so no
 * containment applies once it is live (sticky, pins and overflow behave as
 * normal). Cuts the first load's layout work on long pages.
 */
const DORMANT = { contentVisibility: "auto", containIntrinsicSize: "auto 1000px" } as const;
/** Sections whose real height is far from the 1000px placeholder (Tools pins for 3 screens): skipping is not worth the jump when they first render. */
const ALWAYS_LAID_OUT = new Set<string>(["techStack"]);

/**
 * techStack pins for 3 screens and its chunk is heavy (58 icons + physics):
 * wake it from much further out, and without waiting for a first interaction,
 * so it is mounted and animating before the visitor reaches it, and a hard
 * reload parked on the section starts the story instead of sitting on the
 * server fallback.
 * servicesBento sits just under the first screen and has buttons (the expand
 * icons): asleep, a visitor's first click on one would be lost.
 */
const EARLY_WAKE = new Set<string>(["techStack", "servicesBento"]);
const EARLY_ROOT_MARGIN = "2500px 0px";

/**
 * `placeholder` (a height class) makes the section client-only: the server
 * sends just an empty box of about its height instead of the section's HTML,
 * so phones download, parse and lay out far less on the first load. The
 * section renders when it comes near, like any other here. For sections whose
 * words matter little to search (reviews, tools, engagement models; owner's
 * choice, performance audit 15 Dec 2026).
 */
export default function LazySection({
  name,
  props,
  rootMargin,
  placeholder,
}: {
  name: SectionName;
  props?: Record<string, unknown>;
  rootMargin?: string;
  placeholder?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // server: render the section; client: start dormant (keep the server HTML)
  const [awake, setAwake] = useState(() => typeof window === "undefined");
  const serverHtml = useRef("");
  const margin = rootMargin ?? (EARLY_WAKE.has(name) ? EARLY_ROOT_MARGIN : "800px 0px");

  useEffect(() => {
    if (awake) return;
    const el = ref.current;
    if (!el) return;
    let done = false;
    const wake = () => {
      if (done) return;
      done = true;
      serverHtml.current = el.innerHTML; // shown while the chunk downloads
      setAwake(true);
    };
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && wake(), { rootMargin: margin });
    // Watch only once the visitor interacts (scroll, touch, key, pointer):
    // nothing wakes during the page load itself, and they still wake 800px
    // before they come into view. Early-wake sections observe immediately.
    const ARM = ["scroll", "wheel", "touchstart", "pointerdown", "pointermove", "keydown"] as const;
    let armed = false;
    const arm = () => {
      if (armed) return;
      armed = true;
      ARM.forEach((ev) => window.removeEventListener(ev, arm));
      io.observe(el);
    };
    if (EARLY_WAKE.has(name)) {
      io.observe(el);
    } else {
      ARM.forEach((ev) => window.addEventListener(ev, arm, { passive: true }));
    }
    const onFocus = () => wake();
    el.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      ARM.forEach((ev) => window.removeEventListener(ev, arm));
      el.removeEventListener("focusin", onFocus);
    };
  }, [awake, margin, name]);

  const dormant = ALWAYS_LAID_OUT.has(name) ? undefined : DORMANT;
  if (placeholder && (!awake || typeof window === "undefined")) {
    return <div ref={ref} className={placeholder} aria-hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
  }
  if (!awake) return <div ref={ref} style={dormant} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
  const Section = SECTIONS[name];
  return (
    <div ref={ref} style={typeof window === "undefined" ? dormant : undefined}>
      <Suspense fallback={serverHtml.current ? <div dangerouslySetInnerHTML={{ __html: serverHtml.current }} /> : placeholder ? <div className={placeholder} /> : null}>
        <Section {...props} />
      </Suspense>
    </div>
  );
}
