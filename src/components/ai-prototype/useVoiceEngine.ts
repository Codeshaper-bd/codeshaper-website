"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { createVoiceClient, type VoiceOptions } from "@/lib/voice/client";
import { capture, type Capture, type Heard } from "@/lib/voice/capture";
import { askMicrophone, microphoneSupported, watch } from "@/lib/voice/microphone";
import { unlockAudio } from "@/lib/voice/player";
import { createSpeaker } from "@/lib/voice/speaker";
import { createBargeIn } from "@/lib/voice/wav";
import { initialLive, liveReducer, type Dictation, type DictationError } from "@/lib/ai/liveMachine";

/** Without the gateway nothing is asked of any server: the test transcriber and the silent voice only. */
const LOCAL: VoiceOptions = { enabled: true, stt: "mock", tts: "mock", language: "en", utterance_seconds: 30, silence_ms: 1500, avatar: false, avatar_model: null, avatar_quality: "auto" };
const localClient: ReturnType<typeof createVoiceClient> = {
  options: async () => LOCAL,
  reserve: async () => ({ id: "local", seconds: 30 }),
  transcribe: async () => null,
  speak: async () => null,
  settle: () => {},
};

type Reply = { id: number; state: string; text: string; requestId?: string; local?: boolean };

/**
 * Everything audible in the conversation: dictation into the message box, live voice, and reading a reply
 * aloud. One of them at a time owns the microphone or the speaker. Anything that cannot run leaves the
 * conversation exactly as it was, in text.
 */
