/**
 * The page being read. The browser sends only its address; the CMS decides what, if anything, that address
 * is, and answers with a title and suggested questions. Pure, no imports.
 */
export const PAGE_PATH = /^\/(?!\/)[A-Za-z0-9/_-]{0,180}$/;
export const PAGE_KINDS = ["home", "service", "industry", "case_study", "product", "post"] as const;
export type PageInfo = { kind: (typeof PAGE_KINDS)[number]; path: string; title: string; questions: string[] };

export const pagePath = (v: unknown): string | undefined => (typeof v === "string" && PAGE_PATH.test(v) ? v : undefined);

const short = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;

/** Null: no context. A shape that does not fit is no context either. */
export function parsePage(v: unknown): PageInfo | null {
  const o = v as Record<string, unknown> | null;
  if (!o || typeof o !== "object" || !(PAGE_KINDS as readonly unknown[]).includes(o.kind) || !pagePath(o.path) || !short(o.title, 130)) return null;
  const questions = Array.isArray(o.questions) ? o.questions.filter((q): q is string => short(q, 160)).slice(0, 4) : [];
  return questions.length ? { kind: o.kind as PageInfo["kind"], path: o.path as string, title: o.title, questions } : null;
}

export async function fetchPage(path: string, call: typeof fetch = (...a) => fetch(...a)): Promise<PageInfo | null> {
  if (!pagePath(path)) return null;
  try {
    const r = await call("/api/ai/context", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ page: path }), credentials: "same-origin", cache: "no-store" });
    const page = r.ok ? parsePage((await r.json())?.context) : null;
    // an answer about another address is not about this page
    return page && page.path === (path.replace(/\/+$/, "") || "/") ? page : null;
  } catch {
    return null;
  }
}
