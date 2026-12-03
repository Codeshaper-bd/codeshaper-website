"use client";

import { useState } from "react";
import { Mic, MicOff, Sparkles, UserRound, X } from "lucide-react";
import AvatarStage from "./AvatarStage";
import Orb, { type OrbState } from "./Orb";
import { LINK, META, PRIMARY, SECONDARY } from "./ui";
import type { VoiceEngine } from "./useVoiceEngine";
import styles from "./ai.module.css";

const ERRORS = {
  mic_denied: "The microphone is blocked. Allow it in your browser settings, or keep typing.",
  transcription: "Voice could not hear that just now. Try again, or keep typing.",
  limit: "Voice time for now is used up. Everything continues in text.",
};

/** Asked once, before the real microphone is first opened, whichever button wanted it. */
export function MicrophoneConsent({ engine, onCancel }: { engine: VoiceEngine; onCancel: () => void }) {
  return (
    <div data-mic-consent role="group" aria-label="Microphone permission" className="mx-auto w-full max-w-[800px] shrink-0 px-4 pb-2 sm:px-7">
      <p className="text-[13.5px] leading-relaxed text-content">
        <strong className="font-urbanist">May we use your microphone?</strong> It is on while you speak, and while a reply is read so you can interrupt. Only your turn is sent to our speech service, Deepgram, to be written down; we do not keep the recording.{engine.live.phase === "permission" && " In live voice your words are sent as your message when you pause."}
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <button type="button" data-primary className={PRIMARY} onClick={() => void engine.allow()}>
          <Mic size={15} aria-hidden /> Allow the microphone
        </button>
        <button type="button" className={LINK} onClick={onCancel}>Not now</button>
      </div>
    </div>
  );
}

/** Live voice, above the message box: the conversation stays where it is, and typing still works. */
export default function VoiceDock({ engine, typing }: { engine: VoiceEngine; typing: boolean }) {
  const { live } = engine;
  const [face, setFace] = useState(false);
  if (live.phase === "off") return null;
  if (live.phase === "permission") return <MicrophoneConsent engine={engine} onCancel={engine.endLive} />;

  const state: OrbState =
    live.phase === "error" ? "error" : live.phase === "speaking" ? "speaking" : live.muted ? "muted" : live.phase === "processing" || live.phase === "thinking" ? "processing" : live.phase === "listening" && !typing ? "listening" : "idle";
  const status =
    live.phase === "error" && live.error ? ERRORS[live.error]
    : live.phase === "speaking" ? (engine.spoken ? "Replying" : "Replying (silent test voice)")
    : live.phase === "thinking" ? "Thinking"
    : live.phase === "processing" ? "Writing down what you said"
    : live.muted ? "Microphone muted"
    : typing ? "Paused while you type"
    : live.phase === "listening" ? "Listening"
    : engine.note === "unspoken" ? "That reply could not be read out. It is above as text."
    : engine.note === "silent" ? "Nothing was heard. Tap the orb when you are ready."
    : "Tap the orb to speak again.";
  const showFace = face && engine.avatar;
  const orb = <Orb state={state} level={engine.level} />;
  const canTap = live.phase === "idle" || live.phase === "error";

  return (
    <section data-voice={live.phase} data-muted={live.muted || undefined} aria-label="Live voice" className={`mx-auto flex w-full max-w-[800px] shrink-0 flex-col items-center px-4 pb-1.5 text-center sm:px-7 ${styles.rise}`}>
      {showFace ? (
        <AvatarStage state={state} model={engine.avatarModel} low={engine.avatarLow} mouth={engine.mouth} fallback={orb} />
      ) : canTap ? (
        <button type="button" onClick={engine.listen} aria-label="Speak again" className="rounded-full">{orb}</button>
      ) : (
        orb
      )}
      <p role={live.phase === "error" ? "alert" : "status"} className="mt-1 text-[13.5px] font-semibold text-content">{status}</p>
      {engine.caption && live.phase === "speaking" && <p data-caption className="mt-0.5 line-clamp-2 max-w-[560px] text-[14px] leading-snug text-content-muted">{engine.caption}</p>}
      {/* never hidden: it says whether the microphone is open and where words go */}
      <p data-mic={engine.micOpen ? "on" : "off"} className={META}>
        {!engine.real ? "Test voice: your microphone is not used" : engine.micOpen ? "Your microphone is on" : "Your microphone is off"}
        <span className="[@media(max-height:540px)]:hidden"> · What you say is sent when you pause</span>
      </p>
      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
        {live.phase !== "error" && <button type="button" className={SECONDARY} aria-pressed={live.muted} onClick={engine.toggleMute} title={live.muted ? "Turn the microphone on" : "Mute the microphone"}>
          {live.muted ? <MicOff size={15} aria-hidden /> : <Mic size={15} aria-hidden />}
          {live.muted ? "Unmute" : "Mute"}
        </button>}
        {live.phase === "speaking" && <button type="button" className={SECONDARY} onClick={engine.interrupt} title="Stop the reply and speak">Interrupt</button>}
        {live.phase === "listening" && !live.muted && !typing && <button type="button" className={SECONDARY} onClick={engine.stopTurn} title="Send what you have said">Done speaking</button>}
        {canTap && <button type="button" className={SECONDARY} onClick={engine.listen}>Speak again</button>}
        {engine.avatar && (
          <button type="button" className={SECONDARY} aria-pressed={face} onClick={() => setFace((f) => !f)} title={face ? "Show the orb" : "Show the avatar"}>
            {face ? <Sparkles size={15} aria-hidden /> : <UserRound size={15} aria-hidden />}
            {face ? "Orb" : "Avatar"}
          </button>
        )}
        <button type="button" className={PRIMARY} onClick={engine.endLive} title="Back to typing">
          <X size={15} aria-hidden /> End voice
        </button>
      </div>
    </section>
  );
}
