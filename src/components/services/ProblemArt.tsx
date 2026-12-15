import { Fragment, type ReactNode } from "react";
import {
  Bug, CircleHelp, Clock, CreditCard, FileText, Gauge, Globe, Headset, Image as ImageIcon, Layers, Loader, Lock, Mail, MessageCircle, MessageSquare,
  MousePointer2, PenLine, Phone, Puzzle, Rocket, Search, Server, ShieldQuestion, ShoppingCart, Sparkles, Table2, Terminal, Undo2, Users, Video, type LucideIcon,
} from "lucide-react";
import s from "./problem-art.module.css";

/**
 * A small picture of each problem, shown on top of its card. Illustrations
 * only: no names, numbers or results. Decorative, the card's text says it all.
 */
export type ProblemArtName =
  | "leads" | "content" | "inbox" | "tasks" | "sync" | "answers"
  // AI Software Development
  | "scope" | "fragile" | "release" | "workaround" | "stretched" | "demo"
  // AI Integration & Infrastructure
  | "blind" | "security" | "legacy" | "unseen" | "scattered" | "deploy"
  // UI/UX & Product Design
  | "stuck" | "inconsistent" | "opinion" | "unclear" | "dropoff" | "specs"
  // Websites & Commerce
  | "unfound" | "slow" | "noaction" | "devchange" | "checkout" | "platform";

const PANEL = "rounded-xl border border-hairline-light bg-light-raised";
const ROW = `${PANEL} ${s.in} flex items-center gap-3 px-3 py-2.5`;
const TAG = "ml-auto shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold";
const WAIT = `${TAG} bg-amber-500/15 text-amber-700 dark:text-amber-300`;

/** a grey line standing in for text */
const Bar = ({ w }: { w: string }) => <span className={`block h-2 rounded-full bg-ink/10 ${w}`} />;

const delay = (i: number) => ({ animationDelay: `${i * 0.7}s` });

function Leads() {
  return (
    <div className="space-y-2">
      {[
        { w: "w-24", tag: "No email" },
        { w: "w-32", tag: "No phone" },
        { w: "w-20", tag: "Not checked" },
      ].map((r, i) => (
        <div key={r.tag} className={ROW} style={delay(i)}>
          <span className="h-7 w-7 shrink-0 rounded-full bg-brand/15" />
          <span className="space-y-1.5">
            <Bar w={r.w} />
            <Bar w="w-14" />
          </span>
          <span className={WAIT}>{r.tag}</span>
        </div>
      ))}
    </div>
  );
}

