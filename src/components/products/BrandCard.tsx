import { ArrowUpRight } from "lucide-react";
import type { BrandEntry } from "@/lib/products";

/**
 * One product on /products, presented as its own brand: its number, mark and
 * name, one line, its proof as chips, then its real screen sitting on a solid
 * shape in its own colour. No border: a flat #FAFAFA card on white (owner,
 * 10 Dec 2026). The whole card opens the product's own site. `wide` puts the
 * words beside the screen.
 */
export default function BrandCard({ brand: b, index, wide = false }: { brand: BrandEntry; index: number; wide?: boolean }) {
  const host = b.site.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  // proof where there is a real figure, otherwise what it is made of
  const chips = b.stats.length ? b.stats.map((s) => `${s.value} ${s.label.charAt(0).toLowerCase()}${s.label.slice(1)}`) : (b.tags ?? []);
  const screen = b.image && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={b.image} alt={`The ${b.title} website`} loading={wide ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover object-left-top" />
  );
  return (
    <a
      href={b.site}
      target="_blank"
      rel="noopener"
      aria-label={`${b.title}: visit ${host} (opens in a new tab)`}
      className={`group flex h-full flex-col overflow-hidden rounded-[20px] bg-[#fafafa] outline-none transition-colors duration-300 hover:bg-[#f6f6f6] focus-visible:ring-2 focus-visible:ring-aurora-violet/50 ${wide ? "lg:grid lg:min-h-[500px] lg:grid-cols-[5fr_7fr]" : ""}`}
    >
      <div className={`flex flex-1 flex-col p-7 sm:p-10 ${wide ? "lg:pr-4" : ""}`}>
        <div className="flex items-center justify-between gap-4">
          <span aria-hidden className="font-urbanist text-[14px] font-bold tabular-nums text-[#6f6f76]">{String(index + 1).padStart(2, "0")}</span>
          {b.stage && <span className="rounded-md bg-[#fdf2d8] px-2 py-1 font-urbanist text-[11px] font-semibold text-[#8a5a0b]">{b.stage}</span>}
        </div>

        <h2 className={`mt-5 flex items-center gap-3 font-urbanist font-extrabold tracking-[-0.03em] text-ink ${wide ? "text-[40px]" : "text-[32px]"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {b.mark && <img src={b.mark} alt="" width={40} height={40} loading="lazy" className={`rounded-lg object-contain ${wide ? "h-10 w-10" : "h-8 w-8"}`} />}
          {b.title}
        </h2>
        <p className="mt-1 font-urbanist text-[13px] font-semibold text-ink-dim">{b.kind}</p>

        <div className={wide ? "mt-8 lg:mt-auto lg:pt-10" : "mt-5"}>
          {b.line && <p className="max-w-[34ch] text-pretty font-urbanist text-[18px] leading-snug text-ink">{b.line}</p>}
          {chips.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {chips.map((c, i) => (
                <li
                  key={c}
                  className="rounded-md px-3.5 py-2 font-urbanist text-[14px] font-semibold text-ink"
                  // the first chip carries the product's colour
                  style={{ background: i === 0 ? `color-mix(in srgb, ${b.accent} 16%, white)` : "#efeff0" }}
                >
                  {c}
                </li>
              ))}
            </ul>
          )}
          <span className="mt-7 inline-flex items-center gap-2 font-urbanist text-[14px] font-bold text-ink">
            {host}
            <ArrowUpRight size={16} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>

      {screen &&
        (wide ? (
          // a long pill running off the right edge, the screen overlapping it
          <div className="relative h-[280px] sm:h-[360px] lg:h-auto">
            <span aria-hidden className="absolute left-4 right-0 top-0 h-[62%] rounded-l-full lg:top-12 lg:h-[56%]" style={{ background: b.accent }} />
            <span aria-hidden className="absolute bottom-0 right-0 h-[38%] w-[45%] rounded-tl-[40px]" style={{ background: `color-mix(in srgb, ${b.accent} 28%, white)` }} />
            <div className="absolute -bottom-2 left-8 right-6 top-10 overflow-hidden rounded-t-xl bg-white shadow-[0_30px_60px_-24px_rgba(11,15,25,0.35)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 lg:left-20 lg:right-12 lg:top-28">
              {screen}
            </div>
          </div>
        ) : (
          // a rounded block of colour with the screen rising out of its foot
          <div className="relative mx-5 mb-5 h-[240px] overflow-hidden rounded-[32px] sm:mx-8 sm:mb-8 sm:h-[300px]" style={{ background: b.accent }}>
            <span aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/20" />
            <div className="absolute -bottom-2 left-6 right-6 top-8 overflow-hidden rounded-t-xl bg-white shadow-[0_24px_48px_-18px_rgba(11,15,25,0.4)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 sm:left-10 sm:right-10 sm:top-10">
              {screen}
            </div>
          </div>
        ))}
    </a>
  );
}
