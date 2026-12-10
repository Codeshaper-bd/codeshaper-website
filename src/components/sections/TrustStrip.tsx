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
type Client = { name: string; industry: string; icon?: IconType | (() => React.ReactElement); color?: string; size?: number; nudge?: number; img?: string; w?: number; nw?: number; h?: number; wordmark?: boolean; textmark?: string };

/**
 * The clients with the logos the owner supplied (26 Nov 2026), each a full
 * wordmark: `nw` is the file's natural width (every file is 128px tall) and
 * `h` the height it shows at, tuned so the marks weigh the same side by side.
 * They stay the fallback for the CMS list (matched by name).
 */
const logo = (name: string, industry: string, file: string, nw: number, h = 28): Client => ({ name, industry, img: `/media/clients/logo-${file}.png`, nw, h, wordmark: true });

/** Shrinks every supplied logo together (owner asked for them a little smaller, 26 Nov 2026). */
const LOGO_SCALE = 0.8;

const ROWS: Client[][] = [
  [
    logo("Desh Group", "Conglomerate", "desh-group", 584, 30),
    logo("Microsoft", "Technology", "microsoft", 604),
    logo("Quality Feeds Limited", "Agro & food", "quality-feeds", 756, 30),
    logo("Q Hotel Dhaka", "Hospitality", "q-hotel-dhaka", 724, 28),
    logo("Elite Capital Group", "FinTech", "elite-capital", 536, 34),
    logo("Essentialist", "Travel", "essentialist", 1080, 20),
    logo("Webflow", "SaaS", "webflow", 764, 26),
    logo("Lexa Shield", "Security", "lexa-shield", 712, 30),
  ],
  [
    logo("Shinest Group", "Apparel", "shinest", 728, 28),
    logo("Fiverr", "Marketplace", "fiverr", 428, 26),
    logo("Quinta dos Vales", "Hospitality", "quinta-dos-vales", 1004, 24),
    logo("Envato", "Marketplace", "envato", 560, 28),
    logo("DTech Corporation", "Technology", "dtech", 340, 40),
    logo("MYTH LIFESTYLE", "Fashion", "myth", 280, 38),
    logo("Upwork", "Marketplace", "upwork", 412, 30),
  ],
  [
    logo("Framer", "Design tools", "framer", 476, 26),
    logo("Fennec", "eCommerce", "fennec", 776, 26),
    logo("Super Oil Refinery", "Energy", "super-oil-refinery", 1212, 26),
    logo("Astrica Trading", "Trading", "astrica", 668, 34),
    logo("Regray Stone", "Real estate", "regray-stone", 1000, 22),
    logo("Banizo", "SaaS", "banizo", 532, 30),
  ],
];

