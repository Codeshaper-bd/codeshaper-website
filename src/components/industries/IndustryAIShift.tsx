"use client";

import { industryCardPhoto } from "@/lib/industryPhotos";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionDescription, SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";

/**
 * /industries "the AI shift" (owner, 10 Dec 2026): two sourced numbers, then the
 * same working day before and with AI, industry by industry. The "with AI"
 * lines are what can be built, not results from our projects. All panels stay
 * in the HTML (only hidden) for search engines.
 */
const SOURCE = "https://hai.stanford.edu/ai-index/2026-ai-index-report";
const STATS = [
  ["88%", "of organisations now use AI in some form."],
  ["3 years", "for generative AI to reach 53% of people. Faster than the PC or the internet."],
];

const SHIFTS: { slug: string; name: string; rows: [today: string, ai: string][] }[] = [
  { slug: "healthcare", name: "Healthcare", rows: [
    ["The front desk answers the same booking calls all day.", "An assistant books and reminds. Staff handle the cases that need a person."],
    ["Referral forms are typed into the system by hand.", "AI reads the form. Someone checks it and clicks save."],
    ["A missed appointment is noticed when the chair is empty.", "Likely no-shows are flagged early enough to call."],
  ] },
  { slug: "logistics", name: "Logistics", rows: [
    ["Invoices and customs papers are retyped one by one.", "Documents are read into your system as they arrive."],
    ["You hear about a delay when the customer calls.", "Late shipments are flagged while there is still time to act."],
    ["“Where is my order?” takes a phone call.", "Customers ask and get the live answer at once."],
  ] },
  { slug: "manufacturing", name: "Manufacturing", rows: [
    ["Defects are found at final inspection.", "Cameras catch them on the line."],
    ["A machine is fixed after it stops.", "Unusual readings raise a warning before it does."],
    ["Shift notes sit in a logbook.", "Managers get a one-page summary every shift."],
  ] },
  { slug: "real-estate", name: "Real Estate", rows: [
    ["Enquiries wait until someone is free to reply.", "Every lead gets an answer at once, with a viewing offered."],
    ["Renewal dates are buried in long leases.", "Rent, dates and notice periods are pulled out for you."],
    ["Agents search listings by memory.", "Matching properties are suggested from what the buyer asked."],
  ] },
  { slug: "ecommerce", name: "eCommerce", rows: [
    ["Every shopper sees the same shop.", "Suggestions follow what each person is looking at."],
    ["Size and delivery questions pile up overnight.", "An assistant answers them at any hour."],
    ["Reordering stock is a guess.", "Sales history shows what to reorder, and when."],
  ] },
  { slug: "fintech", name: "FinTech", rows: [
    ["Analysts check transactions in the order they arrive.", "The riskiest ones come to the top."],
    ["Onboarding waits on manual document review.", "Documents are read and only mismatches need a person."],
    ["Building a case file takes half a day.", "It is gathered into one page. A person still decides."],
  ] },
  { slug: "travel", name: "Travel", rows: [
    ["Trip enquiries wait for an agent to be free.", "An assistant answers and collects dates and budget first."],
    ["Every quote is built from scratch.", "A first itinerary is drafted from your packages."],
    ["Passport details are typed in by hand.", "AI reads them. Staff just check."],
  ] },
  { slug: "saas", name: "SaaS", rows: [
    ["Support answers the same how-to questions daily.", "An in-app assistant answers them from your docs."],
    ["A customer cancels and nobody saw it coming.", "Accounts going quiet are flagged early."],
    ["Users ask for yet another report.", "They ask in plain words and get the chart."],
  ] },
  { slug: "ai", name: "AI", rows: [
    ["Staff dig through folders for one answer.", "They ask, and get it with the source."],
    ["Data from files is copied by hand.", "It is pulled out automatically for review."],
    ["Nobody knows if the model got worse.", "Answers are tested after every change."],
  ] },
  { slug: "edtech", name: "EdTech", rows: [
    ["Students wait for a teacher to explain again.", "A study assistant explains from your course material."],
    ["Writing quizzes takes an evening.", "A draft quiz is ready for the teacher to edit."],
    ["A learner drops out unnoticed.", "Inactive learners are flagged so someone can reach out."],
  ] },
  { slug: "enterprise", name: "Enterprise", rows: [
    ["The right policy is somewhere on a shared drive.", "One search finds it, respecting who may see it."],
    ["Approvals sit in inboxes.", "Requests are prepared and routed. People still approve."],
    ["The weekly report takes a day to compile.", "A draft is written from live data."],
  ] },
  { slug: "crypto", name: "Crypto", rows: [
    ["Wallet questions flood support.", "An assistant answers and passes risky cases on."],
    ["Odd activity is found after the damage.", "Unusual patterns are flagged as they happen."],
    ["Every ID document is reviewed by hand.", "Only the unclear ones reach a person."],
  ] },
  { slug: "restaurant-food", name: "Restaurant & Food", rows: [
    ["The phone rings during the dinner rush.", "Orders and bookings come in by chat."],
    ["Prep quantities are a gut feeling.", "Past sales show how much to prepare."],
    ["Reviews pile up unread.", "You see what guests keep mentioning."],
  ] },
  { slug: "rmg", name: "RMG & Fashion", rows: [
    ["Fabric faults are caught late.", "Cameras flag them on the line."],
    ["A late order is discovered near shipment.", "At-risk orders are flagged weeks earlier."],
    ["Buyer tech packs are retyped.", "Measurements and materials are read automatically."],
  ] },
  { slug: "luxury", name: "Luxury", rows: [
    ["Client preferences live in one advisor’s head.", "They are on screen before every call."],
    ["Customers can’t describe the piece they saw.", "They upload a photo and find the closest one."],
    ["Overseas clients struggle with the language.", "They are served in their own."],
  ] },
  { slug: "oil-gas", name: "Oil & Gas", rows: [
    ["Equipment is checked on a fixed schedule.", "Sensor readings warn when something is off."],
    ["Field reports arrive on paper and PDF.", "They become searchable data."],
    ["Finding a safety procedure takes too long.", "The right page comes up in seconds."],
  ] },
  { slug: "renewable-energy", name: "Renewable Energy", rows: [
    ["A weak panel goes unnoticed for months.", "Underperforming equipment is flagged."],
    ["Quotes need a site visit first.", "A first estimate is drafted from roof and usage details."],
    ["Tomorrow’s output is guesswork.", "It is forecast from weather and history."],
  ] },
  { slug: "power-utilities", name: "Power & Utilities", rows: [
    ["Outage calls overwhelm the help line.", "Reports are logged and answered automatically."],
    ["Faulty meters show up at audit time.", "Strange usage is flagged right away."],
    ["Customers dispute bills they don’t understand.", "Each bill is explained in plain words."],
  ] },
  { slug: "robotics", name: "Robotics", rows: [
    ["Engineers read logs line by line.", "The likely cause is suggested."],
    ["One robot slows down unnoticed.", "It is flagged against the rest of the fleet."],
    ["Operators need training for every command.", "They ask in normal words."],
  ] },
  { slug: "aviation", name: "Aviation", rows: [
    ["A part’s history is spread across years of records.", "One search brings it together."],
    ["A missing spare grounds a flight.", "Parts demand is forecast ahead."],
    ["Passengers queue to ask about changes.", "An assistant answers at once."],
  ] },
  { slug: "maritime", name: "Maritime", rows: [
    ["Manifests are retyped at every port.", "They are read into your system."],
    ["Arrival times change without warning.", "Updated estimates arrive early."],
    ["A certificate expires just before inspection.", "You are reminded in good time."],
  ] },
  { slug: "construction", name: "Construction", rows: [
    ["Answers are buried in drawings and contracts.", "Ask, and get the page it came from."],
    ["Progress is reported from memory.", "Site photos show what is done."],
    ["Delays surface at handover.", "Slipping tasks are flagged early."],
  ] },
  { slug: "agriculture", name: "Agriculture", rows: [
    ["Crop disease is spotted once it spreads.", "A phone photo gives an early read."],
    ["Watering follows the calendar.", "It follows soil and weather data."],
    ["Farmers wait days for advice.", "They ask in their own language, any time."],
  ] },
  { slug: "automotive", name: "Automotive", rows: [
    ["Service bookings go through one busy phone.", "An assistant books them at any hour."],
    ["Branches run out of common parts.", "Stock needs are forecast per branch."],
    ["Leads go cold before anyone calls.", "They get a reply at once and sales gets a reminder."],
  ] },
];

