import { Globe2 } from "lucide-react";
import type { IconType } from "react-icons";
import Image from "next/image";
import Reveal from "@/components/system/Reveal";
import { COUNTRIES_SERVED } from "@/lib/facts";
import { SITE } from "@/lib/siteSettings";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";

/**
 * Clients strip, between the hero and Services: three rows of monochrome
 * wordmarks (reference: "Trusted by 350+ global brands" grids), each with a
 * small industry tag, so a visitor sees the spread of sectors at a glance.
 *
 *  · Background blends from the hero's white frame into the warm
 *    light-surface that frames Services, so there's no hard band between them.
 *  · Rows drift slowly, alternating direction and speed; hover pauses a row;
 *    static under reduced motion (globals.css). Edges fade out with a mask.
 *  · The five clients with a public mark show it (react-icons); the rest
 *    are name-only until real SVG logos are supplied.
 *  · Screen readers get one plain list (name + industry); the moving rows
 *    are decorative duplicates.
 *  · The country line reuses the globe's data (servedCountries.ts).
 *
 * `industry` marked // CHECK was inferred from the company name; confirm it.
 */
/**
 * A client: a real logo where one is confirmed (brand icon, or an image the
 * owner supplied / the client publishes in public/media/clients), otherwise
 * the name alone. Never an invented mark. `wordmark`: the logo already
 * spells the name, so the name is not repeated.
 */
type Client = { name: string; industry: string; icon?: IconType | (() => React.ReactElement); color?: string; size?: number; nudge?: number; img?: string; w?: number; nw?: number; wordmark?: boolean; textmark?: string };

/**
 * The clients with the logos the owner supplied (26 Nov 2026), each a full
 * wordmark: `nw` is the file's natural width (every file is 128px tall).
 * They stay the fallback for the CMS list (matched by name).
 */
const logo = (name: string, industry: string, file: string, nw: number): Client => ({ name, industry, img: `/media/clients/logo-${file}.png`, nw, wordmark: true });

/** Every logo shows at this height (owner, 10 Dec 2026). */
const LOGO_HEIGHT = 18;

const ROWS: Client[][] = [
  [
    logo("Desh Group", "Conglomerate", "desh-group", 584),
    logo("Microsoft", "Technology", "microsoft", 604),
    logo("Quality Feeds Limited", "Agro & food", "quality-feeds", 756),
    logo("Q Hotel Dhaka", "Hospitality", "q-hotel-dhaka", 724),
    logo("Elite Capital Group", "FinTech", "elite-capital", 536),
    logo("Essentialist", "Travel", "essentialist", 1080),
    logo("Webflow", "SaaS", "webflow", 764),
    logo("Lexa Shield", "Security", "lexa-shield", 712),
  ],
  [
    logo("Shinest Group", "Apparel", "shinest", 728),
    logo("Fiverr", "Marketplace", "fiverr", 428),
    logo("Quinta dos Vales", "Hospitality", "quinta-dos-vales", 1004),
    logo("Envato", "Marketplace", "envato", 560),
    logo("DTech Corporation", "Technology", "dtech", 340),
    logo("MYTH LIFESTYLE", "Fashion", "myth", 280),
    logo("Upwork", "Marketplace", "upwork", 412),
  ],
  [
    logo("Framer", "Design tools", "framer", 476),
    logo("Fennec", "eCommerce", "fennec", 776),
    logo("Super Oil Refinery", "Energy", "super-oil-refinery", 1212),
    logo("Astrica Trading", "Trading", "astrica", 668),
    logo("Regray Stone", "Real estate", "regray-stone", 1000),
    logo("Banizo", "SaaS", "banizo", 532),
  ],
];

/**
 * The strip: CMS › Settings › Clients and figures › Clients, shown alphabetically by name (owner, 10 Dec 2026).
 * A client without its own logo keeps the built-in mark of the same name, else shows the name.
 */
const BUILT = new Map(ROWS.flat().map((c) => [c.name.toLowerCase(), c]));
const CLIENTS: Client[] = SITE.proof?.clients?.length
  ? SITE.proof.clients.map((c) => {
      const b = BUILT.get(c.name.toLowerCase());
      if (c.logo) return { name: c.name, industry: c.industry ?? b?.industry ?? "", img: c.logo, w: c.width ?? 32, wordmark: c.wordmark };
      return b ? { ...b, name: c.name, industry: c.industry ?? b.industry } : { name: c.name, industry: c.industry ?? "" };
    })
  : ROWS.flat();

const SORTED_CLIENTS = [...CLIENTS].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

