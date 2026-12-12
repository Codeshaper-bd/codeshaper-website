import { AlertCircle, Check, Clock, FileText, UserRound } from "lucide-react";
import type { Screen, Tone } from "@/lib/industryStory";

/* Status colours only where the status is real: done, needs a person, waiting. */
const TONE: Record<Tone, { cls: string; Icon: typeof Check }> = {
  done: { cls: "bg-[#e3f6ec] dark:bg-surface-soft text-[#11683f] dark:text-[#589579]", Icon: Check },
  person: { cls: "bg-[#fff1cc] dark:bg-[#fff1cc]/12 text-[#7a4a00] dark:text-[#a58553]", Icon: UserRound },
  wait: { cls: "bg-[#eef0f4] dark:bg-surface-soft text-[#4b5163] dark:text-content-muted", Icon: Clock },
};
const RISK = {
  high: { label: "High", bar: "w-[88%] bg-[#c2410c]", text: "text-[#9a3412] dark:text-[#bb765f]" },
  medium: { label: "Medium", bar: "w-[52%] bg-[#b45309]", text: "text-[#92400e] dark:text-[#b37956]" },
  low: { label: "Low", bar: "w-[18%] bg-[#15803d]", text: "text-[#166534] dark:text-[#5c9371]" },
};

/** Rows come in one after another each time the screen is shown. */
const pop = (i: number) => ({ className: "screen-in", style: { animationDelay: `${120 + i * 110}ms` } });

function Button({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-fg px-4 py-2 text-[12.5px] font-semibold text-on-fg">{children}</span>;
}

function Body({ screen }: { screen: Screen }) {
  switch (screen.kind) {
    case "inbox":
      return (
        <ul className="divide-y divide-fg/[0.06]">
          {screen.rows.map((r, i) => {
            const { cls, Icon } = TONE[r.tone];
            return (
              <li key={r.who} {...pop(i)}>
                <div className="flex items-center gap-3 px-5 py-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-light-surface text-[12px] font-bold text-ink">{r.who.slice(0, 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold text-ink">{r.who}</span>
                    <span className="block truncate text-[12.5px] text-ink-dim">{r.text}</span>
                  </span>
                  <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}>
                    <Icon size={12} strokeWidth={2.5} />
                    <span className="hidden sm:inline">{r.status}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      );
    case "extract":
      return (
        <div className="grid gap-4 p-5 sm:grid-cols-[0.9fr_1.1fr]">
          <div {...pop(0)}>
            <div className="h-full rounded-xl border border-fg/10 bg-[#fbfaf8] dark:bg-surface-soft p-4">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-dim">
                <FileText size={13} /> {screen.file}
              </p>
              <div className="mt-4 space-y-2 font-serif text-[12px] italic leading-relaxed text-ink/70">
                {screen.lines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <div className="mt-4 space-y-1.5" aria-hidden>
                <span className="block h-1.5 w-[80%] rounded bg-fg/[0.07]" />
                <span className="block h-1.5 w-[64%] rounded bg-fg/[0.07]" />
                <span className="block h-1.5 w-[72%] rounded bg-fg/[0.07]" />
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <ul className="space-y-2">
              {screen.fields.map((f, i) => (
                <li key={f.label} {...pop(i + 1)}>
                  <div className={`rounded-lg border px-3 py-2 ${f.check ? "border-[#e2a400] bg-[#fffaeb] dark:bg-surface-soft" : "border-fg/10"}`}>
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-dim">{f.label}</span>
                    <span className={`mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold ${f.check ? "text-[#7a4a00] dark:text-[#a58553]" : "text-ink"}`}>
                      {f.check && <AlertCircle size={13} />}
                      {f.value}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <Button>{screen.action}</Button>
            </div>
          </div>
        </div>
      );
    case "draft":
      return (
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-3 border-b border-fg/[0.07] pb-3">
            <p className="text-[15px] font-bold text-ink">{screen.title}</p>
            <p className="text-[11.5px] font-semibold text-ink-dim">{screen.meta}</p>
          </div>
          <div className="mt-1 divide-y divide-fg/[0.06]">
            {screen.parts.map((p, i) => (
              <div key={p.label} {...pop(i)}>
                <div className="grid grid-cols-[76px_1fr] gap-3 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-dim">{p.label}</p>
                  <div className="text-[13.5px] leading-relaxed text-ink">
                    {p.check ? <mark className="rounded bg-[#fff1cc] dark:bg-[#fff1cc]/12 px-1 text-ink">{p.text}</mark> : p.text}
                    {p.check && (
                      <span className="mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-[#7a4a00] dark:text-[#a58553]">
                        <AlertCircle size={12} /> {p.check}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-fg/[0.07] pt-4">
            <span className="text-[11.5px] text-ink-dim">Saved only after signing</span>
            <Button>{screen.action}</Button>
          </div>
        </div>
      );
    case "risk":
      return (
        <div>
          <div className="grid grid-cols-[52px_1fr_92px] gap-3 border-b border-fg/[0.07] px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-dim sm:grid-cols-[56px_1fr_120px]">
            <span>{screen.day}</span>
            <span>Patient</span>
            <span>Chance of missing</span>
          </div>
          <ul className="divide-y divide-fg/[0.06]">
            {screen.rows.map((r, i) => (
              <li key={r.time} {...pop(i)}>
                <div className="grid grid-cols-[52px_1fr_92px] items-center gap-3 px-5 py-3.5 sm:grid-cols-[56px_1fr_120px]">
                  <span className="text-[12.5px] font-bold tabular-nums text-ink">{r.time}</span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold text-ink">{r.who}</span>
                    <span className="block truncate text-[12px] text-ink-dim">{r.why}</span>
                  </span>
                  <span>
                    <span className={`block text-[11.5px] font-bold ${RISK[r.risk].text}`}>{RISK[r.risk].label}</span>
                    <span className="mt-1 block h-1.5 rounded-full bg-fg/[0.07]">
                      <span className={`block h-full rounded-full ${RISK[r.risk].bar}`} />
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t border-fg/[0.07] px-5 py-4">
            <span className="text-[11.5px] text-ink-dim">Staff choose who gets a call</span>
            <Button>{screen.action}</Button>
          </div>
        </div>
      );
  }
}

/** An example of what gets built, drawn in HTML. Always labelled "Example". */
export default function StoryScreen({ screen, label }: { screen: Screen; label: string }) {
  return (
    <figure className="min-w-0">
      <div role="img" aria-label={`Example screen: ${label}`} className="overflow-hidden rounded-[20px] border border-fg/10 bg-card font-urbanist shadow-[0_1px_2px_rgba(11,15,25,0.05),0_30px_60px_-40px_rgba(11,15,25,0.35)]">
        <div aria-hidden>
          <div className="flex items-center gap-3 border-b border-fg/[0.07] px-5 py-3.5">
            <span className="truncate text-[13px] font-bold text-ink">{screen.app}</span>
            <span className="ml-auto rounded-full border border-fg/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-ink-dim">Example</span>
          </div>
          <Body screen={screen} />
        </div>
      </div>
      <style>{`
        .screen-in { animation: screen-in .5s cubic-bezier(.16,1,.3,1) both; }
        @keyframes screen-in { from { opacity: 0; transform: translateY(8px); } }
        @media (prefers-reduced-motion: reduce) { .screen-in { animation: none; } }
      `}</style>
    </figure>
  );
}
