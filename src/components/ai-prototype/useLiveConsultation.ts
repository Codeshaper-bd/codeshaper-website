"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAiClient } from "@/lib/ai/client";
import { parseResponse, type AssistantResponse, type BriefFields } from "@/lib/ai/contract";
import { ended, NOTICE_VERSION, outcomeOf, touched, trackSession, type Clock, type SessionTimes } from "@/lib/ai/live";
import { demoDays, separateContact, type Contact } from "@/lib/ai/actions";
import type { Proposal } from "@/lib/ai/proposals";
import { newSession, type Scenario, type Session } from "@/lib/ai/mockConsultant";
import type { Consultation, Message, Problem, Reply } from "./useConsultation";

/**
 * The conversation connected to the website's gateway and, behind it, the CMS with its FAKE provider.
 *
 * From the server: the words of each answer, the session, limits, cost control and every failure,
 * and the components and actions of an answer, drawn only after parseResponse has checked them
 * against the closed list in contract.ts. Anything else is plain text.
 * Not generated here any more: cards, suggested replies or a brief made up in the browser. What is
 * left is the visitor's own brief editing and the two labelled local steps (message to the team,
 * demonstration times), which the visitor opens and which do not use AI.
 */
export function useLiveConsultation(announce: (text: string) => void, onContact: (details: Partial<Contact>) => void, page: () => string | undefined = () => undefined, onOpenForm?: (kind: "contact" | "booking") => void): Consultation {
  const [client] = useState(() => createAiClient());
  const [messages, setMessages] = useState<Message[]>([]);
  const [brief, setBrief] = useState<BriefFields>(() => newSession().brief);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState<Clock | null>(null);
  const simulation = useRef<Session>(newSession());
  const hasSession = useRef(false);
  /** a new session being opened after "New conversation"; a message waits for it instead of opening a second one */
  const opening = useRef<Promise<Problem | null> | null>(null);
  /** forms already shown in this conversation: one the assistant opens by itself is not opened twice */
  const formsShown = useRef({ contact: false, booking: false });
  /** the server ended the session: a new one is started only when the visitor chooses to */
  const lapsed = useRef(false);
  /** counts sessions: a late answer about an earlier one must not end the current one */
  const sessionNo = useRef(0);
  const pending = useRef<{ id: number; requestId: string } | null>(null);
  /** bumped by "new conversation": answers to an earlier one are ignored */
  const generation = useRef(0);
  /** the newest team word this window has seen: the polling cursor */
  const staffAfter = useRef(0);
  /** the team is writing right now, and who they are (shown as their face beside the dots) */
  const [teamTyping, setTeamTyping] = useState<{ author?: string; avatar?: string | null } | null>(null);
  const wasTyping = useRef(false);
  const wasPinging = useRef(false);
  const lastPing = useRef(0);
  /** the team holds this conversation: visitor words go to them silently, with no thinking bubble */
  const teamHolds = useRef(false);
  const nextId = useRef(1);

  const patch = (id: number, change: Partial<Reply>) => setMessages((all) => all.map((m) => (m.id === id && m.from === "assistant" ? { ...m, ...change } : m)));
  const noteSession = (info: SessionTimes, serverNow: number | null) => {
    hasSession.current = true;
    lapsed.current = false;
    sessionNo.current++;
    setClock(trackSession(info, Date.now(), serverNow ?? Date.now()));
  };
  /** an answer is activity: the server has just moved the idle end */
  const active = () => setClock((c) => (c ? touched(c, Date.now()) : c));
  const over = () => {
    hasSession.current = false;
    lapsed.current = true;
    teamHolds.current = false;
    setTeamTyping(null);
    wasTyping.current = false;
    wasPinging.current = false;
    setClock((c) => (c ? ended(c, Date.now()) : c));
  };

  const start = async (fresh = false): Promise<Problem | null> => {
    try {
      const r = await client.start(NOTICE_VERSION, fresh);
      if (r.ok && r.session) {
        noteSession(r.session, r.serverNow);
        return null;
      }
      // the gateway being switched off looks like a missing address
      return r.error?.code === "not_found" ? "unavailable" : (r.error?.code ?? "unavailable");
    } catch {
      return "network";
    }
  };

  type Work = { requestId: string; said: string; retryOf?: string; page?: string };

  const deliver = async (id: number, work: Work, silent = false) => {
    const mine = generation.current;
    pending.current = { id, requestId: work.requestId };
    setBusy(true);
    announce("CodeShaper AI is preparing a reply");
    const done = (change: Partial<Reply>, say: string) => {
      if (mine !== generation.current) return;
      pending.current = null;
      setBusy(false);
      patch(id, { stopping: false, ...change });
      announce(say);
    };

    if (lapsed.current) return done({ state: "problem", problem: "session_expired", retry: "new_attempt" }, "Your session has ended");
    if (opening.current) await opening.current;
    if (!hasSession.current) {
      const problem = await start();
      if (mine !== generation.current) return;
      if (problem) return done({ state: "problem", problem, retry: "same_id" }, "The assistant could not be reached");
    }
    let shown = "";
    const onText = (piece: string) => {
      if (mine !== generation.current) return;
      shown += piece;
      patch(id, { state: "streaming", text: shown });
    };
    let response: AssistantResponse;
    try {
      response = work.retryOf ? await client.newAttempt(work.retryOf, onText, undefined, work.requestId, work.page) : await client.send(work.said, onText, { requestId: work.requestId, page: work.page });
    } catch {
      return done({ state: "problem", problem: "network", retry: "same_id" }, "The connection dropped");
    }
    if (mine !== generation.current) return;
    if (response.session) active();
    const outcome = outcomeOf(response);
    if (outcome.state === "cancelled") return done({ state: "cancelled", retry: outcome.retry }, "Reply stopped");
    if (outcome.state === "problem") {
      if (outcome.problem === "session_expired") over();
      return done({ state: "problem", problem: outcome.problem, retry: outcome.retry, retryAfter: response.error?.retry_after }, "The reply did not arrive");
    }
    // the team holds this conversation: the server kept the words without asking a model.
    // No placeholder reply at all — the form's waiting words (or the team's own first reply
    // above) already told the visitor a person has it, and repeating a notice on every
    // message only buries the conversation. The words still reach the team, silently.
    if (response.team === true) {
      teamHolds.current = true;
      setMessages((all) => all.filter((m) => !(m.id === id && m.from === "assistant")));
      pending.current = null;
      setBusy(false);
      announce("Sent to the team.");
      return;
    }
    teamHolds.current = false;
    if (silent) {
      // handed back mid-flight: the assistant really did answer — show it, bubble or not
      setMessages((all) => [...all, { id: nextId.current++, from: "assistant", state: "done", asked: work.said, text: response.text, response, requestId: work.requestId }]);
      pending.current = null;
      setBusy(false);
      announce(`CodeShaper AI: ${response.text}`);
    } else {
      // only what the server sent and the contract accepted (response.components, response.actions)
      done({ state: "done", text: response.text, response }, `CodeShaper AI: ${response.text}`);
    }
    // the visitor asked for a call or for the team: the form opens in the conversation, no button to find
    const kinds = (response.components ?? []).map((c) => c.type);
    const wanted = kinds.includes("consultation") ? "booking" : kinds.includes("contact_preview") ? "contact" : null;
    if (wanted && !formsShown.current[wanted]) open(wanted);
  };

  const send = (text: string) => {
    if (!text.trim() || pending.current) return false;
    // contact details are taken out here, before anything goes to the server
    const { forAssistant, shown, contact } = separateContact(text.trim());
    const kept = Object.keys(contact).length > 0;
    if (kept) onContact(contact);
    const visitor = nextId.current++;
    const id = nextId.current++;
    const requestId = crypto.randomUUID();
    // the address at the moment of asking: another try reads the same page, a new question reads the new one
    const asked = page();
    if (teamHolds.current) {
      // the team has this conversation: the words go to them with no thinking bubble at all —
      // nobody is thinking; a person will reply when they reply
      setMessages((all) => [...all, { id: visitor, from: "visitor", text: shown, kept }]);
      void deliver(visitor, { requestId, said: forAssistant, page: asked }, true);
      return true;
    }
    setMessages((all) => [...all, { id: visitor, from: "visitor", text: shown, kept }, { id, from: "assistant", state: "thinking", asked: forAssistant, text: "", requestId, page: asked }]);
    void deliver(id, { requestId, said: forAssistant, page: asked });
    return true;
  };

  /** Does only what the server allows: the same delivery again, or a new attempt that may be charged. */
  const retry = (id: number) => {
    const m = messages.find((x) => x.id === id);
    if (!m || m.from !== "assistant" || !m.requestId || pending.current) return;
    const expired = m.problem === "session_expired";
    // a new session knows nothing of the old request: the words are sent as a new one
    const fresh = expired || m.retry === "new_attempt";
    const requestId = fresh ? crypto.randomUUID() : m.requestId;
    patch(id, { state: "thinking", text: "", problem: undefined, response: undefined, requestId });
    void (async () => {
      if (expired) await start(true);
      await deliver(id, { requestId, said: m.asked, page: m.page, retryOf: m.retry === "new_attempt" && !expired ? m.requestId : undefined });
    })();
  };

  /** Asks the server to stop. The answer that follows says what happened; the call may still be charged. */
  const stop = () => {
    const now = pending.current;
    if (!now) return;
    patch(now.id, { stopping: true });
    announce("Asking to stop. A call already made may still be charged.");
    client.cancel(now.requestId).catch(() => patch(now.id, { stopping: false }));
  };

  const clear = () => {
    generation.current++;
    staffAfter.current = 0;
    teamHolds.current = false;
    setTeamTyping(null);
    wasTyping.current = false;
    wasPinging.current = false;
    lastPing.current = 0;
    pending.current = null;
    simulation.current = newSession();
    setBusy(false);
    setMessages([]);
    setBrief(simulation.current.brief);
    setConfirmed(false);
  };

  /** A new conversation ends the old session, which erases its words on the server. */
  const reset = () => {
    clear();
    formsShown.current = { contact: false, booking: false };
    lapsed.current = false;
    if (!hasSession.current) return;
    hasSession.current = false;
    setClock(null);
    // the old session ends, then a new one opens at once: live voice and dictation need a session before anything is typed
    const next = client
      .end()
      .catch(() => {})
      .then(() => start(true))
      .finally(() => {
        if (opening.current === next) opening.current = null;
      });
    opening.current = next;
  };

  const open = (kind: "contact" | "booking") => {
    if (formsShown.current[kind]) return;
    onOpenForm?.(kind);
    formsShown.current[kind] = true;
    const id = nextId.current++;
    const proposal: Proposal =
      kind === "contact" ? { type: "contact_capture", include_brief: true } : { type: "booking_calendar", demo: true, duration_minutes: 30, days: demoDays(Date.now()) };
    const text = kind === "contact" ? "Here is a message to the team. This part does not use AI." : "Here are some demonstration times. This part does not use AI.";
    setMessages((all) => [...all, { id, from: "assistant", state: "done", asked: "", text, proposals: [proposal], local: true }]);
    announce(text);
  };

  /** A finished form may be asked for again: forget that it was shown, so the next ask reopens it. */
  const resetForm = (kind: "contact" | "booking") => {
    formsShown.current[kind] = false;
  };

  /** A system step's own words (e.g. once the team form is sent), with no model turn behind them. */
  const say = (text: string) => {
    const id = nextId.current++;
    setMessages((all) => [...all, { id, from: "assistant", state: "done", asked: "", text, local: true }]);
    teamHolds.current = true;
    announce(text);
  };

  const restore = useCallback(async () => {
    try {
      const data = await client.restore();
      if (!data?.session || !Array.isArray(data.messages)) return false;
      noteSession(data.session, data.serverNow);
      const restored: Message[] = data.messages.flatMap((m: { request_id: string; text: string; response: unknown }) => {
        const response = parseResponse(m.response);
        if (!response) return [];
        const outcome = outcomeOf(response);
        const reply: Reply = {
          id: nextId.current + 1, from: "assistant", asked: m.text, requestId: m.request_id, text: response.text,
          ...(outcome.state === "done" ? { state: "done", response } : outcome.state === "cancelled" ? { state: "cancelled", retry: outcome.retry } : { state: "problem", problem: outcome.problem, retry: outcome.retry }),
        };
        const said: Message = { id: nextId.current, from: "visitor", text: m.text };
        nextId.current += 2;
        return [said, reply];
      });
      // never over a conversation already on screen
      setMessages((all) => (all.length ? all : restored));
      if (restored.some((m) => m.from === "assistant" && (m.response?.team === true || m.text.startsWith("Please wait here — a member of our team")))) {
        teamHolds.current = true;
      }
      return true;
    } catch {
      return false;
    }
    // only the client is used from outside, and it never changes
  }, [client]);

  /**
   * The visitor is writing: ping about once a second while the draft has words, and stop at
   * once when it is cleared, so the panel's "..." fades with the writing, not seconds later.
   */
  const typePing = useCallback(
    (text: string) => {
      if (!hasSession.current || lapsed.current) return;
      if (!text.trim()) {
        if (wasPinging.current) {
          wasPinging.current = false;
          lastPing.current = 0;
          void client.typing(true);
        }
        return;
      }
      const now = Date.now();
      if (now - lastPing.current < 1_000) return;
      wasPinging.current = true;
      lastPing.current = now;
      void client.typing();
    },
    [client],
  );

  // While a session is open, ask every few seconds whether the team wrote or is writing: their
  // words join this conversation as their own turns, and the dots show while they type. The
  // cursor only moves forward, so nothing repeats.
  useEffect(() => {
    const tick = async () => {
      if (!hasSession.current || lapsed.current) return;
      const mine = generation.current;
      try {
        const feed = await client.staffMessages(staffAfter.current);
        if (!feed || mine !== generation.current) return;
        const typing = feed.staff_typing === true && !feed.messages.length;
        setTeamTyping(typing ? { author: feed.staff_author ?? undefined, avatar: feed.staff_avatar ?? null } : null);
        if (typing && !wasTyping.current) announce("CodeShaper team is typing");
        wasTyping.current = typing;
        if (!feed.messages.length) return;
        staffAfter.current = feed.messages[feed.messages.length - 1].id;
        const arrived: Message[] = feed.messages.map((m) => ({ id: nextId.current++, from: "staff", text: m.text, at: m.at, author: m.author, avatar: m.avatar }));
        setMessages((all) => [...all, ...arrived]);
        teamHolds.current = true;
        announce("CodeShaper team replied");
      } catch {
        /* the next check tries again */
      }
    };
    void tick();
    const timer = window.setInterval(tick, 1_500);
    return () => window.clearInterval(timer);
    // only the client is used from outside, and it never changes
  }, [client, announce]);

  const check = async () => {
    const asked = sessionNo.current;
    try {
      const data = await client.restore();
      if (asked !== sessionNo.current) return true;
      if (!data?.session) {
        over();
        return false;
      }
      noteSession(data.session, data.serverNow);
      return true;
    } catch {
      return false;
    }
  };

  const renew = async () => {
    try {
      const r = await client.renew();
      if (r.ok && r.session) {
        noteSession(r.session, r.serverNow);
        announce("The session was kept");
        return true;
      }
      if (r.error?.code === "session_expired") over();
    } catch {
      /* the notice stays and can be tried again */
    }
    return false;
  };

  const startOver = async () => {
    clear();
    const problem = await start(true);
    return problem === null;
  };

  return {
    live: { accept: () => start(), restore, clock, check, renew, startOver, typePing },
    messages,
    /** the team is writing right now: the dots under the conversation */
    teamTyping,
    brief,
    confirmed,
    busy,
    scenario: "normal" as Scenario,
    setScenario: () => {},
    send,
    retry,
    stop,
    reset,
    editBrief: (next: BriefFields) => {
      simulation.current = { ...simulation.current, brief: next };
      setBrief(next);
      setConfirmed(false);
      announce("Brief updated. Please confirm it.");
    },
    confirmBrief: () => {
      setConfirmed(true);
      announce("Project brief confirmed");
    },
    open,
    say,
    resetForm,
    session: () => simulation.current,
  };
}
