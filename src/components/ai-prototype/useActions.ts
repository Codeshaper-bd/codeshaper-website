"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { bookingReducer, inquiryReducer, newBooking, newInquiry, type Contact, type ContactField } from "@/lib/ai/actions";
import { createActionClient } from "@/lib/ai/actionClient";
import type { ActionError, ActionView, Availability, Meeting } from "@/lib/ai/actionContract";
import { parseConfirmation, type Confirmation } from "@/lib/ai/proposals";

/**
 * The inquiry and the booking of this conversation, shared by text and voice.
 *
 * Connected (`live`): every step is the server's. Review asks it to prepare (it validates and returns what it will
 * save plus an approval for exactly that), Confirm sends the approval, and "sent" or "booked" is shown only
 * from the server's own answer. The one identifier per action makes a repeated send harmless.
 *
 * Scripted (not live): the prototype's results are SIMULATED on a timer and say so; nothing is sent or booked.
 */
export type InquiryResult = "ok" | "failed";
export type BookingResult = "ok" | "slot_taken" | "failed";
const SEND_MS = 1400;

/** What the visitor reads for each thing that can go wrong. Nothing here says anything was sent. */
export function explain(e: ActionError): { text: string; final: boolean } {
  switch (e.code) {
    case "slot_unavailable":
      return { text: "That time was just taken. Choose another.", final: false };
    case "booking_unavailable":
      return { text: "The calendar is not available right now. Nothing was booked and your details are kept.", final: false };
    case "needs_team":
      return { text: e.notified ? "We could not confirm this booking, so we will not try again in case it was made. The team has your details and will check. Please do not book again." : "We could not confirm this booking, and we will not try again in case it was made. Please write to the team so nothing is booked twice.", final: true };
    case "in_progress":
      return { text: "This is still being processed. Try again in a moment.", final: false };
    case "too_many_actions":
      return { text: "You have reached the limit for this conversation. Please use the contact page.", final: true };
    case "session_expired":
      return { text: "This conversation has ended, so we cannot check here what happened. If no confirmation email arrives, please use the contact page.", final: true };
    case "rate_limited":
      return { text: "Too many attempts. Please wait a few minutes.", final: false };
    case "expired":
    case "approval_mismatch":
    case "already_done":
    case "conflict":
      return { text: "These details need to be checked again before they are sent.", final: false };
    case "invalid_contact":
    case "invalid_request":
      return { text: "Check the details marked below.", final: false };
    default:
      return { text: "We could not confirm that this was received, so nothing is shown as sent. Your details are kept.", final: false };
  }
}

export type CalendarState = { status: "idle" | "loading" | "ready" | "error"; value: Availability | null };

