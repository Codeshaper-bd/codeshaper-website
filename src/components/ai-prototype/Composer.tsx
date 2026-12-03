"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { ArrowUp, AudioLines, Check, Mic, MicOff, Square, X } from "lucide-react";
import { MicrophoneConsent } from "./VoiceDock";
import type { VoiceEngine } from "./useVoiceEngine";
import Waveform from "./Waveform";
import { ICON } from "./ui";

/** The backend's limit for one message (codeshaper-cms config/ai.php). */
export const MESSAGE_MAX = 1500;
const MAX_LINES = 6;
/** The one main action of the box, in the brand colour. */
const ROUND = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-[filter] hover:brightness-110 max-sm:h-11 max-sm:w-11 pointer-coarse:h-11 pointer-coarse:w-11";

type Props = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (v: string) => void;
  busy: boolean;
  /** the first-use note has not been accepted: words only wait */
  waiting: boolean;
  /** what is real here, in one line */
  footnote: string;
  onSend: (text: string) => void;
  onStop: () => void;
  /** absent until voice may be used (agreed, switched on, and checked) */
  voice?: VoiceEngine;
  /** why voice cannot be used: both buttons stay, disabled, and this is said under the box */
  unavailable?: string;
  /** before the note is accepted, asking for voice is remembered */
  onLive: () => void;
};

const DICTATION_ERRORS = {
  mic_denied: "The microphone is blocked. Allow it in your browser settings, or type.",
  transcription: "Nothing could be written down. Try again, or type.",
  limit: "Voice time for now is used up. Please type.",
};