/**
 * The strip: CMS › Settings › Clients and figures › Clients, in that order (owner, 25 Nov 2026).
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

const TINTS = {
  violet: "bg-[#f1eeff] text-[#4b3fb8] border-[#5b4fd6]/15", // technology, SaaS, design
  blue: "bg-[#eaf3fd] text-[#1d5f9e] border-[#1b78cc]/15", // finance, security
  peach: "bg-[#fff1e8] text-[#a4471a] border-[#f08a3e]/20", // hospitality, travel
  pink: "bg-[#fdeef5] text-[#a8326b] border-[#e96aa8]/20", // commerce, marketplace, fashion
  amber: "bg-[#fdf5e3] text-[#8a5a0b] border-[#f2a048]/20", // trading, real estate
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

function Wordmark({ name, industry, icon: Icon, color, size = 20, nudge = 0, img, w, nw, h, wordmark, textmark }: Client) {
  const hasLogo = Boolean(Icon || img);
  return (
    <li title={`${name} (${industry})`} className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl py-2 pl-2.5 pr-3 sm:gap-3 sm:py-2.5 sm:pl-3 sm:pr-3.5 transition-transform duration-300 hover:-translate-y-0.5">
      {img ? (
        nw && h ? (
        <Image src={img} alt="" width={nw} height={128} style={{ width: Math.round((h * LOGO_SCALE * nw) / 128), height: Math.round(h * LOGO_SCALE) }} className="shrink-0 object-contain" />
      ) : (
        <Image src={img} alt="" width={(w ?? 32) * 2} height={wordmark ? 64 : 56} style={{ width: w, height: wordmark ? 32 : 28 }} className="shrink-0 object-contain" />
      )
      ) : Icon ? (
        <span className="grid h-7 shrink-0 place-items-center" style={{ color, minWidth: 28, transform: nudge ? `translateY(${nudge}px)` : undefined }}>
          <Icon aria-hidden size={size} />
        </span>
      ) : null}
      {textmark && (
        <span className="text-[15px] font-extrabold uppercase tracking-[0.02em]" style={{ color: textmark, fontFamily: "var(--font-hero), sans-serif" }}>
          {name}
        </span>
      )}
      {!wordmark && !textmark && (
        <span className={`text-[14px] font-semibold tracking-[-0.01em] sm:text-[17px] ${hasLogo ? "text-[#0b0f19]" : "text-[#4b5263]"}`}>{name}</span>
      )}
    </li>
  );
}

// never more than three lines (owner, 10 Dec 2026): 7 across on desktop, 5 on tablets, 3 on phones; later clients drop off on small screens
const THREE_LINES = [
  "mx-auto mt-8 grid grid-cols-3 items-center justify-items-center gap-x-2 gap-y-3 sm:grid-cols-5 lg:grid-cols-[repeat(7,auto)] lg:justify-between lg:gap-y-5",
  "[&>li]:[zoom:0.66] sm:[&>li]:[zoom:0.74] lg:[&>li]:[zoom:0.66] xl:[&>li]:[zoom:0.82]",
  "[&>li:nth-child(n+10)]:hidden sm:[&>li:nth-child(n+10)]:flex sm:[&>li:nth-child(n+16)]:hidden lg:[&>li:nth-child(n+16)]:flex lg:[&>li:nth-child(n+22)]:hidden",
].join(" ");

/** `compact`: the same strip right under another page's hero: less air, smaller heading, at most three lines of logos. `bare`: those three lines alone, no heading or country line (/industries). */
export default function TrustStrip({ copy, compact = false, bare = false }: { copy?: CopyOf<"trustStrip">; compact?: boolean; bare?: boolean }) {
  const c = homeCopy("trustStrip", copy);
  const countries = COUNTRIES_SERVED;
  return (
    <section
      aria-labelledby={bare ? undefined : "clients-heading"}
      aria-label={bare ? "Clients" : undefined}
      className={`theme-light relative overflow-clip font-urbanist ${bare ? "bg-light-surface py-8 lg:py-10 [&_ul]:mt-0" : compact ? "bg-light-surface py-10 lg:py-14" : "bg-gradient-to-b from-white to-light-surface py-16 lg:py-24"}`}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {!bare && <Reveal>
          <h2
            id="clients-heading"
            className={`mx-auto max-w-[34ch] text-balance text-center font-semibold leading-snug tracking-[-0.01em] text-ink ${compact ? "text-[24px] sm:text-[30px]" : "text-[48px]"}`}
          >
            {c.title} <span className="text-ink-dim">{c.titleDim}</span>
          </h2>
        </Reveal>}

        <Reveal delay={100}>
          {/* every client at once, static (owner: no moving carousel); rows wrap and stay centred */}
          <ul aria-label="Clients" className={compact || bare ? THREE_LINES : "mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-16 sm:gap-y-8 lg:mt-12"}>
            {CLIENTS.map((c) => (
              <Wordmark key={c.name} {...c} />
            ))}
          </ul>
        </Reveal>

        {!bare && <Reveal delay={160}>
          <p className="mx-auto mt-8 flex w-fit max-w-full items-center gap-2 rounded-full border border-[#0b0f19]/[0.07] bg-white/70 px-3.5 py-1.5 text-center text-[12.5px] font-medium text-ink-dim lg:mt-10">
            <Globe2 size={14} aria-hidden className="shrink-0 text-[#5b4fd6]" />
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
