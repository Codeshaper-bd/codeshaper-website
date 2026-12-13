import Image from "next/image";
import { SiWhatsapp } from "react-icons/si";
import { founderBy } from "@/lib/founders";
import { contactChannels } from "@/lib/publishedContact";

/**
 * Beside the /industries contact form (owner, 10 Dec 2026): a founder's quote
 * and a WhatsApp button. Only words the founder has approved go in APPROVED.
 * Until then the live site shows the person and the button without a quote,
 * and the dev server shows the draft, clearly marked.
 */
const APPROVED = "";
const DRAFT = "You don't need to know anything about AI to write to us. Tell us which part of your day takes too long, and we'll tell you honestly whether AI can help.";

export default function IndustryContactNote({ onLight = false }: { onLight?: boolean }) {
  const founder = founderBy("cofounder");
  const quote = APPROVED || (process.env.NODE_ENV !== "production" ? DRAFT : "");
  const number = contactChannels().whatsapp.replace(/\D/g, "");

  return (
    <figure className={`mt-10 max-w-lg rounded-[24px] border border-fg/10 p-6 sm:p-7 ${onLight ? "bg-card" : "bg-light-surface"}`}>
      {quote && (
        <>
          {!APPROVED && <p className="mb-4 w-fit rounded-full bg-[#fef3c7] dark:bg-[#fef3c7]/12 px-3 py-1 font-urbanist text-[11px] font-semibold text-[#92400e] dark:text-[#b37956]">Draft quote, not approved. Hidden on the live site.</p>}
          <blockquote className="mb-6 font-urbanist text-[17px] font-semibold leading-relaxed text-ink">&ldquo;{quote}&rdquo;</blockquote>
        </>
      )}
      <figcaption className="flex flex-wrap items-center justify-between gap-4">
        <span className="flex items-center gap-3">
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#e7e6ea] dark:bg-surface-soft ring-2 ring-card">
            {/* the studio photos are wide: zoom in on the face */}
            <Image src={founder.photo} alt="" fill sizes="96px" quality={90} className="origin-[50%_30%] scale-[1.6] object-cover" />
          </span>
          <span className="font-urbanist">
            <span className="block text-[15px] font-bold text-ink">{founder.name}</span>
            <span className="block text-[13px] text-ink-dim">{founder.title}, CodeShaper</span>
          </span>
        </span>
        <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-3 font-urbanist text-[13.5px] font-bold text-fg transition-transform duration-300 hover:scale-[1.03]">
          <SiWhatsapp size={16} aria-hidden />
          Chat on WhatsApp
        </a>
      </figcaption>
    </figure>
  );
}
