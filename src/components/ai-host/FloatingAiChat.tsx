"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUp, AudioLines, CalendarClock, ChevronLeft, Maximize2, Mic, MicOff, Square, SquarePen, UserRound, X } from "lucide-react";
import MarkSvg from "@/components/brand/MarkSvg";
import HeroBackdrop from "@/components/system/HeroBackdrop";
import { addDictated } from "@/lib/ai/liveMachine";
import { voiceSample } from "@/lib/ai/mockConsultant";
import { pagePath } from "@/lib/ai/pageContext";
import type { Founder } from "@/lib/founders";
import type { CardActions } from "@/components/ai-prototype/Cards";
import { MESSAGE_MAX } from "@/components/ai-prototype/Composer";
import Conversation, { AssistantTurn } from "@/components/ai-prototype/Conversation";
import SessionNotice from "@/components/ai-prototype/SessionNotice";
import { BODY, GHOST, ICON, META, PRIMARY, SECONDARY } from "@/components/ai-prototype/ui";
import { useActions } from "@/components/ai-prototype/useActions";
import { useConsultation, type Problem } from "@/components/ai-prototype/useConsultation";
import { useLiveConsultation } from "@/components/ai-prototype/useLiveConsultation";
import { useVoiceEngine } from "@/components/ai-prototype/useVoiceEngine";
import VoiceDock, { MicrophoneConsent } from "@/components/ai-prototype/VoiceDock";
import styles from "@/components/ai-prototype/ai.module.css";
import { openAi } from "./store";

const CONNECTED = process.env.NEXT_PUBLIC_AI_BACKEND === "gateway";
const useChat = CONNECTED ? useLiveConsultation : useConsultation;
const LIVE_SITE = process.env.NODE_ENV === "production";
const STARTERS = [
  "I want to build a SaaS product",
  "Automate a business process",
  "What services do you offer?",
];

type Props = {
  open: boolean;
  founders: Founder[];
  onClose: () => void;
};

/**
 * AI consultation chat: a compact floating panel bottom-right on desktop; on phones (<1024px) a
 * full-screen chat like a messaging app (back arrow, avatar + name, X), opened by the chat button
 * in the middle of the bottom tab bar.
 * Uses the same live/mock consultation and voice engine as the hero Workspace
 * so visitors can chat or speak directly while staying on the page.
 */
