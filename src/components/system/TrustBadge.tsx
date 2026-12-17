import Image from "next/image";
import { SiEnvato, SiUpwork } from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";
import { FcGoogle } from "react-icons/fc";
import { ArrowUpRight, BadgeCheck } from "lucide-react";

/**
 * A recognition badge as a pill (artwork or brand icon, title, line), shared
 * by "Our journey" and the footer. Links out only when a real https proof URL
 * is set. Only real badges belong here (CMS › Home › Our journey).
 */
export type Badge = { title: string; text?: string; href?: string };

/** Which recognised badge this is, from its words (so the CMS needs no extra field). */
type Kind = "clutch" | "openai" | "google" | "envato" | "upwork" | "other";
export const kindOf = (b: Badge): Kind => {
  const t = `${b.title} ${b.text ?? ""}`.toLowerCase();
  if (t.includes("clutch")) return "clutch";
  if (t.includes("openai")) return "openai";
  if (t.includes("google")) return "google";
  if (t.includes("envato")) return "envato";
  if (t.includes("upwork")) return "upwork";
  return "other";
};
/** Review platforms get the five stars the owner's badges show. */
const STARRED: Kind[] = ["google", "envato"];

export function BadgeVisual({ kind }: { kind: Kind }) {
  if (kind === "clutch")
    // the official Clutch award artwork supplied by the owner
    return <Image src="/media/badges/clutch-top-software-developers-auckland-2026.png" alt="" width={60} height={64} style={{ width: 30, height: 32 }} className="shrink-0 object-contain" />;
  const icon =
    kind === "openai" ? <RiOpenaiFill size={16} className="text-fg" aria-hidden />
    : kind === "google" ? <FcGoogle size={16} aria-hidden />
    : kind === "envato" ? <SiEnvato size={14} className="text-[#81b441]" aria-hidden />
    : kind === "upwork" ? <SiUpwork size={14} className="text-[#14a800]" aria-hidden />
    : <BadgeCheck size={15} strokeWidth={2} className="text-brand" aria-hidden />;
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-card">{icon}</span>;
}

export default function TrustBadge({ b }: { b: Badge }) {
  const kind = kindOf(b);
  const proof = b.href?.startsWith("https://");
  const inner = (
    <>
      <BadgeVisual kind={kind} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block whitespace-nowrap font-urbanist text-[13px] font-semibold leading-tight text-content">{b.title}</span>
        {(b.text || STARRED.includes(kind)) && (
          <span className="mt-0.5 flex items-center gap-x-1.5 whitespace-nowrap font-urbanist text-[11.5px] leading-tight text-content-muted">
            {STARRED.includes(kind) && (
              <span aria-label="Five stars" className="text-[10px] tracking-[0.04em] text-[#f5a524]">
                ★★★★★
              </span>
            )}
            {b.text}
          </span>
        )}
      </span>
      {proof && <ArrowUpRight size={15} strokeWidth={2} aria-hidden className="shrink-0 text-content-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
    </>
  );
  const cls = "group inline-flex items-center gap-2.5 rounded-full border border-border bg-card/80 py-1.5 pl-1.5 pr-4 shadow-[0_1px_2px_rgba(11,15,25,0.04)] backdrop-blur-sm";
  return proof ? (
    <a
      href={b.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${b.title}${b.text ? `, ${b.text}` : ""} (opens the source)`}
      className={`${cls} transition-[border-color,box-shadow] sm:hover:border-border-strong sm:hover:shadow-[0_10px_24px_-14px_rgba(11,15,25,0.3)]`}
    >
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}


/** The source named under an award card. */
const SOURCE: Record<Kind, string> = { clutch: "Clutch", openai: "OpenAI", google: "Google", envato: "Envato Market", upwork: "Upwork", other: "" };

/**
 * The same badge as an award card: large artwork on top, then the title and
 * where it comes from. Used in a row on "Our journey".
 */
export function BadgeCard({ b }: { b: Badge }) {
  const kind = kindOf(b);
  const proof = b.href?.startsWith("https://");
  const Icon = { openai: RiOpenaiFill, google: FcGoogle, envato: SiEnvato, upwork: SiUpwork, other: BadgeCheck, clutch: BadgeCheck }[kind];
  const tint = { openai: "text-fg", google: "", envato: "text-[#81b441]", upwork: "text-[#14a800]", other: "text-brand", clutch: "" }[kind];
  const line = b.text || SOURCE[kind];
  const inner = (
    <>
      <span className="grid h-11 place-items-center sm:h-[88px]">
        {kind === "clutch" ? (
          <Image src="/media/badges/clutch-top-software-developers-auckland-2026.png" alt="" width={164} height={176} className="h-11 w-auto object-contain sm:h-[88px]" />
        ) : (
          <span className="grid size-11 place-items-center rounded-full border border-border bg-surface-soft sm:size-[72px]">
            <Icon className={`size-5 sm:size-8 ${tint}`} aria-hidden />
          </span>
        )}
      </span>
      <span className="mt-2 block text-balance font-urbanist text-[11px] font-semibold leading-tight sm:mt-4 sm:text-[15px] sm:font-bold sm:leading-snug text-content">{b.title}</span>
      {STARRED.includes(kind) && (
        <span aria-label="Five stars" className="mt-1.5 hidden text-[12px] leading-none tracking-[0.08em] text-[#f5a524] sm:block">
          ★★★★★
        </span>
      )}
      {line && <span className="mt-1.5 hidden font-urbanist text-[13px] leading-snug text-content-muted sm:block">{line}</span>}
    </>
  );
  const cls = "flex h-full w-full flex-col items-center rounded-2xl border border-border bg-card text-center max-sm:border-0 max-sm:bg-transparent max-sm:p-0 sm:px-5 sm:py-7";
  return proof ? (
    <a
      href={b.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${b.title}${line ? `, ${line}` : ""} (opens the source)`}
      className={`${cls} transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[0_10px_24px_-14px_rgba(11,15,25,0.3)]`}
    >
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
