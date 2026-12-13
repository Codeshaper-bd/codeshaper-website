"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import { fetchPage, type PageInfo } from "@/lib/ai/pageContext";
import { openAi, resumeAi, useAi } from "./store";

/**
 * PROTOTYPE (Phase 06): the way into the consultation from a page that has context. A quiet block at the end of
 * the page's own content: nothing floats, nothing pops up. The homepage has the hero's box instead.
 */
export default function AiEntry() {
  const path = usePathname();
  const { open, handoff } = useAi();
  const [page, setPage] = useState<PageInfo | null>(null);

  useEffect(() => {
    let gone = false;
    setPage(null);
    if (path !== "/") void fetchPage(path).then((p) => !gone && setPage(p));
    return () => {
      gone = true;
    };
  }, [path]);

  const resume = !!handoff && !open;
  if (path === "/" || (!page && !resume)) return null;
  const ask = (text: string) => openAi("text", text);
  return (
    <section aria-labelledby="ai-entry" data-ai-entry className="theme-light border-t border-border bg-surface px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-3xl">
        <h2 id="ai-entry" className="text-balance font-urbanist text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-content">
          {page ? `Questions about ${page.title}?` : "Your consultation is still open"}
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-content-muted">Ask our AI consultant ({process.env.NODE_ENV === "production" ? "beta" : "prototype"}). It can be wrong, and a person is one step away.</p>
        {page && (
          <ul aria-label="Suggested questions" className="mt-4 border-t border-border">
            {page.questions.map((q) => (
              <li key={q} className="border-b border-border">
                <button type="button" onClick={() => ask(q)} className="group flex min-h-11 w-full items-center justify-between gap-3 py-1.5 text-left font-urbanist text-[14.5px] font-semibold text-content">
                  {q}
                  <ArrowUpRight size={14} aria-hidden className="shrink-0 text-content-muted group-hover:text-brand" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={() => (resume ? resumeAi() : ask(""))} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-content px-4 font-urbanist text-[14px] font-semibold text-surface">
          <MessageSquareText size={15} aria-hidden />
          {resume ? "Resume your consultation" : "Ask your own question"}
        </button>
      </div>
    </section>
  );
}
