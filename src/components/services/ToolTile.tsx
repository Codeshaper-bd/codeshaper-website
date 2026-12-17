import type { IconType } from "react-icons";
import { RiOpenaiFill } from "react-icons/ri";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";
import {
  SiAnthropic, SiDocker, SiFigma, SiFramer, SiGithubactions, SiGoogleanalytics, SiGooglesearchconsole, SiHuggingface, SiKubernetes,
  SiLangchain, SiLaravel, SiModelcontextprotocol, SiMysql, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPrisma, SiPython, SiReact,
  SiRedis, SiShopify, SiStripe, SiTailwindcss, SiTypescript, SiVercel, SiWebflow, SiWoocommerce, SiWordpress,
} from "react-icons/si";
import {
  Blocks, Boxes, Brain, Cable, Database, FileText, KeyRound, LineChart, Network, Plug, ScrollText, Server, Timer, Workflow, Wrench, type LucideIcon,
} from "lucide-react";

/**
 * A tool's real brand mark (react-icons / Simple Icons), in its brand colour.
 * `null` colour: a black mark, drawn in the text colour so it flips in the dark theme.
 */
const BRANDS: Record<string, { icon: IconType; color: string | null }> = {
  openai: { icon: RiOpenaiFill, color: null },
  anthropic: { icon: SiAnthropic, color: null },
  python: { icon: SiPython, color: "#3776AB" },
  langchain: { icon: SiLangchain, color: null },
  mcp: { icon: SiModelcontextprotocol, color: null },
  postgresql: { icon: SiPostgresql, color: "#4169E1" },
  docker: { icon: SiDocker, color: "#2496ED" },
  react: { icon: SiReact, color: "#149ECA" },
  "next.js": { icon: SiNextdotjs, color: null },
  typescript: { icon: SiTypescript, color: "#3178C6" },
  "node.js": { icon: SiNodedotjs, color: "#5FA04E" },
  laravel: { icon: SiLaravel, color: "#FF2D20" },
  mysql: { icon: SiMysql, color: "#4479A1" },
  aws: { icon: FaAws, color: "#FF9900" },
  azure: { icon: VscAzure, color: "#0078D4" },
  kubernetes: { icon: SiKubernetes, color: "#326CE5" },
  figma: { icon: SiFigma, color: "#F24E1E" },
  framer: { icon: SiFramer, color: null },
  "tailwind css": { icon: SiTailwindcss, color: "#06B6D4" },
  shopify: { icon: SiShopify, color: "#7AB55C" },
  woocommerce: { icon: SiWoocommerce, color: "#96588A" },
  wordpress: { icon: SiWordpress, color: "#21759B" },
  webflow: { icon: SiWebflow, color: "#146EF5" },
  "google analytics": { icon: SiGoogleanalytics, color: "#E37400" },
  "search console": { icon: SiGooglesearchconsole, color: "#458CF5" },
  redis: { icon: SiRedis, color: "#FF4438" },
  prisma: { icon: SiPrisma, color: null },
  stripe: { icon: SiStripe, color: "#635BFF" },
  vercel: { icon: SiVercel, color: null },
  "github actions": { icon: SiGithubactions, color: "#2088FF" },
  "hugging face": { icon: SiHuggingface, color: "#FFB000" },
};

/** No brand (a practice, not a product): a plain line icon picked from the words. */
const GENERIC: [RegExp, LucideIcon][] = [
  [/model/i, Brain],
  [/vector|embedding/i, Boxes],
  [/document|chunk|index/i, FileText],
  [/database|data\b|sql/i, Database],
  [/workflow|automation/i, Workflow],
  [/orchestrat|agent/i, Network],
  [/webhook|schedul/i, Timer],
  [/api/i, Plug],
  [/connector|crm|helpdesk/i, Cable],
  [/auth|permission/i, KeyRound],
  [/log|evaluat/i, ScrollText],
  [/rag|search/i, LineChart],
  [/server|cloud|host/i, Server],
  [/component|ui/i, Blocks],
];

export function toolIcon(name: string) {
  const brand = BRANDS[name.trim().toLowerCase()];
  if (brand) return { brand: true as const, ...brand };
  return { brand: false as const, icon: GENERIC.find(([re]) => re.test(name))?.[1] ?? Wrench };
}

/** One tool: its mark in a square, the name, and the category it serves. */
export default function ToolTile({ name, category }: { name: string; category?: string }) {
  const t = toolIcon(name);
  const Mark = t.icon;
  // phones: icon on top, then name and category, two to a row (owner, 15 Dec 2026)
  return (
    <div className="flex h-full flex-col items-center gap-2.5 rounded-xl text-center sm:text-left border border-hairline-light bg-light-raised px-2 py-3 transition-colors duration-300 hover:border-aurora-violet/40 sm:flex-row sm:items-center sm:gap-4 sm:rounded-2xl sm:p-4 lg:p-5">
      <span
        aria-hidden
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-hairline-light max-sm:[&_svg]:size-5 sm:h-12 sm:w-12 sm:rounded-xl ${t.brand ? "bg-light-raised" : "bg-light-surface text-ink-dim"} ${t.brand && !t.color ? "text-ink" : ""}`}
        style={t.brand && t.color ? { color: t.color } : undefined}
      >
        <Mark size={t.brand ? 26 : 22} strokeWidth={t.brand ? undefined : 1.75} />
      </span>
      <span className="min-w-0">
        <span className="block font-urbanist text-[12.5px] font-semibold leading-tight text-ink sm:text-[15px] sm:leading-snug">{name}</span>
        {category && <span className="mt-0.5 block font-urbanist text-[12px] leading-snug text-ink-dim sm:text-[12.5px]">{category}</span>}
      </span>
    </div>
  );
}
