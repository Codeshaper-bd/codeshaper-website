import { ArrowUpRight, Briefcase, Calculator, Package, ShoppingCart, UsersRound, type LucideIcon } from "lucide-react";
import type { IconType } from "react-icons";
import { SiNextdotjs, SiTailwindcss, SiWordpress } from "react-icons/si";
import type { BrandEntry } from "@/lib/products";

/**
 * How each mark sits in its app icon: a bare shape is shown white on a
 * squircle in the product's colour; a "tile" mark already has its own
 * background and fills the squircle as it is.
 */
const TILE_MARKS = new Set(["viteerp", "dashcode", "cs size chart"]);
/** Marks on white with soft corners: the colour behind them would show at the corners, so they sit on white. */
const WHITE_TILES = new Set(["dashcode"]);
/** A product without a mark gets a glyph for what it is, never a letter tile. */
const FALLBACK_GLYPH: Record<string, LucideIcon> = { clientbees: UsersRound };

/** An icon for each tag the line-up uses; anything else gets a dot in the product colour. */
const TAG_ICON: Record<string, { icon: IconType | LucideIcon; color?: string }> = {
  "next.js": { icon: SiNextdotjs },
  "tailwind css": { icon: SiTailwindcss, color: "#38bdf8" },
  "on wordpress.org": { icon: SiWordpress, color: "#21759b" },
  inventory: { icon: Package },
  "point of sale": { icon: ShoppingCart },
  accounting: { icon: Calculator },
  "for agencies": { icon: Briefcase },
};

/**
 * One product on /products (owner's reference design, 13 Dec 2026): app icon,
 * kind pill and name, the site as a pill top right, one line, tags with icons
 * (or its real figures), then its real screen framed on an inset panel washed
 * in the product's colour. The whole card opens the product's own site.
 * `wide` puts the words beside the screen. No hover effect.
 */
export default function BrandCard({ brand: b, wide = false }: { brand: BrandEntry; wide?: boolean }) {
  const host = b.site.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  const key = b.title.toLowerCase();
  const tile = TILE_MARKS.has(key);
  const Glyph = FALLBACK_GLYPH[key];
  // readable in both themes: the product colour pulled toward the text colour
  const accentText = `color-mix(in srgb, ${b.accent} 72%, var(--color-fg))`;

  return (
    <a
      href={b.site}
      target="_blank"
      rel="noopener"
      aria-label={`${b.title}: visit ${host} (opens in a new tab)`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[16px] border border-fg/[0.08] bg-card p-2.5 shadow-[0_24px_60px_-36px_rgba(11,15,25,0.16),0_2px_6px_-2px_rgba(11,15,25,0.03)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg ${wide ? "lg:grid lg:grid-cols-[5fr_7fr] lg:gap-2.5" : ""}`}
    >
      <div className="flex flex-1 flex-col px-4 pb-6 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-4">
            {/* the app icon */}
            <span
              className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[18px] h-[60px] w-[60px]`}
              style={{ "--a": b.accent, background: WHITE_TILES.has(key) ? "#ffffff" : `linear-gradient(145deg, color-mix(in srgb, ${b.accent} 78%, white), ${b.accent} 55%, color-mix(in srgb, ${b.accent} 80%, black))` } as React.CSSProperties}
            >
              {b.mark ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={b.mark}
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  className={tile ? "h-full w-full object-cover" : "h-[52%] w-[52%] object-contain [filter:brightness(0)_invert(1)]"}
                />
              ) : Glyph ? (
                <Glyph aria-hidden size={30} strokeWidth={2} className="text-white" />
              ) : null}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-[3px] font-urbanist text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{ background: `color-mix(in srgb, ${b.accent} 13%, transparent)`, color: accentText }}
                >
                  {b.kind}
                </span>
              </div>
              <h2 className={`mt-1.5 truncate font-urbanist font-semibold leading-tight tracking-[-0.03em] text-ink text-[28px] sm:text-[32px]`}>{b.title}</h2>
            </div>
          </div>

          {/* the site, as plain text top right (on the large card it sits on the screen panel) */}
          {!wide && (
          <span className="flex shrink-0 items-center gap-1.5 font-urbanist text-[14px] font-medium text-ink group/site transition-colors duration-300 hover:text-brand-text">
            Visit now
            <ArrowUpRight aria-hidden size={16} strokeWidth={2} className="shrink-0 transition-transform duration-300 group-hover/site:-translate-y-0.5 group-hover/site:translate-x-0.5" />
          </span>
          )}
        </div>

        {/* the line and tags sit at the foot of the words, just above the screen */}
        <div className="mt-auto pt-10">
        {b.line && <p className="max-w-[46ch] text-pretty font-urbanist text-[18px] leading-relaxed text-fg-2">{b.line}</p>}

        {/* its real figures where there are any, otherwise what it is made of */}
        {b.stats.length > 0 ? (
          <dl className="mt-5 flex flex-wrap gap-2.5">
            {b.stats.map((s) => (
              <div key={s.label} className="flex flex-row-reverse items-baseline gap-2 rounded-full border border-fg/[0.08] bg-card px-4 py-2">
                <dt className="font-urbanist text-[13px] text-ink-dim">{s.label}</dt>
                <dd className="font-urbanist text-[16px] font-bold tabular-nums text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          b.tags && (
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {b.tags.map((t) => {
                const ti = TAG_ICON[t.toLowerCase()];
                const Icon = ti?.icon;
                return (
                  <li key={t} className="flex items-center gap-2 rounded-full border border-fg/[0.08] bg-card px-4 py-2 font-urbanist text-[14px] font-medium text-ink">
                    {Icon ? <Icon aria-hidden size={16} style={{ color: ti.color ?? accentText }} /> : <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: b.accent }} />}
                    {t}
                  </li>
                );
              })}
            </ul>
          )
        )}

        </div>
      </div>

      {/* the real screen, framed, on an inset panel washed in the product's colour */}
      {b.image && (
        <div
          className={`relative overflow-hidden rounded-[10px] px-[9%] pt-8 sm:pt-10 ${wide ? "h-[280px] sm:h-[340px] lg:h-auto lg:min-h-[400px] lg:px-[7%] lg:pt-12" : "h-[260px] sm:h-[300px]"}`}
          style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${b.accent} 16%, var(--color-card)), color-mix(in srgb, ${b.accent} 7%, var(--color-card)))` }}
        >
          {wide && (
            <span className="absolute right-4 top-3.5 z-10 flex items-center gap-1.5 font-urbanist text-[14px] font-medium text-ink group/site transition-colors duration-300 hover:text-brand-text sm:right-5">
              Visit now
              <ArrowUpRight aria-hidden size={16} strokeWidth={2} className="shrink-0 transition-transform duration-300 group-hover/site:-translate-y-0.5 group-hover/site:translate-x-0.5" />
            </span>
          )}
          {/* a faint grid, like a design canvas */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage: "linear-gradient(to right, color-mix(in srgb, var(--color-fg) 5%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-fg) 5%, transparent) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 80%)",
            }}
          />
          <div className="relative h-full rounded-t-[18px] border border-b-0 border-white/70 bg-white/45 p-1.5 pb-0 shadow-[0_24px_50px_-24px_rgba(11,15,25,0.22)] dark:border-white/10 dark:bg-white/5">
            <div className="relative h-full overflow-hidden rounded-t-[13px] bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.image}
                alt={`The ${b.title} website`}
                loading={wide ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full origin-top object-cover object-left-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
          </div>
        </div>
      )}
    </a>
  );
}
