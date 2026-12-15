import Image from "next/image";
import Link from "next/link";
import { ArrowRight, AtSign, Check, Hash } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import MarkSvg from "@/components/brand/MarkSvg";
import { PARTNER_OWNER_INPUTS, PROGRAMS, TEAM_TERMS, type Program } from "@/lib/partnerContent";
import Section from "./Section";

/**
 * S4 "Three ways to partner" (owner, 14 Dec 2026): one card per program, each opening with a
 * small drawn scene on a soft wash in its own colour (no stock pictures):
 *  · Referral: an introduction email, you and the client in copy.
 *  · White-label: a proposal in your brand, ours faded out behind it.
 *  · Team extension: your team channel, with our real engineers joining it.
 * The scenes are illustrations of how it works, not records. Motion is CSS, off under reduced motion.
 */
const ROWS: { key: "forWho" | "youDo" | "weDo" | "owner" | "earn"; label: string }[] = [
  { key: "forWho", label: "For" },
  { key: "youDo", label: "You" },
  { key: "weDo", label: "We" },
  { key: "owner", label: "The client" },
  { key: "earn", label: "The money" },
];

const WASH: Record<Program["id"], string> = {
  referral: "radial-gradient(80% 90% at 20% 10%, rgba(174,159,255,0.45), transparent 70%), radial-gradient(70% 80% at 90% 90%, rgba(195,225,255,0.55), transparent 70%)",
  "white-label": "radial-gradient(80% 90% at 85% 10%, rgba(255,207,178,0.6), transparent 70%), radial-gradient(70% 80% at 10% 90%, rgba(207,200,255,0.5), transparent 70%)",
  "team-extension": "radial-gradient(80% 90% at 15% 85%, rgba(195,225,255,0.6), transparent 70%), radial-gradient(70% 80% at 90% 15%, rgba(174,159,255,0.45), transparent 70%)",
};

const TEAM = ["shuvo-sutradhar", "alok-paul", "romana-akter-eva", "subrata-paul"];

const card = "rounded-xl border border-hairline-light bg-canvas/90 shadow-[0_1px_2px_rgba(11,15,25,0.05),0_18px_36px_-22px_rgba(11,15,25,0.35)] backdrop-blur";

function ReferralScene() {
  return (
    <div className={`${card} w-[84%] p-4 transition-transform duration-500 group-hover:-translate-y-1`}>
      <p className="flex items-center gap-2 font-urbanist text-[11px] text-ink-faint">
        <AtSign size={12} /> New introduction
      </p>
      <div className="mt-3 space-y-1.5 font-urbanist text-[12px]">
        <p className="flex gap-2"><span className="w-8 text-ink-faint">To</span><span className="font-semibold text-ink">CodeShaper</span></p>
        <p className="flex gap-2"><span className="w-8 text-ink-faint">Cc</span><span className="text-ink">You, your client</span></p>
      </div>
      <div className="mt-3 space-y-1.5" aria-hidden>
        <span className="block h-1.5 w-full rounded-full bg-hairline-light" />
        <span className="block h-1.5 w-4/5 rounded-full bg-hairline-light" />
        <span className="block h-1.5 w-3/5 rounded-full bg-hairline-light" />
      </div>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-1 font-urbanist text-[11px] font-semibold text-white motion-safe:animate-[svc-fade-in_600ms_ease-out_400ms_both]">
        <Check size={11} strokeWidth={3} /> Protected for {PARTNER_OWNER_INPUTS.protectionMonths ?? 12} months
      </p>
    </div>
  );
}

