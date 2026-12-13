import { Fragment } from "react";
import { Clock, FileText, Headset, Image as ImageIcon, Mail, MessageCircle, PenLine, Phone, Search, Table2, Users, Video } from "lucide-react";
import s from "./problem-art.module.css";

/**
 * A small picture of each problem, shown on top of its card. Illustrations
 * only: no names, numbers or results. Decorative, the card's text says it all.
 */
export type ProblemArtName = "leads" | "content" | "inbox" | "tasks" | "sync" | "answers";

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

const ART: Record<ProblemArtName, () => React.ReactNode> = { leads: Leads, content: Content, inbox: Inbox, tasks: Tasks, sync: Sync, answers: Answers };

export default function ProblemArt({ name }: { name: ProblemArtName }) {
  const Art = ART[name];
  return (
    <div aria-hidden className="flex min-h-[180px] flex-1 flex-col justify-center overflow-hidden rounded-xl bg-light-surface px-4 font-urbanist">
      <Art />
    </div>
  );
}