export function useActions(announce: (text: string) => void, live = false) {
  const api = useMemo(() => createActionClient(), []);
  const first = useCallback((kind: "INQ" | "CALL") => (live ? crypto.randomUUID() : `SIM-${kind}-1`), [live]);
  const [inquiry, inquire] = useReducer(inquiryReducer, undefined, () => newInquiry(first("INQ")));
  const [booking, book] = useReducer(bookingReducer, undefined, () => newBooking(first("CALL")));
  const [inquiryResult, setInquiryResult] = useState<InquiryResult>("ok");
  const [bookingResult, setBookingResult] = useState<BookingResult>("ok");
  const [confirmations, setConfirmations] = useState<{ inquiry?: Confirmation; booking?: Confirmation }>({});
  /** the waiting words after the team form is sent, shown once in the conversation */
  const [handoff, setHandoff] = useState<string | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [calendar, setCalendar] = useState<CalendarState>({ status: "idle", value: null });
  const [timeZone, setTimeZone] = useState("UTC");
  const timers = useRef<number[]>([]);
  /** counts conversations: also remounts the cards, so nothing of theirs carries over */
  const [round, setRound] = useState(0);
  const restart = useCallback(() => {
    const next = round + 2;
    inquire({ type: "RESET", id: live ? crypto.randomUUID() : `SIM-INQ-${next}` });
    book({ type: "RESET", id: live ? crypto.randomUUID() : `SIM-CALL-${next}` });
    setConfirmations({});
    setMeeting(null);
    setCalendar({ status: "idle", value: null });
    setRound(round + 1);
  }, [round, live]);
  /** A finished form opened again starts fresh, with a new identifier each time. */
  const resetBooking = useCallback(() => {
    book({ type: "RESET", id: live ? crypto.randomUUID() : `SIM-CALL-${round + 2}` });
    setConfirmations((c) => ({ ...c, booking: undefined }));
    setMeeting(null);
  }, [live, round]);
  const resetInquiry = useCallback(() => {
    inquire({ type: "RESET", id: live ? crypto.randomUUID() : `SIM-INQ-${round + 2}` });
    setConfirmations((c) => ({ ...c, inquiry: undefined }));
  }, [live, round]);

  useEffect(() => setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"), []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const refuse = (error: ActionError) => ({ problem: explain(error).text, code: error.code });

  // ── connected: the server prepares, then runs what was approved ────────────
  useEffect(() => {
    if (!live || inquiry.state !== "preparing") return;
    let gone = false;
    void api.prepare({ action_id: inquiry.id, kind: "inquiry", contact: inquiry.contact, include_brief: inquiry.includeBrief }).then((r) => {
      if (gone) return;
      if (r.ok && r.value.approval && r.value.preview) inquire({ type: "PREPARED", prepared: { approval: r.value.approval, preview: r.value.preview } });
      else if (r.ok) inquire({ type: "REFUSED", problem: "This was already sent.", code: "already_done" });
      else inquire({ type: "REFUSED", ...refuse(r.error), fields: r.error.fields });
    });
    return () => {
      gone = true;
    };
  }, [live, api, inquiry.state, inquiry.id, inquiry.contact, inquiry.includeBrief]);

  useEffect(() => {
    if (!live || inquiry.state !== "submitting" || !inquiry.prepared) return;
    let gone = false;
    void api.confirm(inquiry.id, inquiry.prepared.approval).then((r) => {
      if (gone) return;
      if (r.ok && r.value.status === "done" && r.value.reference) {
        const c = parseConfirmation({ action: "inquiry", status: "submitted", reference: r.value.reference, simulated: r.value.simulated === true });
        setConfirmations((all) => ({ ...all, inquiry: c ?? undefined }));
        inquire({ type: "RESULT", ok: !!c });
        if (r.value.handoff?.message) setHandoff(r.value.handoff.message);
        announce("Your message was received by the team.");
        return;
      }
      if (!r.ok && r.error.code === "stale_brief" && r.error.action?.approval && r.error.action.preview) {
        inquire({ type: "PREPARED", prepared: { approval: r.error.action.approval, preview: r.error.action.preview }, problem: "Your project brief changed. Check it again before sending." });
        announce("Your project brief changed. Check it again before sending.");
        return;
      }
      const e: ActionError = r.ok ? { code: "invalid_response", retryable: true, retry: "same_id" } : r.error;
      const text = explain(e);
      if (["expired", "approval_mismatch", "invalid_contact", "invalid_request"].includes(e.code)) inquire({ type: "REFUSED", problem: text.text, code: e.code, fields: e.fields });
      else inquire({ type: "RESULT", ok: false, problem: text.text, code: text.final ? "final" : e.code });
      announce(text.text);
    });
    return () => {
      gone = true;
    };
  }, [live, api, announce, inquiry.state, inquiry.id, inquiry.prepared]);

  const loadAvailability = useCallback(
    async (zone: string) => {
      setCalendar((c) => ({ status: "loading", value: c.value }));
      const r = await api.availability(zone);
      setCalendar(r.ok ? { status: "ready", value: r.value } : { status: "error", value: null });
    },
    [api],
  );

  useEffect(() => {
    if (!live || booking.state !== "preparing" || !booking.slot || !calendar.value) return;
    let gone = false;
    void api.prepare({ action_id: booking.id, kind: "booking", contact: { name: booking.contact.name, email: booking.contact.email, phone: "", message: "" }, include_brief: booking.includeBrief, slot: booking.slot, timezone: timeZone, meeting_type: calendar.value.meeting_type.id }).then((r) => {
      if (gone) return;
      if (r.ok && r.value.approval && r.value.preview) book({ type: "PREPARED", prepared: { approval: r.value.approval, preview: r.value.preview } });
      else if (r.ok) book({ type: "REFUSED", problem: "This was already booked.", code: "already_done" });
      else {
        if (r.error.availability) setCalendar({ status: "ready", value: r.error.availability });
        book({ type: "REFUSED", ...refuse(r.error), fields: r.error.fields, taken: r.error.code === "slot_unavailable" });
      }
    });
    return () => {
      gone = true;
    };
  }, [live, api, booking.state, booking.id, booking.slot, booking.contact, booking.includeBrief, timeZone, calendar.value]);

  useEffect(() => {
    if (!live || booking.state !== "submitting" || !booking.prepared) return;
    let gone = false;
    void api.confirm(booking.id, booking.prepared.approval).then((r) => {
      if (gone) return;
      if (r.ok && r.value.status === "done" && r.value.reference && r.value.meeting) {
        const c = parseConfirmation({ action: "booking", status: "confirmed", reference: r.value.reference, simulated: r.value.simulated === true });
        setConfirmations((all) => ({ ...all, booking: c ?? undefined }));
        setMeeting(r.value.meeting);
        book({ type: "RESULT", outcome: c ? "ok" : "failed" });
        announce(r.value.simulated ? "Demonstration booking confirmed. No real meeting was made." : "Your meeting is booked.");
        return;
      }
      const e: ActionError = r.ok ? { code: "invalid_response", retryable: true, retry: "same_id" } : r.error;
      const text = explain(e);
      if (e.availability) setCalendar({ status: "ready", value: e.availability });
      if (e.code === "slot_unavailable") book({ type: "RESULT", outcome: "slot_taken" });
      else if (["expired", "approval_mismatch", "invalid_contact", "invalid_request"].includes(e.code)) book({ type: "REFUSED", problem: text.text, code: e.code, fields: e.fields });
      else book({ type: "RESULT", outcome: "failed", problem: text.text, code: text.final ? "final" : e.code });
      announce(text.text);
    });
    return () => {
      gone = true;
    };
  }, [live, api, announce, booking.state, booking.id, booking.prepared]);

  // ── scripted: the one place a SIMULATED result is produced, only for something the visitor confirmed ──
  useEffect(() => {
    if (live || inquiry.state !== "submitting") return;
    const t = window.setTimeout(() => {
      const ok = inquiryResult === "ok";
      if (ok) setConfirmations((c) => ({ ...c, inquiry: parseConfirmation({ action: "inquiry", status: "submitted", reference: inquiry.id, simulated: true }) ?? undefined }));
      inquire({ type: "RESULT", ok });
      announce(ok ? "Simulated: inquiry submitted. Nothing was sent." : "The inquiry did not go through. Your details are kept.");
    }, SEND_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
  }, [live, inquiry.state, inquiry.id, inquiryResult, announce]);

  useEffect(() => {
    if (live || booking.state !== "submitting") return;
    const t = window.setTimeout(() => {
      if (bookingResult === "ok") setConfirmations((c) => ({ ...c, booking: parseConfirmation({ action: "booking", status: "confirmed", reference: booking.id, simulated: true }) ?? undefined }));
      book({ type: "RESULT", outcome: bookingResult });
      announce(bookingResult === "ok" ? "Simulated: meeting booked. No real booking was made." : bookingResult === "slot_taken" ? "That time was just taken. Choose another." : "The booking did not go through.");
    }, SEND_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
  }, [live, booking.state, booking.id, bookingResult, announce]);

  /** Details the visitor typed in a message go into the cards, for them to check. */
  const prefill = useCallback((contact: Partial<Contact>) => {
    for (const [field, value] of Object.entries(contact) as [ContactField, string][]) {
      inquire({ type: "CHANGE", field, value });
      book({ type: "CHANGE", field, value });
    }
  }, []);

  return { live, inquiry, inquire, booking, book, confirmations, meeting, calendar, loadAvailability, timeZone, setTimeZone, prefill, inquiryResult, setInquiryResult, bookingResult, setBookingResult, round, restart, resetBooking, resetInquiry, handoff, clearHandoff: () => setHandoff(null) };
}
export type Actions = ReturnType<typeof useActions>;
export type { ActionView };