export function useVoiceEngine({ connected, active, reply, busy, hold, sample, send, dictated }: {
  connected: boolean;
  /** the canvas is open and the first-use note accepted */
  active: boolean;
  /** the latest assistant reply */
  reply?: Reply;
  busy: boolean;
  /** words are being written: live voice does not listen over them */
  hold: boolean;
  sample: () => string;
  send: (text: string) => boolean;
  dictated: (text: string) => void;
}) {
  const api = useMemo(() => (connected ? createVoiceClient() : localClient), [connected]);
  const speaker = useMemo(() => createSpeaker(api), [api]);
  const [options, setOptions] = useState<VoiceOptions | null>(null);
  const [level, setLevel] = useState(0);
  const [caption, setCaption] = useState("");
  const [live, dispatch] = useReducer(liveReducer, initialLive);
  const [dictation, setDictation] = useState<Dictation>("off");
  const [dictationError, setDictationError] = useState<DictationError>(null);
  const [permitted, setPermitted] = useState(false);
  const [reading, setReading] = useState<number | null>(null);
  const [unread, setUnread] = useState<{ id: number; why: "failed" | "limit" } | null>(null);
  /** the last live turn held no words, or its reply could not be spoken */
  const [note, setNote] = useState<"" | "silent" | "unspoken">("");

  const turn = useRef<Capture | null>(null);
  const dictating = useRef<Capture | null>(null);
  const before = useRef<number>(-1);
  const calls = useRef({ send, sample, dictated, reply });
  calls.current = { send, sample, dictated, reply };

  useEffect(() => {
    if (!active) return;
    let gone = false;
    void api.options().then((o) => !gone && setOptions(o));
    window.speechSynthesis?.getVoices();
    return () => {
      gone = true;
    };
  }, [api, active]);

  const real = options?.stt === "server";
  const canListen = !!options?.enabled && options.stt !== "unavailable" && (!real || (typeof window !== "undefined" && microphoneSupported()));
  const serverVoice = options?.tts === "server";

  const dropTurn = () => {
    turn.current?.cancel();
    turn.current = null;
  };
  const cancelDictation = useCallback(() => {
    dictating.current?.cancel();
    dictating.current = null;
    setDictation("off");
    setLevel(0);
  }, []);
  const stopAll = useCallback(() => {
    cancelDictation();
    dropTurn();
    speaker.stop();
    dispatch({ type: "END" });
    setCaption("");
    setNote("");
  }, [cancelDictation, speaker]);

  // closed, or left the page: nothing keeps recording or playing
  useEffect(() => {
    if (!active) stopAll();
  }, [active, stopAll]);
  useEffect(() => stopAll, [stopAll]);
  const on = live.phase !== "off";
  useEffect(() => {
    const hidden = () => {
      if (!document.hidden) return;
      cancelDictation();
      speaker.stop();
      if (!on) return;
      dispatch({ type: "MUTE" });
      // a reply cut off by leaving the tab is over, not still playing
      dispatch({ type: "INTERRUPT" });
    };
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [on, speaker, cancelDictation]);

  // ── live voice: listen ──
  const listening = live.phase === "listening" && !live.muted && !hold;
  useEffect(() => {
    if (!listening || !options) return;
    setNote((n) => (n === "silent" ? "" : n));
    const mine: Capture = capture({
      api, options, silenceMs: options.silence_ms, sample: () => calls.current.sample(), level: setLevel,
      ended: () => void finish(),
    });
    let taken = false;
    const finish = async () => {
      if (turn.current !== mine || taken) return;
      taken = true;
      const heard = mine.take();
      dispatch({ type: "HEARD" });
      const result: Heard = await heard;
      // ended, muted or typed over while it was being written down
      if (turn.current !== mine) return;
      turn.current = null;
      if (result.kind === "text") {
        before.current = calls.current.reply?.id ?? -1;
        return dispatch(calls.current.send(result.text) ? { type: "SENT" } : { type: "FAIL", error: "transcription" });
      }
      if (result.kind === "nothing") {
        setNote("silent");
        return dispatch({ type: "NOTHING" });
      }
      dispatch({ type: "FAIL", error: result.kind === "limit" ? "limit" : "transcription" });
    };
    turn.current = mine;
    finishTurn.current = finish;
    return () => {
      // muted, typing or ended before it finished: nothing is sent
      if (!taken && turn.current === mine) dropTurn();
    };
  }, [listening, options, api]);
  const finishTurn = useRef<() => Promise<void>>(async () => {});

  // ── live voice: the reply ──
  useEffect(() => {
    if (!on || !reply) return;
    // a retry, or a suggested reply tapped, while voice was waiting
    if (busy && (live.phase === "idle" || live.phase === "listening" || live.phase === "error")) {
      before.current = -1;
      dropTurn();
      return dispatch({ type: "TYPED" });
    }
    if (live.phase !== "thinking" || reply.id === before.current) return;
    if (reply.state === "done") dispatch({ type: "REPLY" });
    if (reply.state === "problem" || reply.state === "cancelled") dispatch({ type: "NO_REPLY" });
  }, [on, busy, live.phase, reply]);

  const speaking = live.phase === "speaking";
  const replyKey = reply?.state === "done" ? reply.id : null;
  useEffect(() => {
    const r = calls.current.reply;
    if (!speaking || !options || !r || replyKey === null) return;
    setNote("");
    speaker.speak({ key: `live:${r.id}`, text: r.text, requestId: r.requestId }, options, {
      level: setLevel,
      caption: setCaption,
      end: (how) => {
        // the test transcriber hears sample words whatever happens, so it waits to be asked again
        if (how === "done") dispatch({ type: options.stt === "server" ? "SPOKEN" : "NO_REPLY" });
        if (how === "failed") {
          setNote("unspoken");
          dispatch({ type: "NO_REPLY" });
        }
        if (how === "limit") dispatch({ type: "FAIL", error: "limit" });
      },
    });
    return () => speaker.stop();
  }, [speaking, replyKey, options, speaker]);

  // talking over the reply, only where the microphone is really in use and not muted
  const listenOver = real && serverVoice && speaking && !live.muted && !hold;
  useEffect(() => {
    if (!listenOver) return;
    const over = createBargeIn();
    return watch((l, at) => over(l, at) && dispatch({ type: "INTERRUPT" }));
  }, [listenOver]);

  // ── dictation ──
  const record = useCallback(() => {
    if (!options) return;
    const mine: Capture = capture({
      api, options, silenceMs: Math.max(2500, options.silence_ms), sample: () => calls.current.sample(), level: setLevel,
      ended: () => void finishDictation(),
    });
    dictating.current = mine;
    setDictation("recording");
  }, [api, options]); // eslint-disable-line react-hooks/exhaustive-deps -- finishDictation is stable
  const finishDictation = useCallback(async () => {
    const mine = dictating.current;
    if (!mine) return;
    const heard = mine.take();
    setDictation("transcribing");
    const result = await heard;
    if (dictating.current !== mine) return;
    dictating.current = null;
    setDictation("off");
    // into the box, to be read, changed and sent by the visitor
    if (result.kind === "text") return calls.current.dictated(result.text);
    setDictationError(result.kind === "limit" ? "limit" : "transcription");
  }, []);

  const readAloud = (r: Reply) => {
    if (!options) return;
    unlockAudio();
    setUnread(null);
    setReading(r.id);
    speaker.speak({ key: `read:${r.id}`, text: r.text, requestId: r.requestId }, options, {
      level: () => {},
      caption: () => {},
      end: (how) => {
        setReading((now) => (now === r.id ? null : now));
        if (how === "failed" || how === "limit") setUnread({ id: r.id, why: how });
      },
    });
  };

  const startDictation = () => {
    if (!canListen || on) return;
    unlockAudio();
    speaker.stop();
    setDictationError(null);
    if (real && !permitted) return setDictation("permission");
    record();
  };
  const startLive = () => {
    if (!options) return;
    unlockAudio();
    cancelDictation();
    speaker.stop();
    setDictationError(null);
    dispatch({ type: "START", permitted: !real || permitted });
    if (!canListen) dispatch({ type: "FAIL", error: "transcription" });
  };
  const allow = async () => {
    unlockAudio();
    const ok = await askMicrophone();
    setPermitted(ok);
    if (live.phase === "permission") return dispatch(ok ? { type: "ALLOW" } : { type: "FAIL", error: "mic_denied" });
    if (dictation !== "permission") return;
    if (ok) return record();
    setDictation("off");
    setDictationError("mic_denied");
  };

  return {
    /** voice may be offered at all */
    available: !!options?.enabled,
    /** the service answered: no voice here */
    off: options?.enabled === false,
    micOpen: real && (listening || listenOver),
    canListen,
    canRead: !!options?.enabled && !on && dictation === "off",
    real,
    serverVoice,
    spoken: options?.tts === "device" || serverVoice,
    level,
    caption,
    live,
    note,
    dictation,
    dictationError,
    clearDictationError: () => setDictationError(null),
    startDictation,
    stopDictation: () => void finishDictation(),
    cancelDictation,
    allow,
    startLive,
    endLive: stopAll,
    stopTurn: () => void finishTurn.current(),
    toggleMute: () => {
      if (!live.muted) dropTurn();
      dispatch({ type: live.muted ? "UNMUTE" : "MUTE" });
    },
    interrupt: () => {
      unlockAudio();
      dispatch({ type: "INTERRUPT" });
    },
    listen: () => {
      unlockAudio();
      setNote("");
      dispatch({ type: "LISTEN" });
    },
    /** call before a written message is sent */
    typed: () => {
      speaker.stop();
      if (!on) return;
      unlockAudio();
      before.current = calls.current.reply?.id ?? -1;
      dropTurn();
      dispatch({ type: "TYPED" });
    },
    readAloud,
    stopReading: () => speaker.stop(),
    reading,
    unread,
    mouth: () => speaker.mouth(),
    /** a reviewed model only; the test head needs a developer to ask for it */
    avatar: !!options?.avatar && (!!options.avatar_model || process.env.NEXT_PUBLIC_AI_AVATAR_TEST === "1"),
    avatarModel: options?.avatar_model ?? null,
    avatarLow: options?.avatar_quality === "low",
  };
}
export type VoiceEngine = ReturnType<typeof useVoiceEngine>;
