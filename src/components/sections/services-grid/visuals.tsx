"use client";

import type { CSSProperties } from "react";
import { AlignLeft, Check, LoaderCircle, Search } from "lucide-react";
import { Cursor, Typed, show, useScene } from "./scene";
import s from "./services-grid.module.css";

/**
 * Product demos for the services bento: each card shows the product being
 * used (a ticket handled, a review run, an order created, a form filled, a
 * purchase made). Decorative (the caller hides them from assistive tech) and
 * built from sample data, not claims about Codeshaper.
 */

const PANEL = "rounded-[14px] border border-[var(--line)] bg-card shadow-[0_18px_40px_-24px_rgba(11,15,25,0.3)] dark:border-[#2b2a50] dark:bg-surface-soft dark:shadow-none";
const LABEL = "text-[11px] font-medium text-ink-faint";

function Dots() {
  return (
    <span className={`${s.dots} flex gap-1`}>
      <i /> <i /> <i />
    </span>
  );
}

function Spinner() {
  return <LoaderCircle size={13} className="shrink-0 animate-spin text-[var(--accent)]" />;
}

/* customer writes → AI drafts → agent works → a person approves → done */
const AGENT = [500, 1300, 800, 1900, 650, 650, 650, 900, 900, 400, 3600] as const;

export function AgentsVisual() {
  const { step, live } = useScene(AGENT);
  const approved = step >= 10;
  const steps = [
    ["Read ticket from helpdesk", "0.4s"],
    ["Found order #4821", "1.1s"],
    ["Checked refund policy", "0.3s"],
  ];
  return (
    <div className="relative px-6 pb-6 pt-8 sm:h-full sm:p-0">
      <div className={`${PANEL} absolute left-7 top-[78px] hidden w-[calc(50%-44px)] max-w-[330px] p-3.5 sm:block`}>
        <p className={`flex items-center gap-1 ${LABEL}`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-fg/20" />
          ))}
          <span className="ml-1">Support inbox</span>
        </p>
        <div className={`${show(step >= 1)} mt-3 rounded-xl bg-fg/[0.05] px-3 py-2.5 text-[12px] leading-snug text-ink`}>
          <Typed text="My order #4821 arrived damaged. Can I get a refund?" on={step >= 1} live={live} speed={22} />
        </div>
        <div className="relative mt-2.5">
          {step === 2 && (
            <span className="absolute right-2 top-3 text-brand">
              <Dots />
            </span>
          )}
          <div className={`${show(step >= 3)} ml-auto max-w-[92%] rounded-xl bg-brand/10 px-3 py-2.5 text-[12px] leading-snug text-ink dark:bg-brand/20`}>
            <Typed text="Sorry about that! A $48.00 refund is ready — a teammate is approving it now." on={step >= 3} live={live} speed={18} />
          </div>
        </div>
        <p className={`${show(step >= 4)} mt-2.5 text-right ${LABEL}`}>Drafted by AI, checked by your team</p>
      </div>

      <div className={`${PANEL} p-4 sm:absolute sm:bottom-7 sm:right-7 sm:w-[calc(50%-36px)] sm:max-w-[391px] lg:w-[calc(50%-12px)]`}>
        <p className="flex items-center justify-between text-[13px] font-semibold text-ink">
          Refund agent
          <span className="flex items-center gap-1.5 text-[11.5px] text-emerald-700 dark:text-emerald-300">
            <span className={`${s.live} h-1.5 w-1.5 rounded-full bg-current`} /> Live
          </span>
        </p>
        <ul className="mt-3 space-y-2.5">
          {steps.map(([label, time], i) => (
            <li key={label} className={`${show(step >= 4 + i)} flex items-center gap-2 text-[12px] text-ink-dim`}>
              {step === 4 + i ? <Spinner /> : <span className="w-[13px] text-emerald-600 dark:text-emerald-300">✓</span>}
              {label}
              <span className={`ml-auto tabular-nums ${LABEL} ${step === 4 + i ? "opacity-0" : ""}`}>{time}</span>
            </li>
          ))}
        </ul>
        <div className={`${show(step >= 7)} relative mt-3 rounded-xl border p-3 transition-colors ${approved ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-500/40 bg-amber-500/10"}`}>
          <p className={`flex items-center gap-2 text-[12px] font-medium ${approved ? "text-emerald-800 dark:text-emerald-300" : "text-amber-800 dark:text-amber-300"}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> {approved ? "Refund $48.00 sent to customer" : "Refund $48.00 needs approval"}
          </p>
          <div className="mt-2.5 flex gap-2">
            <span className={`rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition-[background-color,scale] ${approved ? "bg-emerald-600 text-white" : "bg-fg text-on-fg"} ${step === 9 ? "scale-95" : ""}`}>
              {approved ? "✓ Approved" : "Approve"}
            </span>
            <span className={`rounded-lg border border-fg/15 px-3.5 py-1.5 text-[12px] font-semibold text-ink-dim transition-opacity ${approved ? "opacity-0" : ""}`}>Edit</span>
          </div>
          <Cursor on={step === 8 || step === 9} pressed={step === 9} className="bottom-1 left-[68px]" />
        </div>
      </div>
    </div>
  );
}

const SEVERITY = {
  Critical: "bg-red-500/10 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  High: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  Medium: "bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
} as const;

/* five days of review: findings come in, then the fix plan */
const SECURE = [700, 800, 800, 800, 800, 900, 700, 350, 3600] as const;

export function SecureVisual() {
  const { step } = useScene(SECURE);
  const findings: [string, keyof typeof SEVERITY][] = [
    ["Leaked API key in client bundle", "Critical"],
    ["No auth check on /admin route", "Critical"],
    ["Prompt injection via support chat", "High"],
    ["Outdated packages (14)", "Medium"],
  ];
  const day = Math.min(5, step + 1);
  return (
    <div className="relative overflow-hidden rounded-[14px] border border-teal-500/30 bg-card p-4 dark:border-[#1f5b53] dark:bg-[#12272e]">
      {step < 5 && <span className={`${s.scan} absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-400 to-transparent`} />}
      <p className="flex items-center justify-between gap-2 border-b border-teal-500/25 pb-2.5 text-[13px] font-semibold text-ink">
        Security review · acme-app
        <span className={`shrink-0 tabular-nums ${LABEL}`}>Day {day} of 5</span>
      </p>
      <ul className="mt-3 space-y-2.5">
        {findings.map(([label, level], i) => (
          <li key={label} className={`${show(step >= i + 1)} flex items-center justify-between gap-3 text-[12px] text-ink-dim`}>
            {label}
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${SEVERITY[level]}`}>{level}</span>
          </li>
        ))}
      </ul>
      <p className="relative mt-3 flex items-center justify-between rounded-xl bg-teal-500/10 px-3 py-2.5 text-[12px] font-semibold dark:bg-black/25">
        <span className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
          {step >= 5 ? "✓ Fix plan ready · 12 issues" : (<><LoaderCircle size={13} className="animate-spin" /> Scanning the code…</>)}
        </span>
        <span className={`text-ink transition-[opacity,scale] ${step >= 5 ? "opacity-100" : "opacity-0"} ${step === 7 ? "scale-90" : ""}`}>Open →</span>
        <Cursor on={step === 6 || step === 7} pressed={step === 7} className="bottom-0 right-4" />
      </p>
    </div>
  );
}

