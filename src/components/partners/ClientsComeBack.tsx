import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import { REAL_REVIEWS } from "@/data/reviews";
import { CASES_IN_ORDER } from "@/lib/caseStudies";

/**
 * S7 "Your reputation, protected" (owner, 14 Dec 2026): a partner puts their name on an
 * introduction, so the proof is clients who came back. Real reviews only, word for word;
 * the words that say they returned are highlighted. Below: the real case studies.
 */
const PICKS: { name: string; mark: string }[] = [
  { name: "Godwin Temisa", mark: "This should be the 7th time" },
  { name: "Sydney Liu", mark: "a few times now" },
  { name: "Daan Debie", mark: "the second time" },
  { name: "Lavi Hendin", mark: "Been going back to them a bunch now" },
];

const QUOTES = PICKS.map((p) => ({ ...p, review: REAL_REVIEWS.find((r) => r.real && r.name === p.name) })).filter(
  (q): q is typeof q & { review: NonNullable<typeof q.review> } => !!q.review && q.review.quote.includes(q.mark),
);

const isStock = (src?: string) => !src || src.startsWith("https://picsum.photos/");
const WORK = CASES_IN_ORDER.map((c) => ({ ...c, thumb: !isStock(c.image) ? c.image : c.poster })).filter((c) => !isStock(c.thumb));

function Quote({ text, mark }: { text: string; mark: string }) {
  const [a, b] = text.split(mark);
  return (
    <>
      {a}
      <mark className="rounded bg-brand-soft px-0.5 text-ink [box-decoration-break:clone]">{mark}</mark>
      {b}
    </>
  );
}

export default function ClientsComeBack() {
  if (QUOTES.length < 2) return null;
  return (
    <div className="bg-light-surface px-3 sm:px-4">
      <section aria-labelledby="comeback-heading" className="theme-light relative isolate overflow-hidden rounded-section bg-canvas py-16 lg:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_100%_0%,rgba(207,200,255,0.35),transparent_70%),radial-gradient(45%_55%_at_0%_100%,rgba(255,207,178,0.3),transparent_70%)] night:opacity-40" />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-10">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <SectionEyebrow>Your reputation, protected</SectionEyebrow>
            <SectionTitle id="comeback-heading" className="max-w-md">
              Clients come back. Yours will too.
            </SectionTitle>
            <p className="mt-5 max-w-md font-urbanist text-[16.5px] leading-relaxed text-ink-dim">
              Your name is on every introduction. These are real clients, in their own words, who came back to us again and again.
            </p>

            {WORK.length > 0 && (
              <div className="mt-9">
                <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">See the work</p>
                <ul className="mt-3 space-y-2">
                  {WORK.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/case-studies/${c.slug}`} className="group flex items-center gap-3 rounded-2xl border border-hairline-light bg-canvas/80 p-2 pr-4 backdrop-blur transition-colors hover:border-fg/[0.16]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.thumb} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-xl object-cover object-top" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-urbanist text-[14px] font-bold text-ink">{c.project}</span>
                          <span className="block truncate font-urbanist text-[12px] text-ink-dim">{c.industry}</span>
                        </span>
                        <ArrowUpRight size={15} className="text-ink-faint transition-colors group-hover:text-ink" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href="/reviews" className="mt-6 inline-flex items-center gap-2 font-urbanist text-[14px] font-semibold text-ink hover:text-brand-text">
              All client reviews <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {QUOTES.map((q, i) => (
              <Reveal key={q.name} delay={i * 90} className={i % 2 === 1 ? "sm:mt-10" : ""}>
                <figure className="flex h-full flex-col rounded-3xl border border-hairline-light bg-canvas/90 p-6 shadow-[0_1px_2px_rgba(11,15,25,0.04),0_30px_60px_-40px_rgba(11,15,25,0.35)] backdrop-blur sm:p-7">
                  <span aria-hidden className="font-urbanist text-[44px] font-bold leading-none text-brand/40">“</span>
                  <blockquote className="mt-1 flex-1 font-urbanist text-[15.5px] leading-relaxed text-ink-mid">
                    <Quote text={q.review.quote} mark={q.mark} />
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-hairline-light pt-5">
                    {q.review.photo && <Image src={q.review.photo} alt="" width={80} height={80} className="h-10 w-10 rounded-full object-cover" />}
                    <span className="leading-tight">
                      <span className="block font-urbanist text-[14px] font-bold text-ink">{q.review.name}</span>
                      <span className="block font-urbanist text-[12.5px] text-ink-dim">{[q.review.role, q.review.company].filter(Boolean).join(", ")}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