export default function FloatingAiChat({ open, founders, onClose }: Props) {
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback((t: string) => setAnnouncement(t), []);
  const actions = useActions(announce, CONNECTED);
  const pageNow = useCallback(() => pagePath("/"), []);

  const chat = useChat(announce, actions.prefill, pageNow, (kind) => {
    if (kind === "booking" && (actions.booking.state === "confirmed" || actions.booking.state === "failed")) actions.resetBooking();
    if (kind === "contact" && (actions.inquiry.state === "submitted" || actions.inquiry.state === "failed")) actions.resetInquiry();
  });

  useEffect(() => {
    if (actions.handoff) {
      chat.say(actions.handoff);
      actions.clearHandoff();
    }
  }, [actions.handoff, actions, chat]);

  useEffect(() => {
    if (actions.booking.state === "confirmed" || actions.booking.state === "failed") chat.resetForm("booking");
    if (actions.inquiry.state === "submitted" || actions.inquiry.state === "failed") chat.resetForm("contact");
  }, [actions.booking.state, actions.inquiry.state, actions, chat]);

  const [accepted, setAccepted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [refused, setRefused] = useState<Problem | null>(null);
  const [wantsLive, setWantsLive] = useState(false);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const asked = useRef(false);

  const lastReply = chat.messages.findLast((m) => m.from === "assistant");
  const engine = useVoiceEngine({
    connected: CONNECTED,
    active: open && accepted,
    reply: lastReply?.from === "assistant" ? { id: lastReply.id, state: lastReply.state, text: lastReply.text, requestId: "requestId" in lastReply ? lastReply.requestId : undefined } : undefined,
    busy: chat.busy,
    hold: draft.trim().length > 0,
    sample: () => voiceSample(chat.session()),
    send: (text) => chat.send(text),
    dictated: (text) => setDraft((d) => addDictated(d, text)),
  });

  useEffect(() => {
    if (!wantsLive) return;
    if (engine.off) {
      setWantsLive(false);
      return announce("Voice is not available. You can keep typing.");
    }
    if (!engine.available) return;
    setWantsLive(false);
    engine.startLive();
  }, [wantsLive, engine, announce]);

  useEffect(() => {
    if (!open || asked.current || !chat.live) return;
    asked.current = true;
    void chat.live.restore().then((held) => held && setAccepted(true));
  }, [open, chat.live]);

  // phones: the chat is full screen, so the page behind must not scroll
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 1023.98px)").matches) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey =(e: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 180);
    return () => clearTimeout(timer);
  }, [open, accepted]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 88)}px`;
  }, [draft]);

  const accept = async () => {
    if (chat.live) {
      setStarting(true);
      const problem = await chat.live.accept();
      setStarting(false);
      setRefused(problem);
      if (problem) return announce("The assistant could not be started");
    }
    setAccepted(true);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  // a message typed before agreeing waits here; once the session starts, it goes out exactly once
  useEffect(() => {
    if (accepted && waiting && chat.send(waiting)) setWaiting("");
  }, [accepted, waiting, chat]);

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    engine.typed();
    if (!accepted) {
      setWaiting(clean);
      if (text === draft) {
        setDraft("");
        chat.live?.typePing("");
      }
      void accept();
      return;
    }
    if (chat.send(clean) && text === draft) {
      setDraft("");
      chat.live?.typePing("");
    }
  };

  const step = (kind: "contact" | "booking") => {
    if (chat.live && !accepted) return void window.open("/contact", "_blank", "noopener");
    chat.open(kind);
  };

  const cards: CardActions = {
    founders,
    brief: chat.brief,
    confirmed: chat.confirmed,
    onSaveBrief: chat.editBrief,
    onConfirmBrief: chat.confirmBrief,
    onContact: () => step("contact"),
    onBook: () => step("booking"),
    server: CONNECTED,
  };

  const fresh = () => {
    chat.reset();
    actions.restart();
    engine.endLive();
    setDraft("");
    chat.live?.typePing("");
    setWaiting("");
    announce("New conversation");
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const handleClose = () => {
    engine.endLive();
    chat.live?.typePing("");
    setWantsLive(false);
    onClose();
  };

  const expandToWorkspace = () => {
    handleClose();
    openAi("text", draft.trim());
    setDraft("");
  };

  const startVoice = () => {
    if (!accepted) {
      setWantsLive(true);
      void accept();
      return;
    }
    engine.startLive();
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (!chat.busy && draft.trim()) send(draft);
  };

  const hasText = draft.trim().length > 0;
  const showIntroCard = !accepted || chat.messages.length === 0;
  const voice = engine.available ? engine : undefined;
  const live = !!voice && voice.live.phase !== "off";
  const talking = live && voice.live.phase !== "permission";
  const noMic = (accepted && engine.off) || (!!voice && !voice.canListen);

  return (
    <div
      data-lenis-prevent
      role="dialog"
      aria-label="CodeShaper AI chat"
      aria-hidden={!open}
      className={`theme-light fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col overflow-hidden bg-card text-content transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:inset-auto lg:bottom-6 lg:right-6 lg:z-40 lg:h-[min(520px,calc(100dvh-7.5rem))] lg:w-[380px] lg:origin-bottom-right lg:rounded-[20px] lg:border lg:border-border-strong/80 lg:shadow-[0_24px_64px_-16px_rgba(15,18,36,0.34),0_8px_24px_-8px_rgba(97,95,255,0.2)] ${styles.canvas} ${
        open ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 opacity-0 lg:translate-y-4 lg:scale-[0.94]"
      }`}
    >
      {/* Subtle hero-matched ambient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-card">
        <div className={`absolute inset-0 isolate opacity-55 ${styles.calm}`}>
          <HeroBackdrop />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-card/65 via-card/85 to-card/95" />
      </div>

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      {/* Compact Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-card/80 px-2 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-md lg:px-3.5 lg:pt-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* phones: full screen, so a back arrow like a messaging app (closes the chat) */}
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={handleClose}
            aria-label="Back"
            className={`${ICON} !h-10 !w-10 shrink-0 !text-content lg:hidden`}
          >
            <ChevronLeft size={22} aria-hidden />
          </button>
          <span className="relative flex h-10 w-10 lg:h-8 lg:w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 ring-1 ring-brand/20">
            <MarkSvg premium pearls className="h-4.5 w-4.5" id="floating-ai-mark" />
            <span aria-hidden className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-400" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-urbanist text-[16px] lg:text-[14.5px] font-extrabold leading-tight tracking-[-0.015em] text-content">
              CodeShaper AI
            </h2>
            <p className="truncate text-[12px] lg:text-[11px] font-medium text-content-muted">
              AI consultant · {LIVE_SITE ? "beta" : "prototype"}
            </p>
          </div>
        </div>

        {/* phones: only the X here, like a messaging app (owner, 15 Dec 2026); the other actions stay in the conversation */}
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => step("contact")}
            title="Contact the team"
            aria-label="Contact the team"
            className={`${ICON} !h-8 !w-8 !text-content-muted hover:!text-content max-lg:!hidden`}
          >
            <UserRound size={14} aria-hidden />
          </button>
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => step("booking")}
            title="Book a call"
            aria-label="Book a call"
            className={`${ICON} !h-8 !w-8 !text-content-muted hover:!text-content max-lg:!hidden`}
          >
            <CalendarClock size={14} aria-hidden />
          </button>
          {accepted && chat.messages.length > 0 && (
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={fresh}
              title="New conversation"
              aria-label="New conversation"
              className={`${ICON} !h-8 !w-8 !text-content-muted hover:!text-content max-lg:!hidden`}
            >
              <SquarePen size={14} aria-hidden />
            </button>
          )}
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={expandToWorkspace}
            title="Expand to full view"
            aria-label="Expand to full view"
            className={`${ICON} !h-8 !w-8 !text-content-muted hover:!text-content max-lg:!hidden`}
          >
            <Maximize2 size={13.5} aria-hidden />
          </button>
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={handleClose}
            title="Close chat"
            aria-label="Close chat"
            className={`${ICON} !h-10 !w-10 !text-content lg:!h-8 lg:!w-8 lg:!text-content-muted hover:!text-content`}
          >
            <X size={20} aria-hidden className="lg:h-[15px] lg:w-[15px]" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <Conversation chat={chat} cards={cards} actions={actions} voice={voice} onSend={send} teamTyping={chat.teamTyping && !chat.busy ? chat.teamTyping : null}>
        {showIntroCard && (
          <AssistantTurn label="CodeShaper AI">
            <div className="space-y-2 rounded-[14px] border border-border/80 bg-card/90 p-3 shadow-sm backdrop-blur-sm">
              <p className={`${BODY} !text-[13.5px]`}>
                I&rsquo;m an <strong>AI consultant</strong>, not a person, and I can be wrong.{" "}
                {LIVE_SITE
                  ? "Messages go to an AI service provider. Please avoid personal or confidential details."
                  : chat.live
                  ? "Development mode: messages go to our test service."
                  : "Prototype mode: replies stay in your browser."}
              </p>
              {refused && (
                <p role="alert" className="text-[12.5px] font-medium text-danger">
                  {refused === "ai_disabled"
                    ? "The assistant is switched off right now."
                    : refused === "rate_limited"
                    ? "Too many new conversations for now. Try again later."
                    : "The assistant cannot be reached right now."}
                </p>
              )}
              {!accepted ? (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <button type="button" tabIndex={open ? 0 : -1} className={PRIMARY} onClick={() => void accept()} disabled={starting}>
                    {starting ? "Starting…" : waiting ? "Send my message" : "Agree and start"}
                  </button>
                  <button type="button" tabIndex={open ? 0 : -1} className={SECONDARY} onClick={() => step("contact")}>
                    Contact team
                  </button>
                </div>
              ) : (
                <p className={META}>Ask about services, timelines, or start a project brief.</p>
              )}
            </div>
          </AssistantTurn>
        )}

        {accepted && chat.messages.length === 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 pl-7">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => send(s)}
                className={`${GHOST} !h-auto !rounded-full !border !border-border-strong/70 !bg-card/85 !px-3 !py-1.5 !text-[12px] !font-medium hover:!border-brand/50 hover:!bg-card`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </Conversation>

      {chat.live && <SessionNotice live={chat.live} />}
      {voice && live && <VoiceDock engine={voice} typing={hasText} />}

      {/* Compact Standard Chat Input */}
      <div className="shrink-0 border-t border-border/70 bg-card/85 px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md">
        {voice?.dictation === "permission" && <MicrophoneConsent engine={voice} onCancel={voice.cancelDictation} />}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!chat.busy && hasText) send(draft);
          }}
          className="flex items-end gap-1.5 rounded-[16px] border border-border-strong/80 bg-card py-1.5 pl-3 pr-1.5 shadow-[0_2px_10px_-4px_rgba(15,18,36,0.08)] transition-colors focus-within:border-brand/60 focus-within:ring-2 focus-within:ring-brand/15"
        >
          <label htmlFor="floating-ai-input" className="sr-only">
            Message CodeShaper AI
          </label>
          <textarea
            id="floating-ai-input"
            ref={inputRef}
            rows={1}
            tabIndex={open ? 0 : -1}
            value={draft}
            maxLength={MESSAGE_MAX}
            onChange={(e) => {
              const v = e.target.value;
              engine.clearDictationError();
              setDraft(v);
              chat.live?.typePing(v);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Write a message…"
            style={{ outline: "none", boxShadow: "none" }}
            className="max-h-[88px] min-h-[24px] flex-1 resize-none border-0 bg-transparent py-1 text-[13.5px] leading-[1.45] text-content placeholder:text-content-muted"
          />

          <div className="flex shrink-0 items-center gap-1">
            {talking && voice.live.phase !== "error" && (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={voice.toggleMute}
                aria-pressed={voice.live.muted}
                aria-label={voice.live.muted ? "Unmute" : "Mute"}
                className={`${ICON} !h-8 !w-8 !rounded-full ${voice.live.muted ? "!bg-brand-soft !text-brand" : "!text-content-muted hover:!text-content"}`}
              >
                {voice.live.muted ? <MicOff size={16} aria-hidden /> : <Mic size={16} aria-hidden />}
              </button>
            )}

            {!live && (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={voice?.startDictation}
                disabled={!voice || noMic}
                aria-label="Dictate"
                title={voice ? "Dictate into message box" : "Dictation is available once you agree"}
                className={`${ICON} !h-8 !w-8 !rounded-full !text-content-muted hover:!text-content disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <Mic size={16} aria-hidden />
              </button>
            )}

            {chat.busy && !hasText ? (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={chat.stop}
                aria-label="Stop response"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-content text-surface transition-opacity hover:opacity-90"
              >
                <Square size={12} fill="currentColor" aria-hidden />
              </button>
            ) : hasText ? (
              <button
                type="submit"
                tabIndex={open ? 0 : -1}
                aria-label="Send message"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white shadow-sm transition-all hover:brightness-110"
              >
                <ArrowUp size={15} strokeWidth={2.25} aria-hidden />
              </button>
            ) : !live ? (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={startVoice}
                disabled={noMic}
                aria-label="Start live voice"
                title="Talk with the assistant"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white shadow-sm transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <AudioLines size={15} aria-hidden />
              </button>
            ) : talking ? (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={voice.endLive}
                aria-label="End voice"
                className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand px-2.5 text-[12px] font-semibold text-white hover:brightness-110"
              >
                <X size={13} strokeWidth={2.4} aria-hidden /> End
              </button>
            ) : null}
          </div>
        </form>
        <p className="mt-1.5 text-center text-[10.5px] text-content-muted">
          AI can make mistakes · Verify important details
        </p>
      </div>
    </div>
  );
}