// x / y in the 100 × 100 box the connectors are drawn in
const NODES = [
  { label: "CRM", glyph: "◎", x: 13.5, y: 13 },
  { label: "ERP", glyph: "▦", x: 87, y: 13 },
  { label: "Docs", glyph: "▤", x: 14, y: 85 },
  { label: "Warehouse", glyph: "▣", x: 81, y: 85 },
];

/* an order comes from the CRM → lands in the table → a manager signs it off → ERP and warehouse get it */
const ORDER = [900, 1000, 1400, 1200, 1100, 3200] as const;

export function SoftwareVisual() {
  const { step } = useScene(ORDER);
  // which system the order is talking to
  const busy = step === 1 ? ["CRM"] : step === 3 ? ["Docs"] : step === 4 ? ["ERP", "Warehouse"] : [];
  const status = step >= 4 ? "Approved" : step === 3 ? "Sign-off…" : "Pending";
  return (
    <div className="relative flex flex-col gap-3 px-7 pb-7 pt-4 sm:h-full sm:p-0">
      <div className="relative h-[150px] sm:absolute sm:inset-x-7 sm:top-[14px]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {NODES.map((n) => (
            <line key={n.label} x1={n.x} y1={n.y} x2="50" y2="49" stroke="var(--accent)" strokeOpacity={busy.includes(n.label) ? 1 : 0.4} strokeWidth={busy.includes(n.label) ? 2 : 1.3} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" className={s.flow} />
          ))}
        </svg>
        <span className={`${s.hub} absolute left-1/2 top-[49%] grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[13px] bg-fg text-on-fg`}>
          <AlignLeft size={20} strokeWidth={2.2} />
        </span>
        {NODES.map((n, i) => (
          <span key={n.label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <span
              className={`${s.float} ${PANEL} flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[12px] font-medium text-ink transition-[border-color,box-shadow] ${busy.includes(n.label) ? "!border-[var(--accent)] !shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_30%,transparent)]" : ""}`}
              style={{ "--d": `${i * 0.7}s` } as CSSProperties}
            >
              <span className="text-ink-dim">{n.glyph}</span>
              {n.label}
            </span>
          </span>
        ))}
      </div>
      <div className={`${PANEL} px-3.5 py-2.5 sm:absolute sm:inset-x-7 sm:bottom-6`}>
        <p className={`flex justify-between ${LABEL}`}>
          Purchase orders <span className="tabular-nums">{step >= 2 ? 25 : 24} this week</span>
        </p>
        <div className="mt-1.5 text-[12px] text-ink">
          {/* the new row pushes into the table */}
          <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${step >= 2 ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <p className="flex items-center gap-2 rounded-md bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-1.5 py-1">
                PO-1043 <span className="ml-auto tabular-nums">$6,400</span>
                <span className={`w-[72px] text-right text-[11px] font-semibold ${step >= 4 ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>{status}</span>
              </p>
            </div>
          </div>
          {[["PO-1042", "$1,280"], ["PO-1041", "$3,950"]].map(([id, total], i) => (
            <div key={id} className={`grid transition-[grid-template-rows,opacity] duration-500 ${i === 1 && step >= 2 ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"}`}>
              <div className="overflow-hidden">
                <p className="flex items-center gap-2 px-1.5 py-1 text-ink-dim">
                  {id} <span className="ml-auto tabular-nums">{total}</span>
                  <span className="w-[72px] text-right text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Approved</span>
                </p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-1.5 border-t border-[var(--line)] pt-1.5 text-[11px] leading-snug text-ink-faint">Rule: over $5,000 needs manager sign-off</p>
      </div>
    </div>
  );
}

/* a new user fills in the form, step by step */
const FORM = [600, 1300, 800, 350, 500, 1700, 800, 350, 3400] as const;

export function ProductVisual() {
  const { step, live } = useScene(FORM);
  const stage = step >= 8 ? 3 : step >= 4 ? 2 : 1; // which screen
  const screen = stage === 3 ? 8 : stage === 2 ? 4 : 0;
  const pressed = step === 3 || step === 7;
  return (
    <div className="relative h-[300px] sm:h-full">
      <p className={`${PANEL} ${show(step >= 8)} absolute right-8 top-[4px] z-10 flex items-center gap-2.5 px-3.5 py-2.5 text-[12px] font-semibold text-ink`}>
        Pro plan
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">Active</span>
      </p>
      <div className="absolute left-1/2 top-[76px] w-[212px] -translate-x-1/2">
        <div className="h-[330px] -rotate-6 rounded-[30px] border-[6px] border-[#e3e2ee] bg-card p-4 shadow-[0_30px_60px_-30px_rgba(11,15,25,0.45)] dark:border-[#2c2a52] dark:bg-surface-soft">
          <p className={`uppercase tracking-[0.1em] ${LABEL}`}>Step {stage === 1 ? 2 : 3} of 3</p>
          <p className="mt-1.5 max-w-[150px] text-[16px] font-bold leading-[1.15] text-ink">
            {stage === 1 ? "Set up your workspace" : stage === 2 ? "Invite your team" : "You're all set"}
          </p>
          <div className="mt-3 h-1 rounded-full bg-fg/10">
            <div className={`h-full rounded-full bg-[var(--accent)] transition-[width] duration-700 ${stage === 1 ? "w-2/3" : stage === 2 ? "w-5/6" : "w-full"}`} />
          </div>
          {stage < 3 ? (
            <div key={screen}>
              <p className={`mt-4 ${LABEL}`}>{stage === 1 ? "Workspace name" : "Teammate email"}</p>
              <div className="mt-1.5 rounded-lg border border-[var(--accent)] px-3 py-2 text-[12px] leading-5 text-ink">
                {stage === 1 ? (
                  <Typed text="Northwind" on={step >= 1} live={live} speed={110} caret />
                ) : (
                  <Typed text="sam@northwind.co" on={step >= 5} live={live} speed={70} caret />
                )}
              </div>
              <div className="relative mt-3">
                <span className={`flex h-9 items-center justify-center gap-2 rounded-lg bg-fg text-[12px] font-semibold text-on-fg transition-[scale] ${pressed ? "scale-95" : ""}`}>
                  {stage === 1 ? "Continue" : "Send invite"}
                </span>
                <Cursor on={step === 2 || step === 3 || step === 6 || step === 7} pressed={pressed} className="right-8 top-4" />
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-2 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <Check size={24} strokeWidth={3} />
              </span>
              <p className="text-[12px] font-medium text-ink-dim">Northwind is ready</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* the shopper asks → the assistant answers with two picks → one goes in the cart → order placed */
const SHOP = [500, 1500, 800, 1500, 700, 900, 400, 1500, 3200] as const;

export function CommerceVisual() {
  const { step, live } = useScene(SHOP);
  const picks = [
    ["Trail Shell", "$98", "from-[#c9c4ee] to-[#9d93d6] dark:from-[#3c3869] dark:to-[#574d8d]"],
    ["Summit Lite", "$115", "from-[#f1d5c0] to-[#d9a784] dark:from-[#684839] dark:to-[#8e694d]"],
  ];
  return (
    <div className="flex flex-col gap-2.5 px-7 pb-7 pt-5 sm:h-full sm:pb-0 sm:pt-[14px]">
      <div className={`${PANEL} flex h-10 shrink-0 items-center gap-2 px-3 text-[12px] text-ink`}>
        <Search size={13} className="shrink-0 text-[var(--accent)]" />
        <Typed text="Rain jacket under $120 for hiking" on={step >= 1} live={live} speed={38} caret={step === 1} />
      </div>
      <div className={`${PANEL} p-3`}>
        <p className={`flex items-center gap-2 ${LABEL}`}>
          AI shopping assistant {step === 2 && <Dots />}
        </p>
        <div className="mt-1.5 text-[12px] leading-snug text-ink">
          <Typed text="Two picks in stock in your size — both waterproof and packable." on={step >= 3} live={live} speed={18} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {picks.map(([name, price, gradient], i) => (
            <div key={name} className={`${show(step >= 4)} relative rounded-xl border bg-fg/[0.04] p-2 ${i === 0 && step >= 6 ? "border-[var(--accent)]" : "border-transparent"}`} style={{ transitionDelay: `${i * 150}ms` }}>
              <div className={`h-[46px] rounded-lg bg-gradient-to-br ${gradient}`} />
              <p className="mt-2 text-[12px] font-medium text-ink">{name}</p>
              <p className="text-[12px] tabular-nums text-ink-faint">{price}</p>
              {i === 0 && <Cursor on={step === 5 || step === 6} pressed={step === 6} className="bottom-2 right-4" />}
            </div>
          ))}
        </div>
      </div>
      <p className={`${show(step >= 7)} self-end rounded-full border px-3.5 py-1.5 text-[12px] font-medium ${step >= 8 ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"}`}>
        {step >= 8 ? "✓ Order #1043 placed · $98" : "✓ Added to cart by assistant"}
      </p>
    </div>
  );
}

/* a dashboard that keeps reporting */
const OPS = [1600, 1600, 1600, 1600] as const;
const UPTIME_WARN = [3, 2, 1, 0];
const EVAL = [92, 93, 95, 94];
const COST = [
  [100, 90, 80, 70, 65],
  [96, 92, 76, 72, 62],
  [100, 86, 82, 68, 66],
  [100, 90, 80, 70, 65],
];

export function OpsVisual() {
  const { step } = useScene(OPS);
  const tile = `${PANEL} h-[112px] px-4 py-3.5`;
  const figure = `${s.display} mt-1.5 text-[26px] font-bold leading-none tracking-tight tabular-nums text-ink`;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={tile}>
          <p className={LABEL}>Uptime · 30 days</p>
          <p className={figure}>99.98%</p>
          <div className="mt-2.5 flex h-5 items-end gap-1">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className={`flex-1 rounded-[3px] transition-[height,background-color] duration-500 ${i === UPTIME_WARN[step] ? "h-3/5 bg-amber-400" : "h-full bg-teal-400"}`} />
            ))}
          </div>
        </div>
        <div className={tile}>
          <p className={LABEL}>Agent eval score</p>
          <p className={figure}>
            {EVAL[step]}
            <span className="text-[14px] font-semibold text-ink-faint">/100</span>
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-fg/10">
            <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${EVAL[step]}%` }} />
          </div>
          <p className={`mt-1.5 ${LABEL}`}>Drift alert: none this week</p>
        </div>
        <div className={tile}>
          <p className={LABEL}>Cloud cost vs last month</p>
          <p className={`${figure} !text-teal-700 dark:!text-teal-300`}>−18%</p>
          <div className="mt-2.5 flex h-5 items-end gap-1">
            {COST[step].map((h, i) => (
              <span key={i} className="flex-1 rounded-[3px] bg-brand transition-[height] duration-700" style={{ height: `${h}%`, opacity: 0.35 + i * 0.16 }} />
            ))}
          </div>
        </div>
      </div>
      <p className={`mt-3 text-right ${LABEL}`}>Example dashboard</p>
    </div>
  );
}
