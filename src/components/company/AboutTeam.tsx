import Image from "next/image";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";
import team from "@/content/team.json";

/**
 * About › Our team (owner, 14 Dec 2026): the people from CMS › Company ›
 * Team (name, designation, photo), in the order dragged there. Synced by
 * `pnpm content:sync` into content/team.json. Nothing shows until the CMS
 * has at least one member.
 */
type Member = { name: string; designation?: string; photo?: string; alt?: string };
const MEMBERS = team as Member[];

const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function AboutTeam() {
  if (!MEMBERS.length) return null;
  return (
    <div className="theme-light bg-light-surface p-3 sm:p-4">
      <section className="flex min-h-[80vh] flex-col justify-center rounded-section bg-canvas px-6 py-20 lg:py-28" aria-labelledby="team-heading">
        <div className="mx-auto w-full max-w-[1200px]">
          <Reveal>
            <SectionTitle as="h2" id="team-heading" className="max-w-2xl text-balance">
              Meet our creative team
            </SectionTitle>
            <p className="mt-5 max-w-2xl font-urbanist text-[16px] leading-[1.7] text-ink-dim sm:text-[17px]">
              At CodeShaper we are a small team of experienced and skilled people who are always highly dedicated to
              serving your needs continuously without any compromise.
            </p>
          </Reveal>

          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:mt-12 lg:grid-cols-4">
            {MEMBERS.map((m, i) => (
              <li key={`${m.name}-${i}`}>
                <Reveal delay={(i % 4) * 70}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-hairline-light bg-light-surface">
                    {m.photo ? (
                      <Image src={m.photo} alt={m.alt ?? m.name} fill sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                    ) : (
                      <span aria-hidden className="absolute inset-0 grid place-items-center font-urbanist text-[34px] font-bold text-ink-faint">
                        {initials(m.name)}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 font-urbanist text-[20px] font-bold leading-snug text-ink">{m.name}</p>
                  {m.designation && <p className="mt-1 font-urbanist text-[16px] text-ink-dim">{m.designation}</p>}
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
