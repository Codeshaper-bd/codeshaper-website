/**
 * What the CMS answers when a visitor prepares or confirms an inquiry or a booking, checked as strictly
 * as the assistant's answers: anything that does not fit is dropped, so the screen never shows a state the
 * server did not report. Success exists only as `status: "done"` with a reference. No imports.
 */
export type Preview = {
  contact: { name: string; email: string; phone: string; message: string };
  brief: null | { version: number; fields: Record<string, string | string[]>; suggestions: string[] };
  interests: string[];
  meeting?: { start: string; minutes: number; timezone: string; type: string };
};
export type Meeting = { start: string; end: string; minutes: number; type: string; reference: string };
export type ActionView = {
  id: string;
  kind: "inquiry" | "booking";
  status: "prepared" | "executing" | "done" | "failed";
  approval?: string;
  expires_at?: string;
  preview?: Preview;
  reference?: string;
  simulated?: boolean;
  meeting?: Meeting;
  /** inquiry sent to the team: the words the visitor reads while waiting for a person */
  handoff?: { message: string };
  error?: string;
};
export type Availability = { simulated: boolean; timezone: string; meeting_type: { id: string; label: string; minutes: number }; days: { date: string; slots: string[] }[] };

export const ACTION_ERRORS = [
  "invalid_request", "invalid_contact", "stale_brief", "approval_mismatch", "slot_unavailable", "booking_unavailable", "submission_failed", "needs_team", "in_progress",
  "expired", "already_done", "too_many_actions", "conflict", "not_found", "session_expired", "rate_limited", "unavailable", "forbidden", "invalid_response",
] as const;
export type ActionErrorCode = (typeof ACTION_ERRORS)[number];
export type ActionError = { code: ActionErrorCode; retryable: boolean; retry: "none" | "same_id" | "new_attempt"; fields?: Record<string, string>; availability?: Availability; action?: ActionView; notified?: boolean };

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;
const strs = (v: unknown, count: number, max: number): v is string[] => Array.isArray(v) && v.length <= count && v.every((s) => str(s, max));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const BRIEF_KEYS = ["goal", "users", "platforms", "integrations", "timeline", "budget", "constraints", "features"];

function preview(v: unknown): Preview | null {
  if (!isRec(v) || !isRec(v.contact)) return null;
  const c = v.contact;
  if (!str(c.name, 120) || !str(c.email, 255) || !str(c.phone, 40) || !str(c.message, 2000)) return null;
  let brief: Preview["brief"] = null;
  if (v.brief !== null) {
    const b = v.brief;
    if (!isRec(b) || !Number.isInteger(b.version) || !isRec(b.fields) || !strs(b.suggestions, 8, 200)) return null;
    const fields: Record<string, string | string[]> = {};
    for (const [k, val] of Object.entries(b.fields)) {
      if (!BRIEF_KEYS.includes(k)) return null;
      if (k === "features" ? !strs(val, 12, 200) : !str(val, 400)) return null;
      fields[k] = val as string | string[];
    }
    brief = { version: b.version as number, fields, suggestions: b.suggestions };
  }
  if (!strs(v.interests, 6, 100)) return null;
  const out: Preview = { contact: { name: c.name, email: c.email, phone: c.phone, message: c.message }, brief, interests: v.interests };
  if (v.meeting !== undefined) {
    const m = v.meeting;
    if (!isRec(m) || typeof m.start !== "string" || !INSTANT.test(m.start) || !Number.isInteger(m.minutes) || !str(m.timezone, 40) || !str(m.type, 80)) return null;
    out.meeting = { start: m.start, minutes: m.minutes as number, timezone: m.timezone, type: m.type };
  }
  return out;
}

export function parseAvailability(v: unknown): Availability | null {
  if (!isRec(v) || typeof v.simulated !== "boolean" || !str(v.timezone, 40) || !isRec(v.meeting_type) || !Array.isArray(v.days) || v.days.length > 7) return null;
  const t = v.meeting_type;
  if (!str(t.id, 20) || !str(t.label, 80) || !Number.isInteger(t.minutes)) return null;
  const days: Availability["days"] = [];
  for (const d of v.days) {
    if (!isRec(d) || typeof d.date !== "string" || !DATE.test(d.date) || !Array.isArray(d.slots) || d.slots.length > 12 || !d.slots.every((s) => typeof s === "string" && INSTANT.test(s))) return null;
    days.push({ date: d.date, slots: d.slots as string[] });
  }
  return { simulated: v.simulated, timezone: v.timezone, meeting_type: { id: t.id, label: t.label, minutes: t.minutes as number }, days };
}

export function parseAction(v: unknown): ActionView | null {
  if (!isRec(v) || typeof v.id !== "string" || !UUID.test(v.id) || (v.kind !== "inquiry" && v.kind !== "booking")) return null;
  if (!["prepared", "executing", "done", "failed"].includes(v.status as string)) return null;
  const out: ActionView = { id: v.id.toLowerCase(), kind: v.kind, status: v.status as ActionView["status"] };
  if (v.status === "done") {
    // success is a reference the server made after storing, and for a booking the meeting it made
    if (typeof v.reference !== "string" || !/^CS-[A-Z0-9]{8}$/.test(v.reference) || typeof v.simulated !== "boolean") return null;
    out.reference = v.reference;
    out.simulated = v.simulated;
    if (v.meeting !== undefined) {
      const m = v.meeting;
      if (!isRec(m) || typeof m.start !== "string" || !INSTANT.test(m.start) || typeof m.end !== "string" || !INSTANT.test(m.end) || !Number.isInteger(m.minutes) || !str(m.type, 80) || !str(m.reference, 64)) return null;
      out.meeting = { start: m.start, end: m.end, minutes: m.minutes as number, type: m.type, reference: m.reference };
    }
    if (v.kind === "booking" && !out.meeting) return null;
    if (isRec(v.handoff) && str(v.handoff.message, 600)) out.handoff = { message: v.handoff.message };
  }
  if (v.status === "prepared" && v.preview !== undefined) {
    const p = preview(v.preview);
    if (!p || typeof v.approval !== "string" || !/^[0-9a-f]{64}$/.test(v.approval) || typeof v.expires_at !== "string") return null;
    out.preview = p;
    out.approval = v.approval;
    out.expires_at = v.expires_at;
  }
  if (typeof v.error === "string") out.error = v.error.slice(0, 40);
  return out;
}

export function parseActionError(v: unknown): ActionError | null {
  if (!isRec(v) || !isRec(v.error)) return null;
  const e = v.error;
  if (!(ACTION_ERRORS as readonly unknown[]).includes(e.code) || typeof e.retryable !== "boolean" || !["none", "same_id", "new_attempt"].includes(e.retry as string)) return null;
  const out: ActionError = { code: e.code as ActionErrorCode, retryable: e.retryable, retry: e.retry as ActionError["retry"] };
  if (isRec(e.fields)) {
    const fields: Record<string, string> = {};
    for (const [k, m] of Object.entries(e.fields)) if (["name", "email", "phone", "message"].includes(k) && str(m, 200)) fields[k] = m;
    out.fields = fields;
  }
  if (e.availability !== undefined) out.availability = parseAvailability(e.availability) ?? undefined;
  if (e.action !== undefined) out.action = parseAction(e.action) ?? undefined;
  if (typeof e.notified === "boolean") out.notified = e.notified;
  return out;
}