/** Writing, dictating, live voice and send. Dictated words land in the box and are never sent by themselves. */
export default function Composer({ inputRef, value, onChange, busy, waiting, footnote, onSend, onStop, voice, unavailable, onLive }: Props) {
  const written = value.trim().length > 0;
  const ready = written && !busy;
  const live = !!voice && voice.live.phase !== "off";
  // the conversation has started (the permission question has its own "Not now")
  const talking = live && voice.live.phase !== "permission";
  const noMic = !!unavailable || (!!voice && !voice.canListen);
  const why = unavailable ?? (voice && !voice.canListen ? "This browser or service cannot listen, so dictation and live voice are unavailable. Please type." : undefined);
  const dictation = voice?.dictation ?? "off";
  const recording = dictation === "recording" || dictation === "transcribing";
  const wasRecording = useRef(false);
  // the box comes back with the words in it, and the keyboard is there
  useEffect(() => {
    if (wasRecording.current && !recording) inputRef.current?.focus({ preventScroll: true });
    wasRecording.current = recording;
  }, [recording, inputRef]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
    el.style.height = `${Math.min(el.scrollHeight, line * MAX_LINES + 12)}px`;
  }, [value, inputRef, recording]);

  return (
    <div className="shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
      {dictation === "permission" && voice && <MicrophoneConsent engine={voice} onCancel={voice.cancelDictation} />}
      <div className="mx-auto w-full max-w-[800px] px-3 sm:px-6">
        {voice?.dictationError && (
          <p role="alert" data-dictation-error className="pb-1.5 text-center text-[13px] text-content">{DICTATION_ERRORS[voice.dictationError]}</p>
        )}
        {/* drawn only with scripts; the plain-form address is the site's rule for every form */}
        <form
          action="/contact/continue"
          method="post"
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) onSend(value);
          }}
          className="flex flex-col rounded-[22px] border border-content/10 bg-surface p-2 shadow-[0_10px_28px_-18px_rgba(45,38,120,0.35)] transition-[border-color,box-shadow] focus-within:border-brand/50 focus-within:shadow-[0_0_0_3px_var(--color-brand-soft),0_10px_28px_-18px_rgba(45,38,120,0.35)]"
        >
          {recording && voice ? (
            <div data-dictation={dictation} className="flex min-h-[96px] min-w-0 items-end gap-1 max-sm:min-h-[108px] [@media(max-height:540px)]:min-h-0" onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), voice.cancelDictation())}>
              <button type="button" onClick={voice.cancelDictation} aria-label="Cancel dictation" title="Cancel dictation" className={ICON}>
                <X size={17} aria-hidden />
              </button>
              {dictation === "recording" ? <Waveform level={voice.level} /> : <span className="flex-1 self-center text-center text-[14px] text-content-muted">Writing it down</span>}
              <span role="status" className="sr-only">{dictation === "recording" ? "Recording" : "Transcribing"}</span>
              {!voice.real && <span className="shrink-0 self-center text-[11.5px] text-content-muted max-sm:hidden">Test voice</span>}
              <button type="button" autoFocus disabled={dictation !== "recording"} onClick={voice.stopDictation} aria-label="Stop and write it down" title="Stop and write it down" className={`${ROUND} disabled:opacity-40`}>
                <Check size={17} strokeWidth={2.2} aria-hidden />
              </button>
            </div>
          ) : (
            <>
          <label htmlFor="ai-message" className="sr-only">
            Your message
          </label>
          <textarea
            id="ai-message"
            ref={inputRef}
            data-autofocus={!waiting || undefined}
            rows={2}
            maxLength={MESSAGE_MAX}
            value={value}
            placeholder={waiting ? "Write now; it is sent when you agree above" : "Write a message"}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              if (ready) onSend(value);
            }}
            enterKeyHint="send"
            style={{ outline: "none", boxShadow: "none" }}
            className="block min-h-[52px] w-full resize-none bg-transparent px-2.5 py-1.5 text-[15px] leading-[1.5] text-content placeholder:text-content-muted max-sm:text-[16px] [@media(max-height:540px)]:min-h-9"
          />
          <div data-composer-actions className="flex items-center justify-end gap-1.5">
          {talking && voice.live.phase !== "error" && (
            <button type="button" onClick={voice.toggleMute} aria-pressed={voice.live.muted} aria-label={voice.live.muted ? "Unmute" : "Mute"} title={voice.live.muted ? "Turn the microphone on" : "Mute the microphone"} className={`${ICON} !rounded-full ${voice.live.muted ? "!bg-brand-soft !text-brand" : ""}`}>
              {voice.live.muted ? <MicOff size={18} aria-hidden /> : <Mic size={18} aria-hidden />}
            </button>
          )}
          {!live && (
            <button type="button" onClick={voice?.startDictation} disabled={!voice || noMic} aria-label="Dictate" aria-describedby={why ? "ai-voice-why" : undefined} title={why ?? (voice ? "Dictate into the message box" : "Dictation is available once you agree")} className={`${ICON} !rounded-full disabled:cursor-not-allowed disabled:opacity-40`}>
              <Mic size={18} aria-hidden />
            </button>
          )}
          {busy && !written ? (
            <button type="button" onClick={onStop} aria-label="Stop reply" title="Stop reply" className={ROUND}>
              <Square size={12} fill="currentColor" aria-hidden />
            </button>
          ) : written ? (
            <button type="submit" disabled={!ready} aria-label={waiting ? "Keep message until you agree" : "Send message"} title={waiting ? "Keep until you agree" : "Send message"} className={`${ROUND} disabled:opacity-40`}>
              <ArrowUp size={18} strokeWidth={2.2} aria-hidden />
            </button>
          ) : (
            !live && (
              <button type="button" onClick={onLive} disabled={noMic} aria-label="Start live voice" aria-describedby={why ? "ai-voice-why" : undefined} title={why ?? "Talk with the assistant"} className={`${ROUND} disabled:cursor-not-allowed disabled:opacity-40`}>
                <AudioLines size={19} aria-hidden />
              </button>
            )
          )}
          {talking && (
            <button type="button" onClick={voice.endLive} aria-label="End voice" title="Back to typing" className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand px-3.5 text-[13.5px] font-semibold text-white transition-[filter] hover:brightness-110 max-sm:h-11 pointer-coarse:h-11">
              <X size={15} strokeWidth={2.4} aria-hidden /> End
            </button>
          )}
          </div>
            </>
          )}
        </form>
        {why && <p id="ai-voice-why" data-voice-why className="pt-1.5 text-center text-[12.5px] text-content">{why}</p>}
        <p className="pt-1.5 text-center text-[11.5px] text-content-muted [@media(max-height:540px)]:hidden">
          {footnote}
          {value.length > MESSAGE_MAX - 200 && ` ${value.length}/${MESSAGE_MAX}`}
        </p>
      </div>
    </div>
  );
}
