import { ArrowUpRight } from "lucide-react";
import type { BrandEntry } from "@/lib/products";

/**
 * One product on /products, presented as its own brand: mark and name, one
 * line, its proof, then its real screen in a browser frame on a faint wash of
 * its colour. The whole card opens the product's own site (owner delegated,
 * 10 Dec 2026). `wide` puts the words beside the screen. Every card has the
 * same rows in the same places, so neighbours line up.
 */
export default function BrandCard({ brand: b, wide = false }: { brand: BrandEntry; wide?: boolean }) {
  const host = b.site.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  return (
    <a
      href={b.site}
      target="_blank"
      rel="noopener"
      aria-label={`${b.title}: visit ${host} (opens in a new tab)`}
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-[#0b0f19]/[0.09] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#0b0f19]/25 hover:shadow-[0_24px_48px_-32px_rgba(11,15,25,0.35)] ${wide ? "lg:grid lg:grid-cols-[5fr_7fr]" : ""}`}
    >
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-dim">{b.kind}</p>
          {b.stage && <span className="rounded border border-[#8a5a0b]/25 bg-[#fdf6e6] px-2 py-0.5 font-urbanist text-[11px] font-semibold text-[#8a5a0b]">{b.stage}</span>}
        </div>

        <h2 className={`mt-6 flex items-center gap-3 font-urbanist font-bold tracking-[-0.025em] text-ink ${wide ? "text-[32px]" : "text-[24px]"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {b.mark && <img src={b.mark} alt="" width={32} height={32} loading="lazy" className="h-8 w-8 rounded-md object-contain" />}
          {b.title}
        </h2>
        {b.line && <p className={`mt-3 max-w-[40ch] text-pretty leading-relaxed text-ink-dim ${wide ? "text-[17px]" : "text-[15px]"}`}>{b.line}</p>}

        <div className="mt-auto pt-8">
          {/* proof where there is a real figure, otherwise what it is made of */}
          <div className="flex min-h-[52px] items-end">
            {b.stats.length > 0 ? (
              <dl className="flex divide-x divide-[#0b0f19]/10">
                {b.stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse px-5 first:pl-0">
                    <dt className="mt-1 font-urbanist text-[12.5px] leading-snug text-ink-dim">{s.label}</dt>
                    <dd className="font-urbanist text-[24px] font-bold leading-none tabular-nums tracking-[-0.02em] text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              b.tags && <p className="font-urbanist text-[13px] font-medium text-ink-dim">{b.tags.join("  ·  ")}</p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#0b0f19]/[0.09] pt-4">
            <span className="truncate font-urbanist text-[13.5px] font-semibold text-ink">{host}</span>
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#0b0f19]/10 text-ink transition-colors duration-300 group-hover:border-[#0b0f19] group-hover:bg-[#0b0f19] group-hover:text-white">
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </div>

      {b.image && (
        <div
          className={`relative border-[#0b0f19]/[0.07] pl-6 pt-6 sm:pl-8 sm:pt-8 ${wide ? "h-[260px] border-t sm:h-[340px] lg:h-auto lg:min-h-[440px] lg:border-l lg:border-t-0 lg:pl-12 lg:pt-12" : "h-[260px] border-t pr-6 sm:h-[300px] sm:pr-8"}`}
          style={{ background: `color-mix(in srgb, ${b.accent} 7%, #f7f7f5)` }}
        >
          <div className={`flex h-full flex-col overflow-hidden rounded-t-lg border border-b-0 border-[#0b0f19]/10 bg-white shadow-[0_18px_40px_-22px_rgba(11,15,25,0.3)] ${wide ? "rounded-tr-none border-r-0" : ""}`}>
            <div aria-hidden className="flex h-7 shrink-0 items-center gap-1.5 border-b border-[#0b0f19]/[0.08] px-3">
              {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#0b0f19]/15" />)}
              <span className="ml-3 truncate font-urbanist text-[11px] font-medium text-ink-dim">{host}</span>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.image}
                alt={`The ${b.title} website`}
                loading={wide ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover object-left-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]"
              />
            </div>
          </div>
        </div>
      )}
    </a>
  );
}
