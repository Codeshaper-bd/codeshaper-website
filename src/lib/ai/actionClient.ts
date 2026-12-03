/**
 * The browser's side of inquiries and bookings. Every call is an ordinary request to this website, which
 * passes it on signed to the CMS: no model is involved and nothing here is guessed. A lost reply is asked
 * again with the SAME action id and approval, which the CMS answers with the same result, never a second
 * lead or meeting. Success is only what parseAction accepted from the server.
 */
import { parseAction, parseActionError, parseAvailability, type ActionError, type ActionView, type Availability } from "./actionContract.ts";

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: ActionError };
type Deps = { fetch?: typeof fetch; wait?: (ms: number) => Promise<void> };
export type PrepareBody = {
  action_id: string;
  kind: "inquiry" | "booking";
  contact: { name: string; email: string; phone: string; message: string };
  include_brief: boolean;
  slot?: string;
  timezone?: string;
  meeting_type?: string;
};

const LOST: ActionError = { code: "unavailable", retryable: true, retry: "same_id" };
const TRIES = 3;

export function createActionClient(deps: Deps = {}) {
  const call = deps.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const wait = deps.wait ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));

  async function request<T>(path: string, init: RequestInit, pick: (data: unknown) => T | null): Promise<Outcome<T>> {
    try {
      const r = await call(`/api/ai/${path}`, { ...init, headers: { "Content-Type": "application/json" }, credentials: "same-origin", cache: "no-store" });
      const data: unknown = await r.json().catch(() => null);
      if (r.ok) {
        const value = pick(data);
        return value ? { ok: true, value } : { ok: false, error: { code: "invalid_response", retryable: true, retry: "same_id" } };
      }
      // the website's own refusals (rate limit, bad shape) use the assistant's error shape: close enough to read
      return { ok: false, error: parseActionError(data) ?? LOST };
    } catch {
      return { ok: false, error: LOST };
    }
  }
  const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

  return {
    availability: (timezone: string) => request<Availability>("booking/availability", post({ timezone }), (d) => parseAvailability((d as { availability?: unknown } | null)?.availability)),
    prepare: (body: PrepareBody) => request<ActionView>("actions", post(body), (d) => parseAction((d as { action?: unknown } | null)?.action)),
    show: (id: string) => request<ActionView>(`actions/${id}`, { method: "GET" }, (d) => parseAction((d as { action?: unknown } | null)?.action)),
    /** Safe to repeat: the server returns the first result for the same id and approval. */
    async confirm(id: string, approval: string): Promise<Outcome<ActionView>> {
      let last: Outcome<ActionView> = { ok: false, error: LOST };
      for (let i = 0; i < TRIES; i++) {
        last = await request<ActionView>(`actions/${id}/confirm`, post({ approval }), (d) => parseAction((d as { action?: unknown } | null)?.action));
        const again = !last.ok && last.error.retry === "same_id" && ["unavailable", "in_progress", "invalid_response"].includes(last.error.code);
        // a failure the CMS reported itself (it saved nothing) is shown, not hidden by a blind retry
        if (last.ok || !again) return last;
        if (i < TRIES - 1) await wait((i + 1) * 1000);
      }
      return last;
    },
  };
}