/** Desktop rows, as in the owner's reference: 5 / 6 / 6 / 4. Clients added later go in further rows of 6. */
const ROW_SIZES = [5, 6, 6, 4];
const CLIENT_ROWS: Client[][] = [];
for (let start = 0; start < SORTED_CLIENTS.length; start += CLIENT_ROWS[CLIENT_ROWS.length - 1].length) {
  CLIENT_ROWS.push(SORTED_CLIENTS.slice(start, start + (ROW_SIZES[CLIENT_ROWS.length] ?? 6)));
}

/** Phones on the homepage (owner, 15 Dec 2026): the same clients in three sliding rows, alternating direction. */
const MOBILE_ROWS: Client[][] = [0, 1, 2].map((r) => SORTED_CLIENTS.filter((_, i) => i % 3 === r));
const MOBILE_SPEEDS = ["48s", "56s", "52s"];

const TINTS = {
  violet: "bg-[#f1eeff] dark:bg-surface-soft text-[#4b3fb8] dark:text-[#867dcf] border-[#5b4fd6]/15", // technology, SaaS, design
  blue: "bg-[#eaf3fd] dark:bg-surface-soft text-[#1d5f9e] dark:text-[#5b8bb9] border-[#1b78cc]/15", // finance, security
  peach: "bg-[#fff1e8] dark:bg-[#fff1e8]/12 text-[#a4471a] dark:text-[#bb7553] border-[#f08a3e]/20", // hospitality, travel
  pink: "bg-[#fdeef5] dark:bg-surface-soft text-[#a8326b] dark:text-[#c27097] border-[#e96aa8]/20", // commerce, marketplace, fashion
  amber: "bg-[#fdf5e3] dark:bg-[#fdf5e3]/12 text-[#8a5a0b] dark:text-[#a78348] border-[#f2a048]/20", // trading, real estate
} as const;

const INDUSTRY_TINT: Record<string, keyof typeof TINTS> = {
  Technology: "violet",
  SaaS: "violet",
  "Design tools": "violet",
  FinTech: "blue",
  Security: "blue",
  Hospitality: "peach",
  Travel: "peach",
  eCommerce: "pink",
  Marketplace: "pink",
  Fashion: "pink",
  Trading: "amber",
  Conglomerate: "blue",
  "Agro & food": "amber",
  Apparel: "pink",
  Energy: "amber",
  "Real estate": "amber",
};

function Wordmark({ name, industry, icon: Icon, color, size = 20, nudge = 0, img, w, nw, wordmark, textmark }: Client) {
  const hasLogo = Boolean(Icon || img);
  return (
    <li title={`${name} (${industry})`} className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl py-1 pl-2.5 pr-3 max-sm:[zoom:0.85] sm:h-[50px] sm:py-2 sm:gap-3 sm:pl-3 sm:pr-3.5 opacity-45 brightness-0 dark:opacity-55 dark:invert transition-[filter,opacity] duration-300 hover:opacity-100 hover:brightness-100 dark:hover:invert-0">
      {img ? (
        nw ? (
        <Image src={img} alt="" width={Math.round((LOGO_HEIGHT * nw) / 128)} height={LOGO_HEIGHT} style={{ width: Math.round((LOGO_HEIGHT * nw) / 128), height: LOGO_HEIGHT }} className="shrink-0 object-contain" />
      ) : (
        <Image src={img} alt="" width={(w ?? 32) * 2} height={LOGO_HEIGHT * 2} style={{ width: w, height: LOGO_HEIGHT }} className="shrink-0 object-contain" />
      )
      ) : Icon ? (
        <span className="grid h-7 shrink-0 place-items-center" style={{ color, minWidth: 28, transform: nudge ? `translateY(${nudge}px)` : undefined }}>
          <Icon aria-hidden size={size} />
        </span>
      ) : null}
      {textmark && (
        <span className="text-[15px] font-extrabold uppercase tracking-[0.02em]" style={{ color: textmark, fontFamily: "var(--font-body), sans-serif" }}>
          {name}
        </span>
      )}
      {!wordmark && !textmark && (
        <span className={`text-[14px] font-semibold tracking-[-0.01em] sm:text-[17px] ${hasLogo ? "text-fg" : "text-[#4b5263] dark:text-content-muted"}`}>{name}</span>
      )}
    </li>
  );
}