export default function IndustryAIShift() {
  const [active, setActive] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const slide = (dir: 1 | -1) => tabs.current?.scrollBy({ left: dir * tabs.current.clientWidth * 0.7, behavior: "smooth" });
  const ARROW = "hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-[#0b0f19]/12 text-ink transition-colors hover:bg-light-surface sm:grid";

  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <section aria-labelledby="ai-shift-heading" className="theme-light relative overflow-hidden rounded-[32px] bg-canvas py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
            <Reveal>
              <SectionEyebrow>The AI shift</SectionEyebrow>
              <SectionTitle id="ai-shift-heading" className="text-balance">
                AI is changing how every industry gets work done.
              </SectionTitle>
              <SectionDescription className="mt-4 max-w-xl">
                Not by replacing your team. By taking the typing, checking and chasing off their desks. Pick an industry and see the difference.
              </SectionDescription>
            </Reveal>
            <Reveal delay={80}>
              <dl className="grid grid-cols-2 gap-6 border-t border-[#0b0f19]/10 pt-6">
                {STATS.map(([value, label]) => (
                  <div key={value} className="flex flex-col">
                    <dt className="order-2 mt-2 font-urbanist text-[13.5px] leading-snug text-ink-dim">{label}</dt>
                    <dd className="font-urbanist text-[34px] font-bold leading-none tracking-tight text-ink sm:text-[44px]">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 font-urbanist text-[12px] text-ink-dim">
                Source:{" "}
                <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
                  Stanford AI Index Report 2026
                </a>
              </p>
            </Reveal>
          </div>

          <div className="mt-10 flex items-center gap-2 lg:mt-12">
          <button type="button" aria-label="Previous industries" onClick={() => slide(-1)} className={ARROW}>
            <ChevronLeft size={17} aria-hidden />
          </button>
          <div ref={tabs} role="tablist" aria-label="Industries" className="flex min-w-0 flex-1 gap-2 overflow-x-auto px-6 py-1 [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-40px),transparent)] [scrollbar-width:none]">
            {SHIFTS.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                role="tab"
                id={`shift-tab-${s.slug}`}
                aria-selected={i === active}
                aria-controls={`shift-${s.slug}`}
                onClick={() => setActive(i)}
                className={`shrink-0 rounded-full border px-5 py-2.5 font-urbanist text-[14px] font-semibold transition-colors ${i === active ? "border-[#0b0f19] bg-[#0b0f19] text-white" : "border-[#0b0f19]/12 text-ink hover:bg-light-surface"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next industries" onClick={() => slide(1)} className={ARROW}>
            <ChevronRight size={17} aria-hidden />
          </button>
          </div>

          {SHIFTS.map((s, i) => (
            <div key={s.slug} role="tabpanel" id={`shift-${s.slug}`} aria-labelledby={`shift-tab-${s.slug}`} hidden={i !== active} className="mt-4">
              <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
                <Link href={`/industries/${s.slug}`} className="group relative block min-h-[180px] overflow-hidden rounded-[22px] bg-[#1b2030]">
                  <Image src={industryCardPhoto(s.slug)} alt="" fill sizes="(min-width: 1024px) 300px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#080b14]/85 to-transparent" />
                  <span className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 font-urbanist text-[16px] font-bold text-white">
                    AI for {s.name}
                    <ArrowRight size={17} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>

                <div className="overflow-hidden rounded-[22px] border border-[#0b0f19]/10">
                  <div aria-hidden className="hidden grid-cols-2 font-urbanist text-[11px] font-semibold uppercase tracking-[0.18em] md:grid">
                    <span className="bg-light-surface px-7 py-3.5 text-ink-dim">Today</span>
                    <span className="bg-[#efedff] px-7 py-3.5 text-[#4f46e5]">With AI</span>
                  </div>
                  <ul className="divide-y divide-[#0b0f19]/10">
                    {s.rows.map(([today, ai]) => (
                      <li key={today} className="grid md:grid-cols-2">
                        <p className="px-5 py-5 font-urbanist text-[15px] leading-relaxed text-ink-dim md:px-7">
                          <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.16em] md:sr-only">Today</span>
                          {today}
                        </p>
                        <p className="flex gap-3 bg-[#f8f7ff] px-5 py-5 font-urbanist text-[15px] font-semibold leading-relaxed text-ink md:px-7">
                          <ArrowRight size={16} aria-hidden className="mt-1 shrink-0 text-[#4f46e5]" />
                          <span>
                            <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.16em] md:sr-only text-[#4f46e5]">With AI</span>
                            {ai}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