function WhiteLabelScene() {
  return (
    <div className="relative mt-8 w-[84%]">
      {/* ours, faded out behind */}
      <div aria-hidden className={`${card} absolute inset-0 -translate-y-10 translate-x-5 rotate-[4deg] opacity-80 transition-transform duration-500 group-hover:-translate-y-12 group-hover:rotate-[6deg]`}>
        <div className="flex items-center gap-2 px-4 py-3 opacity-50">
          <MarkSvg className="h-5 w-5 text-ink" id="wl-scene-mark" />
          <span className="font-urbanist text-[12px] font-semibold text-ink line-through">CodeShaper</span>
        </div>
      </div>
      {/* yours, in front */}
      <div className={`${card} relative p-4 transition-transform duration-500 group-hover:-translate-y-1`}>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-ink font-urbanist text-[10px] font-bold text-canvas">Y</span>
          <span className="font-urbanist text-[12px] font-bold text-ink">Your Agency</span>
          <span className="ml-auto font-urbanist text-[10.5px] text-ink-faint">Proposal</span>
        </div>
        <div className="mt-3 space-y-1.5" aria-hidden>
          <span className="block h-1.5 w-full rounded-full bg-hairline-light" />
          <span className="block h-1.5 w-2/3 rounded-full bg-hairline-light" />
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 font-urbanist text-[11px] font-semibold text-canvas">
          Your brand only
        </p>
      </div>
    </div>
  );
}

function TeamScene() {
  return (
    <div className={`${card} w-[84%] p-4 transition-transform duration-500 group-hover:-translate-y-1`}>
      <p className="flex items-center gap-1.5 font-urbanist text-[12px] font-bold text-ink">
        <Hash size={13} /> your-team
        <span className="ml-auto font-urbanist text-[10.5px] font-medium text-ink-faint">Stand-up · 10:00</span>
      </p>
      <ul className="mt-3 space-y-2">
        {TEAM.slice(0, 3).map((t, i) => (
          <li key={t} className="flex items-center gap-2 motion-safe:animate-[svc-fade-in_500ms_ease-out_both]" style={{ animationDelay: `${200 + i * 180}ms` }}>
            <Image src={`/media/team/${t}.webp`} alt="" width={40} height={40} className="h-5 w-5 rounded-full object-cover" />
            <span className="h-1.5 flex-1 rounded-full bg-hairline-light" aria-hidden />
            <span className="font-urbanist text-[10.5px] font-semibold text-green-700 night:text-green-400">joined</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-1 font-urbanist text-[11px] font-semibold text-white">
        {TEAM_TERMS.overlapHours}+ hours in your day
      </p>
    </div>
  );
}

const SCENE: Record<Program["id"], () => React.ReactElement> = {
  referral: ReferralScene,
  "white-label": WhiteLabelScene,
  "team-extension": TeamScene,
};

export default function Programs() {
  return (
    <Section id="programs-heading" tone="white" eyebrow="Programs" title="Three ways to partner. Pick one, or all three.">
      <div className="grid gap-5 lg:grid-cols-3">
        {PROGRAMS.map((p, i) => {
          const Scene = SCENE[p.id];
          return (
            <Reveal key={p.id} delay={i * 90}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-hairline-light bg-canvas transition-[box-shadow,border-color] duration-300 hover:border-fg/[0.14] hover:shadow-[0_30px_60px_-34px_rgba(11,15,25,0.35)]">
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-light-surface" aria-hidden>
                  <div className="absolute inset-0 night:opacity-30" style={{ background: WASH[p.id] }} />
                  <Scene />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <p className="font-urbanist text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-text">{p.name}</p>
                  <h3 className="mt-2 font-urbanist text-[22px] font-bold leading-tight tracking-tight text-ink">{p.tagline}</h3>
                  <dl className="mt-5 flex-1 divide-y divide-hairline-light border-y border-hairline-light">
                    {ROWS.map((r) => (
                      <div key={r.key} className="grid grid-cols-[80px_1fr] gap-3 py-3 text-[13.5px] leading-relaxed">
                        <dt className="font-medium text-ink-faint">{r.label}</dt>
                        <dd className="text-ink">{p[r.key]}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link href={`/partner-program?type=${p.id}#apply`} className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-urbanist text-[13.5px] font-semibold text-canvas transition-opacity hover:opacity-90">
                    {p.cta}
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