function Content() {
  const days = [
    { day: "Mon", Icon: PenLine },
    { day: "Tue", Icon: ImageIcon },
    { day: "Wed", Icon: null },
    { day: "Thu", Icon: Video },
    { day: "Fri", Icon: null },
  ];
  return (
    <div className={`${PANEL} p-3`}>
      <p className="mb-2.5 text-[12px] font-semibold text-ink-dim">This week&rsquo;s content</p>
      <div className="grid grid-cols-5 gap-2">
        {days.map(({ day, Icon }, i) => (
          <div key={day} className="text-center">
            <span className="text-[11px] text-ink-faint">{day}</span>
            {Icon ? (
              <span className={`${s.in} mt-1 grid h-16 place-items-center rounded-lg bg-brand/12 text-brand-text`} style={delay(i)}>
                <Icon size={16} />
              </span>
            ) : (
              <span className={`${s.wait} mt-1 grid h-16 place-items-center rounded-lg border border-dashed border-ink/20 text-[11px] text-ink-faint`}>Empty</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Inbox() {
  return (
    <div className="space-y-2">
      {[
        { Icon: MessageCircle, from: "Website chat", text: "Is this available?" },
        { Icon: Mail, from: "Email", text: "Can you send a quote?" },
        { Icon: Phone, from: "Missed call", text: "Call me back, please" },
      ].map(({ Icon, from, text }, i) => (
        <div key={from} className={ROW} style={delay(i)}>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-text">
            <Icon size={13} />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] leading-none text-ink-faint">{from}</span>
            <span className="mt-1 block truncate text-[12.5px] font-medium leading-none text-ink">{text}</span>
          </span>
          <span className={WAIT}>No reply</span>
        </div>
      ))}
    </div>
  );
}

function Tasks() {
  return (
    <div className="space-y-2">
      {["Copy orders into the sheet", "Build the weekly report", "Reschedule the meeting"].map((task, i) => (
        <div key={task} className={ROW} style={delay(i)}>
          <span className="h-4 w-4 shrink-0 rounded border-2 border-ink/20" />
          <span className="truncate text-[12.5px] font-medium text-ink">{task}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] text-ink-faint">
            <Clock size={12} className={s.tick} /> By hand
          </span>
        </div>
      ))}
    </div>
  );
}

function Sync() {
  return (
    <div className="text-center">
      <div className="flex items-center">
        {[Users, Headset, Table2].map((Icon, i) => (
          <Fragment key={i}>
            {i > 0 && <span className={`${s.wait} h-0 flex-1 border-t-2 border-dashed border-amber-500/50`} />}
            <span className={`${PANEL} ${s.in} flex w-[76px] flex-col items-center gap-2 py-3 text-brand-text`} style={delay(i)}>
              <Icon size={18} />
              <span className="text-[11px] font-semibold text-ink">{["CRM", "Helpdesk", "Sheet"][i]}</span>
            </span>
          </Fragment>
        ))}
      </div>
      <span className={`mt-4 inline-block rounded-full px-3 py-1 text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300`}>Copied across by hand</span>
    </div>
  );
}

function Answers() {
  return (
    <div className="space-y-2">
      <div className={`${PANEL} flex items-center gap-2.5 px-3 py-2.5`}>
        <Search size={14} className="shrink-0 text-brand-text" />
        <span className="truncate text-[12.5px] font-medium text-ink">Latest price list?</span>
      </div>
      {["price-list-old.pdf", "price-list-final.pdf", "price-list-final-2.pdf"].map((file, i) => (
        <div key={file} className={`${s.in} flex items-center gap-2 px-3 text-[12px] text-ink-dim`} style={delay(i)}>
          <FileText size={13} className="shrink-0 text-ink-faint" />
          <span className="truncate">{file}</span>
          <span className="ml-auto text-ink-faint">?</span>
        </div>
      ))}
    </div>
  );
}

/* ── shared pieces for the scenes below ─────────────────────────────── */

type RowSpec = { Icon?: LucideIcon; text: string; sub?: string; tag?: string; clock?: boolean };

/** a fixed line on top (the question, the request), not animated */
const Head = ({ Icon, text }: { Icon: LucideIcon; text: string }) => (
  <div className={`${PANEL} flex items-center gap-2.5 px-3 py-2.5`}>
    <Icon size={14} className="shrink-0 text-brand-text" />
    <span className="truncate text-[12.5px] font-medium text-ink">{text}</span>
  </div>
);

/** rows that arrive one after another, each with its waiting tag */
function Rows({ rows, head }: { rows: RowSpec[]; head?: ReactNode }) {
  return (
    <div className="space-y-2">
      {head}
      {rows.map(({ Icon, text, sub, tag, clock }, i) => (
        <div key={text} className={ROW} style={delay(i)}>
          {Icon && (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-text">
              <Icon size={13} />
            </span>
          )}
          <span className="min-w-0">
            {sub && <span className="mb-1 block text-[11px] leading-none text-ink-faint">{sub}</span>}
            <span className="block truncate text-[12.5px] font-medium leading-none text-ink">{text}</span>
          </span>
          {tag && <span className={WAIT}>{tag}</span>}
          {clock && (
            <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] text-ink-faint">
              <Clock size={12} className={s.tick} /> Waiting
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** the amber note under a scene */
const Note = ({ children }: { children: ReactNode }) => (
  <span className="mt-4 inline-block rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">{children}</span>
);

/** a speech bubble; mine sits on the right */
const Bubble = ({ text, mine = false, i }: { text: string; mine?: boolean; i: number }) => (
  <div className={`flex ${mine ? "justify-end" : ""}`}>
    <span className={`${s.in} max-w-[85%] truncate rounded-2xl px-3 py-2 text-[12.5px] font-medium ${mine ? "rounded-br-md bg-brand/12 text-ink" : `${PANEL} rounded-bl-md text-ink`}`} style={delay(i)}>
      {text}
    </span>
  </div>
);

/* ── AI Software Development ─────────────────────────────────────────── */

const Scope = () => (
  <Rows head={<Head Icon={Layers} text="First release: what goes in?" />} rows={["User accounts", "Payments", "Admin panel"].map((text) => ({ text, tag: "Must have" }))} />
);

const Fragile = () => (
  <Rows head={<Head Icon={PenLine} text="Change: add a discount field" />} rows={["Checkout", "Invoices", "Reports"].map((text) => ({ Icon: Bug, text, tag: "Broke" }))} />
);

const Release = () => (
  <Rows
    head={<Head Icon={Rocket} text="Release goes out tonight" />}
    rows={[
      { text: "Automated tests", tag: "None" },
      { text: "Checked by hand", clock: true },
      { text: "Rollback plan", tag: "Missing" },
    ]}
  />
);

const Workaround = () => <Rows rows={["Export to a spreadsheet", "Fix the rows by hand", "Import it back"].map((text) => ({ Icon: Table2, text, tag: "Workaround" }))} />;

function Stretched() {
  const cols = [
    { name: "To do", cards: 4 },
    { name: "Doing", cards: 1 },
    { name: "Done", cards: 0 },
  ];
  return (
    <div className="text-center">
      <div className="grid grid-cols-3 gap-2 text-left">
        {cols.map((c, ci) => (
          <div key={c.name} className={`${PANEL} min-h-[118px] p-2`}>
            <p className="mb-2 text-[11px] font-semibold text-ink-dim">{c.name}</p>
            <div className="space-y-1.5">
              {Array.from({ length: c.cards }, (_, i) => (
                <span key={i} className={`${s.in} block rounded-md bg-brand/10 px-2 py-1.5`} style={delay(ci + i * 0.4)}>
                  <Bar w={i % 2 ? "w-10" : "w-14"} />
                </span>
              ))}
              {c.cards === 0 && <span className={`${s.wait} block rounded-md border border-dashed border-ink/20 py-3 text-center text-[11px] text-ink-faint`}>Empty</span>}
            </div>
          </div>
        ))}
      </div>
      <Note>Busy keeping it running</Note>
    </div>
  );
}

const Demo = () => (
  <Rows
    head={<Head Icon={Sparkles} text="Worked in the demo" />}
    rows={[
      { sub: "Real users", text: "Wrong answers", tag: "Live" },
      { sub: "Real data", text: "Too slow", tag: "Live" },
      { sub: "Real costs", text: "No limits set", tag: "Live" },
    ]}
  />
);

/* ── AI Integration & Infrastructure ─────────────────────────────────── */

const Blind = () => (
  <div className="space-y-2">
    <Bubble mine text="Where is my order?" i={0} />
    <Bubble text="Sorry, I can't see your order system." i={1} />
    <Bubble mine text="Then what can you see?" i={2} />
  </div>
);

const Security = () => (
  <Rows head={<Head Icon={ShieldQuestion} text="Security review" />} rows={["Who can see the data?", "Where is it stored?", "Is anything logged?"].map((text) => ({ text, tag: "No answer" }))} />
);

function Legacy() {
  return (
    <div className="text-center">
      <div className="flex items-center">
        <span className={`${PANEL} ${s.in} flex w-[92px] flex-col items-center gap-2 py-3 text-brand-text`} style={delay(0)}>
          <Sparkles size={18} />
          <span className="text-[11px] font-semibold text-ink">New AI tool</span>
        </span>
        <span className={`${s.wait} h-0 flex-1 border-t-2 border-dashed border-amber-500/50`} />
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
          <Lock size={14} />
        </span>
        <span className={`${s.wait} h-0 flex-1 border-t-2 border-dashed border-amber-500/50`} />
        <span className={`${PANEL} ${s.in} flex w-[92px] flex-col items-center gap-2 py-3 text-ink-faint`} style={delay(1)}>
          <Server size={18} />
          <span className="text-[11px] font-semibold text-ink">Old core system</span>
        </span>
      </div>
      <Note>No way in</Note>
    </div>
  );
}

const Unseen = () => (
  <Rows
    rows={[
      { Icon: Gauge, text: "AI spend this month", tag: "Unknown" },
      { Icon: Bug, text: "Failed requests", tag: "Unknown" },
      { Icon: MessageCircle, text: "A customer reports it first", tag: "Alert" },
    ]}
  />
);

const Scattered = () => (
  <Rows
    head={<Head Icon={Users} text="One customer, three records" />}
    rows={[
      { Icon: ShoppingCart, sub: "Shop", text: "Active", tag: "Mismatch" },
      { Icon: Users, sub: "CRM", text: "New lead", tag: "Mismatch" },
      { Icon: CreditCard, sub: "Billing", text: "Closed", tag: "Mismatch" },
    ]}
  />
);

function Deploy() {
  return (
    <div className="text-center">
      <div className={`${PANEL} p-3 text-left`}>
        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-ink-dim">
          <Terminal size={12} /> Release steps
        </p>
        {["connect to the server", "run the deploy script", "restart, then check"].map((line, i) => (
          <p key={line} className={`${s.in} font-mono text-[11.5px] leading-6 text-ink`} style={delay(i)}>
            <span className="text-brand-text">$</span> {line}
          </p>
        ))}
      </div>
      <Note>Only one person knows the steps</Note>
    </div>
  );
}

/* ── UI/UX & Product Design ──────────────────────────────────────────── */

function Stuck() {
  return (
    <div className={`${PANEL} relative p-3`}>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={`${s.in} grid h-10 place-items-center rounded-lg border border-hairline-light`} style={delay(i * 0.5)}>
            <Bar w="w-8" />
          </span>
        ))}
      </div>
      <span className={`${s.wait} absolute bottom-2 right-6 flex items-center gap-1 text-ink`}>
        <MousePointer2 size={16} className="fill-light-raised" />
        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">Where do I start?</span>
      </span>
    </div>
  );
}

function Inconsistent() {
  const styles = [
    "rounded-full bg-brand text-white",
    "rounded-none border-2 border-ink/40 text-ink",
    "rounded-md bg-ink/10 uppercase tracking-wider text-ink-dim",
  ];
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-3">
        {styles.map((st, i) => (
          <span key={st} className={`${s.in} px-4 py-2 text-[12px] font-semibold ${st}`} style={delay(i)}>
            Save
          </span>
        ))}
      </div>
      <Note>Same button, three styles</Note>
    </div>
  );
}

const Opinion = () => (
  <div className="text-center">
    <div className="space-y-2 text-left">
      <Bubble text="Make the logo bigger." i={0} />
      <Bubble mine text="I'd prefer it in blue." i={1} />
      <Bubble text="Users will love this." i={2} />
    </div>
    <Note>Not tried with a single user</Note>
  </div>
);

const Unclear = () => (
  <div className="space-y-2">
    <div className={`${PANEL} flex items-center gap-2.5 px-3 py-2.5`}>
      <Sparkles size={14} className="shrink-0 text-brand-text" />
      <span className="truncate text-[12.5px] font-medium text-ink">Done. Your records were updated.</span>
    </div>
    <Bubble mine text="Which records? What changed?" i={1} />
    <div className={`flex justify-end`}>
      <span className={`${s.in} flex items-center gap-1.5 rounded-2xl rounded-br-md bg-brand/12 px-3 py-2 text-[12.5px] font-medium text-ink`} style={delay(2)}>
        <Undo2 size={13} /> Can I undo it?
      </span>
    </div>
  </div>
);

function Dropoff() {
  const steps = [
    { name: "Sign up", w: "w-full" },
    { name: "Verify email", w: "w-[68%]" },
    { name: "Set up profile", w: "w-[38%]" },
    { name: "First real use", w: "w-[14%]" },
  ];
  return (
    <div className="space-y-2.5">
      {steps.map((st, i) => (
        <div key={st.name} className={`${s.in} grid grid-cols-[96px_1fr] items-center gap-3`} style={delay(i)}>
          <span className="truncate text-[12px] font-medium text-ink">{st.name}</span>
          <span className="h-5 rounded-md bg-ink/[0.05]">
            <span className={`block h-full rounded-md ${i === steps.length - 1 ? `${s.wait} bg-amber-500/40` : "bg-brand/25"} ${st.w}`} />
          </span>
        </div>
      ))}
    </div>
  );
}

const Specs = () => (
  <Rows
    head={<Head Icon={CircleHelp} text="Building the new screen" />}
    rows={[
      { text: "Empty state", tag: "Missing" },
      { text: "Error message", tag: "Guessed" },
      { text: "Phone layout", tag: "Guessed" },
    ]}
  />
);

/* ── Websites & Commerce ─────────────────────────────────────────────── */

function Unfound() {
  return (
    <div className="space-y-2">
      <Head Icon={Search} text="What you sell, near me" />
      {["w-28", "w-24", "w-32"].map((w, i) => (
        <div key={w} className={`${s.in} flex items-center gap-2 px-3`} style={delay(i)}>
          <Globe size={13} className="shrink-0 text-ink-faint" />
          <Bar w={w} />
        </div>
      ))}
      <div className={`${s.wait} flex items-center gap-2 rounded-xl border border-dashed border-ink/20 px-3 py-2 text-[12px] text-ink-faint`}>
        Your site <span className={WAIT}>Not shown</span>
      </div>
    </div>
  );
}

function Slow() {
  return (
    <div className="space-y-2">
      <div className={`${PANEL} px-3 py-2.5`}>
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-ink">
          <Loader size={14} className={`${s.tick} text-brand-text`} /> Loading your page…
        </div>
        <span className="mt-2 block h-1.5 rounded-full bg-ink/[0.06]">
          <span className={`${s.wait} block h-full w-1/4 rounded-full bg-amber-500/60`} />
        </span>
      </div>
      <Rows rows={["Large images", "Theme scripts", "Chat widget"].map((text) => ({ text, tag: "Loading" }))} />
    </div>
  );
}

function NoAction() {
  return (
    <div className="text-center">
      <div className={`${PANEL} relative p-3`}>
        <Bar w="mx-auto w-32" />
        <div className="mt-3 flex justify-center gap-2">
          {["Learn more", "Read more", "See more"].map((b, i) => (
            <span key={b} className={`${s.in} rounded-full border border-hairline-light px-2.5 py-1 text-[11px] font-semibold text-ink-dim`} style={delay(i)}>
              {b}
            </span>
          ))}
        </div>
        <MousePointer2 size={16} className={`${s.wait} absolute bottom-1 right-4 fill-light-raised text-ink`} />
      </div>
      <Note>No clear next step</Note>
    </div>
  );
}

const DevChange = () => <Rows rows={["Change the banner text", "Swap a product photo", "Fix a typo on pricing"].map((text) => ({ Icon: MessageSquare, text, clock: true }))} />;

const Checkout = () => (
  <Rows
    head={<Head Icon={ShoppingCart} text="Checkout" />}
    rows={[
      { text: "Create an account first", tag: "Extra step" },
      { text: "Shipping added at the end", tag: "Surprise" },
      { Icon: CreditCard, text: "Payment page", tag: "Slow" },
    ]}
  />
);

const Platform = () => (
  <Rows rows={["Sell in a new country", "Offer subscriptions", "Connect the stock system"].map((text) => ({ Icon: Puzzle, text, tag: "Not supported" }))} />
);

const ART: Record<ProblemArtName, () => React.ReactNode> = {
  leads: Leads, content: Content, inbox: Inbox, tasks: Tasks, sync: Sync, answers: Answers,
  scope: Scope, fragile: Fragile, release: Release, workaround: Workaround, stretched: Stretched, demo: Demo,
  blind: Blind, security: Security, legacy: Legacy, unseen: Unseen, scattered: Scattered, deploy: Deploy,
  stuck: Stuck, inconsistent: Inconsistent, opinion: Opinion, unclear: Unclear, dropoff: Dropoff, specs: Specs,
  unfound: Unfound, slow: Slow, noaction: NoAction, devchange: DevChange, checkout: Checkout, platform: Platform,
};

export default function ProblemArt({ name }: { name: ProblemArtName }) {
  const Art = ART[name];
  return (
    <div aria-hidden className="flex min-h-[180px] flex-1 flex-col justify-center overflow-hidden rounded-xl bg-light-surface px-4 font-urbanist max-sm:min-h-[150px] max-sm:px-3">
      {/* phones: the drawing shrinks to fit the narrower slider card */}
      <div className="max-sm:[zoom:0.82]">
        <Art />
      </div>
    </div>
  );
}
