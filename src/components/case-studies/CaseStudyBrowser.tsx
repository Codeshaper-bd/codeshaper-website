"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { CaseStudy } from "@/lib/caseStudies";
import { CASE_STUDY_INDUSTRIES } from "@/lib/caseStudies";
import CaseStudyCard, { type Reviewer } from "./CaseStudyCard";
import ListSelect from "@/components/system/ListSelect";
import CaseStudyDialogBody from "@/components/sections/CaseStudyDialogBody";

/** Two columns of six per page: a grid of equals, no lone card on a row (was 1 lead + 1 card per page). */
const PAGE_SIZE = 7;
/** Search earns its place once there is a library to search. */
const SEARCH_FROM = 9;

/** Real client faces and one line of rating, shown at the left of the bar (all from real data, see the page). */
export type Proof = {
  faces: { name: string; photo: string }[];
  line: string;
  note: string;
};

export default function CaseStudyBrowser({
  stories,
  reviewers = {},
  proof,
}: {
  stories: CaseStudy[];
  reviewers?: Record<string, Reviewer>;
  proof?: Proof;
}) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return stories.filter((s) => {
      if (industry && s.industry !== industry) return false;
      if (q) {
        const haystack =
          `${s.project} ${s.headline} ${s.summary} ${s.industry} ${s.services.join(" ")} ${s.tech.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [stories, industry, q]);

  // quick view: the same pop-up as the homepage case studies (native <dialog>: Esc, focus trap)
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openSlug) {
      if (!d.open) d.showModal();
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      document.body.style.overflow = "hidden";
    } else if (d.open) {
      d.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [openSlug]);
  const closeQuick = useCallback(() => setOpenSlug(null), []);
  const onBackdrop = (ev: MouseEvent<HTMLDivElement>) => {
    if (ev.target === ev.currentTarget) closeQuick();
  };
  const quick = openSlug ? stories.find((x) => x.slug === openSlug) : undefined;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (clampedPage - 1) * PAGE_SIZE,
    clampedPage * PAGE_SIZE,
  );

  const featured = clampedPage === 1 ? pageItems[0] : undefined;
  const rest = clampedPage === 1 ? pageItems.slice(1) : pageItems;

  const hasActiveFilters = industry !== null || q.length > 0;
  const resetAll = () => {
    setQuery("");
    setIndustry(null);
    setPage(1);
  };

  return (
    <div className="bg-light-surface">
      <section
        id="browse"
        className="relative overflow-hidden bg-light-surface py-10 lg:py-14"
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "url(/media/hex-pattern-tile.svg)",
            backgroundSize: "112px 194px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <h2 id="browse-heading" className="sr-only">
            All case studies
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {proof && (
              <Link
                href="/reviews"
                className="group mr-auto flex items-center gap-3.5 rounded-full py-1 pr-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aurora-violet"
              >
                <span aria-hidden className="flex -space-x-2.5">
                  {proof.faces.map((f) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={f.photo}
                      src={f.photo}
                      alt=""
                      width={40}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-canvas"
                    />
                  ))}
                </span>
                <span className="leading-tight">
                  <span className="flex items-center gap-2 font-urbanist text-[14.5px] font-semibold text-ink">
                    <span
                      aria-hidden
                      className="text-[13px] tracking-[0.08em] text-[#f5a524]"
                    >
                      ★★★★★
                    </span>
                    <span className="sr-only">Five stars: </span>
                    {proof.line}
                  </span>
                  <span className="mt-0.5 block font-urbanist text-[13px] text-ink-dim underline-offset-4 group-hover:underline">
                    {proof.note}
                  </span>
                </span>
              </Link>
            )}

            {stories.length >= SEARCH_FROM && (
              <div className="relative min-w-0 flex-1 basis-56 sm:max-w-sm sm:flex-none sm:basis-80">
                <Search
                  size={17}
                  strokeWidth={1.75}
                  aria-hidden
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  type="search"
                  aria-label="Search case studies"
                  placeholder="Search"
                  className="h-11 w-full rounded-full border border-fg/[0.12] bg-card pl-11 pr-11 font-urbanist text-[14.5px] text-ink shadow-[0_1px_1px_rgba(11,15,25,0.04),0_2px_5px_-2px_rgba(11,15,25,0.06)] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#6b7183] hover:border-fg/[0.2] focus:border-[#615fff] focus:shadow-[0_0_0_3px_rgba(97,95,255,0.2),0_1px_1px_rgba(11,15,25,0.04)] dark:placeholder:text-content-muted focus-visible:outline-none! [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-faint transition-colors hover:bg-fg/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-aurora-violet"
                  >
                    <X size={15} strokeWidth={1.75} />
                  </button>
                )}
              </div>
            )}

            <div className="w-full min-[480px]:w-56 sm:w-60">
              <ListSelect
                bare
                name="industry"
                label="Filter by industry"
                placeholder="Industry"
                value={industry ?? ""}
                onChange={(v) => {
                  setIndustry(v || null);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All industries" },
                  ...CASE_STUDY_INDUSTRIES.map((i) => ({
                    value: i,
                    label: i,
                  })),
                ]}
              />
            </div>
          </div>

          <p aria-live="polite" className="sr-only">
            {hasActiveFilters
              ? `Showing ${filtered.length} of ${stories.length} projects`
              : `${stories.length} projects`}
          </p>

          <div className="mt-2">
            {pageItems.length > 0 ? (
              <div className="mt-8 space-y-6">
                {featured && (
                  <CaseStudyCard
                    story={featured}
                    reviewer={reviewers[featured.slug]}
                    featured
                    onQuickView={() => setOpenSlug(featured.slug)}
                  />
                )}
                {rest.length > 0 && (
                  <div className="grid gap-6 md:grid-cols-2">
                    {rest.map((s) => (
                      <CaseStudyCard
                        key={s.slug}
                        story={s}
                        reviewer={reviewers[s.slug]}
                        onQuickView={() => setOpenSlug(s.slug)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-hairline-light py-16 text-center">
                <p className="font-urbanist text-sm text-ink-dim">
                  No case studies match those filters yet.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-3 font-urbanist text-sm font-semibold text-aurora-violet"
                >
                  Clear filters
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={clampedPage === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-light text-ink-dim transition-colors hover:border-ink-faint hover:text-ink disabled:opacity-30"
                >
                  <ChevronLeft size={16} strokeWidth={1.75} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPage(n)}
                      aria-current={n === clampedPage ? "page" : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-full font-urbanist text-[13px] font-semibold transition-colors ${
                        n === clampedPage
                          ? "bg-ink text-canvas"
                          : "text-ink-dim hover:bg-light-raised"
                      }`}
                    >
                      {n}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={clampedPage === totalPages}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-light text-ink-dim transition-colors hover:border-ink-faint hover:text-ink disabled:opacity-30"
                >
                  <ChevronRight size={16} strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        onClose={closeQuick}
        aria-labelledby={quick ? "case-dialog-title" : undefined}
        className="svc-dialog fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0"
      >
        {quick && (
          <div
            data-lenis-prevent
            onClick={onBackdrop}
            className="theme-light h-full overflow-y-auto overscroll-contain p-2 sm:p-3"
          >
            <div className="svc-dialog-panel">
              <CaseStudyDialogBody
                cs={quick}
                accent={quick.accent}
                onClose={closeQuick}
              />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