/** `compact`: tighter spacing (industry pages). `bare`: the logos only (industries list). `noCountries`: hides the "Clients in N countries" pill (service pages). `noTitle`: hides the heading. `marquee`: one row sliding slowly (service pages); still rows under reduced motion. */
export default function TrustStrip({ copy, compact, bare, noCountries, noTitle, marquee }: { copy?: CopyOf<"trustStrip">; compact?: boolean; bare?: boolean; noCountries?: boolean; noTitle?: boolean; marquee?: boolean }) {
  const titled = !bare && !noTitle;
  // every strip that is not already a marquee slides in three rows (opposite directions) on phones;
  // industry, service and list pages too (owner, 15 Dec 2026)
  const phoneRows = !marquee;
  const c = homeCopy("trustStrip", copy);
  const countries = COUNTRIES_SERVED;
  return (
    <section
      aria-labelledby={titled ? "clients-heading" : undefined}
      aria-label={titled ? undefined : "Clients"}
      className={`theme-light relative overflow-clip font-urbanist ${bare ? "bg-light-surface py-5 sm:py-8 lg:py-10" : compact ? `bg-light-surface ${titled ? "py-8 sm:py-10 lg:py-14" : "py-4 sm:py-5 lg:py-6"}` : "bg-gradient-to-b from-card to-light-surface pb-6 pt-6 sm:pb-10 lg:py-24"}`}
    >
      <div className="relative mx-auto max-w-7xl px-7 sm:px-6 lg:px-10">
        {titled && <Reveal>
          <h2
            id="clients-heading"
            className="mx-auto max-w-none text-balance text-center text-[22px] font-semibold leading-snug tracking-[-0.01em] text-ink"
          >
            {c.title}{" "}
            {/* the smallest phones (<375px, owner 15 Dec 2026): both halves flow together, so the title takes three lines, not four */}
            <span className="block text-ink-dim max-[374px]:inline">{c.titleDim}</span>
          </h2>
        </Reveal>}

        <Reveal delay={100}>
          {marquee && (
            // owner, 13 Dec 2026: on service pages the logos slide slowly in one row (pauses on hover)
            <div className={`overflow-hidden motion-reduce:hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] ${titled ? "mt-8 lg:mt-12" : ""}`}>
              <div className="marquee-track flex w-max" style={{ animationDuration: "90s" }}>
                {[0, 1].map((copyIndex) => (
                  <ul key={copyIndex} aria-hidden={copyIndex === 1 || undefined} aria-label={copyIndex === 0 ? "Clients" : undefined} className="flex shrink-0 items-center gap-x-8 pr-8 sm:gap-x-11 sm:pr-11">
                    {SORTED_CLIENTS.map((c) => (
                      <Wordmark key={c.name} {...c} />
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          )}
          {phoneRows && (
            // homepage on phones/tablets (owner, 15 Dec 2026): three rows sliding in opposite directions, pausing on touch/hover
            <div aria-hidden className={`-mx-4 space-y-3.5 sm:-mx-6 sm:space-y-5 lg:hidden motion-reduce:hidden ${titled ? "mt-6 sm:mt-10" : ""}`}>
              {MOBILE_ROWS.map((row, r) => (
                <div key={r} className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
                  <div className={`marquee-track flex w-max ${r % 2 ? "marquee-reverse" : ""}`} style={{ animationDuration: MOBILE_SPEEDS[r] }}>
                    {[0, 1].map((copyIndex) => (
                      <ul key={copyIndex} className="flex shrink-0 items-center gap-x-6 pr-6">
                        {row.map((c) => (
                          <Wordmark key={c.name} {...c} />
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* every client at once, static (owner: no moving carousel); set rows on wide screens, free wrapping below.
              With phoneRows this is the desktop view, and the list screen readers get on phones too (visually hidden there). */}
          <div className={`mx-auto max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-11 xl:flex-col ${titled ? "mt-8 lg:mt-12" : ""} ${marquee ? "hidden motion-reduce:flex" : phoneRows ? "max-lg:sr-only motion-reduce:max-lg:not-sr-only flex" : "flex"}`}>
            {CLIENT_ROWS.map((row, i) => (
              <ul key={row[0].name} aria-label={`Clients, row ${i + 1}`} className="contents xl:flex xl:items-center xl:justify-center xl:gap-x-11">
                {row.map((c) => (
                  <Wordmark key={c.name} {...c} />
                ))}
              </ul>
            ))}
          </div>
        </Reveal>

        {/* phones: hidden (owner, 15 Dec 2026); the hero already says "60+ countries" */}
        {!bare && !noCountries && <Reveal delay={160} className="max-sm:hidden">
          <p className={`mx-auto ${phoneRows ? "mt-11" : "mt-8"} flex w-fit max-w-full items-center gap-2 rounded-full border border-fg/[0.07] bg-card/70 px-3.5 py-1.5 text-center text-[12.5px] font-medium text-ink-dim lg:mt-10`}>
            <Globe2 size={14} aria-hidden className="shrink-0 text-[#5b4fd6] dark:text-[#847be0]" />
            <span>
              Clients in <span className="font-semibold text-ink">{countries} countries</span>
              <span className="hidden sm:inline"> across the Americas, Europe, the Middle East, Africa and Asia-Pacific</span>
            </span>
          </p>
        </Reveal>}
      </div>
    </section>
  );
}
