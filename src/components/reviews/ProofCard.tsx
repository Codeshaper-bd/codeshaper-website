import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { SiEnvato } from "react-icons/si";
import { kindOf, type Badge } from "@/components/system/TrustBadge";

/**
 * /reviews hero: where else clients and platforms vouch for us, side by side.
 * An item becomes a link once its badge has a real https address
 * (CMS › Home › Our journey).
 */
function Visual({ badge }: { badge: Badge }) {
  const kind = kindOf(badge);
  if (kind === "clutch")
    // the official Clutch award artwork supplied by the owner
    return <Image src="/media/badges/clutch-top-software-developers-auckland-2026.png" alt="" width={208} height={224} className="h-[92px] w-auto sm:h-[112px]" />;
  return (
    <span className="grid h-[76px] w-[76px] place-items-center rounded-full border border-[#0b0f19]/10 bg-white sm:h-[92px] sm:w-[92px]">
      {kind === "google" ? <FcGoogle size={40} aria-hidden /> : <SiEnvato size={36} className="text-[#81b441]" aria-hidden />}
    </span>
  );
}

export default function ProofCard({ badges }: { badges: Badge[] }) {
  return (
    <div className="w-full shrink-0 lg:w-auto">
      <h2 className="sr-only">Also recognised on</h2>
      <ul className="flex justify-center gap-3 lg:justify-end">
        {badges.map((b) => {
          const link = b.href?.startsWith("https://");
          const inner = (
            <>
              <span className={`grid h-[92px] place-items-center sm:h-[112px] ${link ? "transition-[translate] duration-300 group-hover:-translate-y-1" : ""}`}>
                <Visual badge={b} />
              </span>
              <span className="mt-3 block text-balance text-[13.5px] font-semibold leading-tight text-ink">
                {b.title}
                {link && <ArrowUpRight size={13} aria-hidden className="ml-0.5 inline text-ink-dim" />}
              </span>
              {b.text && <span className="mt-1 block text-balance text-[12px] leading-tight text-ink-dim">{b.text}</span>}
            </>
          );
          const cls = "flex flex-col items-center text-center font-urbanist";
          return (
            <li key={b.title} className="min-w-0 flex-1 sm:w-[156px] sm:flex-none lg:w-[112px] xl:w-[156px]">
              {link ? (
                <a href={b.href} target="_blank" rel="noopener noreferrer" className={`group ${cls}`}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
