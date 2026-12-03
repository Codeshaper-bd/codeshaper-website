"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch } from "react";
import { deviceSpeaker, mockSpeaker, mockTranscriber } from "@/lib/voice/adapters";
import { createVoiceClient, type VoiceOptions } from "@/lib/voice/client";
import { askMicrophone, microphoneSupported, record, watch, type Recording } from "@/lib/voice/microphone";
import { playReply, unlockAudio, type Player } from "@/lib/voice/player";
import { base64, createBargeIn } from "@/lib/voice/wav";
import { at, estimate, type Viseme, type VisemeFrame } from "@/lib/voice/visemes";
import type { VoiceEvent, VoiceModel } from "@/lib/ai/voiceMachine";

/**
 * Drives the voice states from the speech adapters and the voice budget, when connected. The screen and the
 * state machine are the same as the scripted prototype's. Anything that cannot run ends in "type instead".
 */
export function useVoiceEngine({ connected, active, voice, dispatch, sample, reply }: {
  connected: boolean;
  active: boolean;
  voice: VoiceModel;
  dispatch: Dispatch<VoiceEvent>;
  sample: () => string;
  reply?: { state: string; text: string; requestId?: string };
}) {
  const api = useMemo(() => createVoiceClient(), []);
  const [options, setOptions] = useState<VoiceOptions | null | "loading">("loading");
  const [level, setLevel] = useState(0);
  const [partial, setPartial] = useState("");
  const [limit, setLimit] = useState(false);
  /** the last turn held no words: said plainly, not as an error */
  const [silent, setSilent] = useState(false);
  /** a real attempt that did not work: said plainly, text carries on */
  const [trouble, setTrouble] = useState<"listen" | "speak" | null>(null);
  /** the piece of the reply being heard, shown as its caption */
  const [caption, setCaption] = useState("");
  const recording = useRef<Recording | null>(null);
  const wav = useRef<Uint8Array | null>(null);
  const player = useRef<Player | null>(null);
  const stt = useRef<ReturnType<typeof mockTranscriber> | null>(null);
  const tts = useRef<ReturnType<typeof mockSpeaker> | null>(null);
  const heard = useRef("");
  /** lips for the voices that report no timing: worked out from the spelling */
  const guess = useRef<{ frames: VisemeFrame[]; from: number } | null>(null);
  const said = useRef(sample);
  said.current = sample;

  useEffect(() => {
    if (!connected || !active) return;
    let gone = false;
    void api.options().then((o) => !gone && setOptions(o));
    // asks the browser to load its voices before the first reply
    window.speechSynthesis?.getVoices();
    return () => {
      gone = true;
    };
  }, [api, connected, active]);

  const opts = options === "loading" ? null : options;
  /** the visitor's microphone is really used */
  const real = opts?.stt === "server";
  const cannot = !!opts && (opts.stt === "unavailable" || (real && !microphoneSupported()));
  const ready = connected && !!opts?.enabled && !cannot;
  const serverVoice = opts?.tts === "server";

  const interim = useRef("");
  // listening: reserve, transcribe until silence or the limit, settle
  const listening = voice.state === "listening";
  useEffect(() => {
    if (!ready || !listening || !opts) return;
    let gone = false;
    let held: string | null = null;
    const from = Date.now();
    setPartial("");
    setSilent(false);
    heard.current = "";
    // what the previous turn heard is not this turn's
    interim.current = "";
    setTrouble(null);
    wav.current = null;
    if (opts.stt === "server") {
      const r = (recording.current = record(
        { level: setLevel, end: () => dispatch({ type: "STOP" }), failed: () => dispatch({ type: "STOP" }) },
        { silenceMs: opts.silence_ms, maxMs: opts.utterance_seconds * 1000 },
      ));
      return () => {
        // stopped or cancelled: the microphone is released either way
        wav.current = r.take();
        setLevel(0);
      };
    }
    const adapter = (stt.current = mockTranscriber(() => said.current()));
    void api.reserve("listen").then((r) => {
      if (gone) return r && api.settle(r.id, 0);
      if (!r) {
        setLimit(true);
        return dispatch({ type: "CANCEL" });
      }
      held = r.id;
      adapter.start(
        {
          level: setLevel,
          partial: setPartial,
          done: (text) => {
            heard.current = text;
            dispatch({ type: "STOP" });
          },
          failed: () => {
            heard.current = "";
            dispatch({ type: "STOP" });
          },
        },
        { silenceMs: opts.silence_ms, maxMs: r.seconds * 1000 },
      );
    });
    return () => {
      gone = true;
      // the visitor pressed stop: keep what was heard so far
      adapter.finish();
      adapter.abort();
      setLevel(0);
      if (held) api.settle(held, (Date.now() - from) / 1000);
    };
  }, [ready, listening, opts, api, dispatch]);

  interim.current = partial;
  useEffect(() => {
    if (!ready) return;
    if (voice.state === "stopped") dispatch({ type: "TRANSCRIBE" });
    if (voice.state === "transcribing" && real) {
      const audio = wav.current;
      if (!audio) {
        setSilent(true);
        return dispatch({ type: "CANCEL" });
      }
      let gone = false;
      void api.transcribe(base64(audio)).then((r) => {
        if (gone) return;
        wav.current = null;
        if (!r) return dispatch({ type: "TRANSCRIPTION_FAILED" });
        if (r.text) return dispatch({ type: "TRANSCRIBED", text: r.text });
        setSilent(true);
        dispatch({ type: "CANCEL" });
      });
      return () => {
        gone = true;
      };
    }
    if (voice.state === "transcribing") {
      const text = heard.current || interim.current;
      if (text) return dispatch({ type: "TRANSCRIBED", text });
      // stopped before anything was said: back to the start, nothing failed
      setSilent(true);
      dispatch({ type: "CANCEL" });
    }
  }, [ready, real, voice.state, api, dispatch]);

  // speaking: the finished reply, once; stop, mute and interrupting are the visitor's
  const speaking = voice.state === "speaking" || voice.state === "muted";
  const text = reply?.state === "done" ? reply.text : "";
  const replyId = reply?.state === "done" ? reply.requestId : undefined;
  useEffect(() => {
    if (!ready || !speaking || !text || !opts) return;
    const requestId = replyId;
    if (opts.tts === "server" && requestId) {
      setTrouble(null);
      let frame = 0;
      const p = (player.current = playReply((part) => api.speak(requestId, part), {
        part: setCaption,
        done: () => dispatch({ type: "DONE" }),
        failed: () => {
          setTrouble("speak");
          dispatch({ type: "DONE" });
        },
      }));
      // no sound possible here: the reply is on screen
      if (!p) return dispatch({ type: "DONE" });
      const paint = () => {
        setLevel(p.level());
        frame = requestAnimationFrame(paint);
      };
      frame = requestAnimationFrame(paint);
      return () => {
        cancelAnimationFrame(frame);
        p.stop();
        player.current = null;
        setLevel(0);
        setCaption("");
      };
    }
    let gone = false;
    let held: string | null = null;
    const from = Date.now();
    const adapter = (tts.current = (opts.tts === "device" ? deviceSpeaker() : null) ?? mockSpeaker());
    void api.reserve("speak").then((r) => {
      if (gone) return r && api.settle(r.id, 0);
      // out of voice time: the reply is on screen as text
      if (!r) return setLimit(true);
      held = r.id;
      guess.current = { frames: estimate(text), from: performance.now() };
      adapter.speak(text, { level: setLevel, done: () => dispatch({ type: "DONE" }) });
      window.setTimeout(() => !gone && (adapter.stop(), dispatch({ type: "DONE" })), r.seconds * 1000);
    });
    return () => {
      gone = true;
      adapter.stop();
      guess.current = null;
      setLevel(0);
      if (held) api.settle(held, (Date.now() - from) / 1000);
    };
  }, [ready, speaking, text, replyId, opts, api, dispatch]);

  // talking over the reply: only where the visitor already allowed the microphone, and not while muted
  const listenOver = ready && real && serverVoice && voice.state === "speaking" && voice.permitted;
  useEffect(() => {
    if (!listenOver) return;
    const over = createBargeIn();
    return watch((l, at) => over(l, at) && dispatch({ type: "INTERRUPT" }));
  }, [listenOver, dispatch]);

  const muted = voice.state === "muted";
  useEffect(() => {
    tts.current?.mute(muted);
    player.current?.mute(muted);
  }, [muted]);

  return {
    connected,
    // only once asked for: before consent nothing is fetched, and the notice must show
    loading: connected && active && options === "loading",
    unavailable: connected && options !== "loading" && (!opts?.enabled || cannot),
    live: ready,
    limit,
    silent,
    level,
    partial,
    spoken: opts?.tts === "device" || serverVoice,
    real,
    serverVoice,
    trouble,
    caption,
    language: opts?.language ?? "en",
    /** from a click or tap, so that sound may start later */
    unlock: () => void unlockAudio(),
    askMicrophone,
    /** the mouth shape being heard now, for the avatar */
    mouth: (): Viseme => player.current?.mouth() ?? (guess.current ? at(guess.current.frames, performance.now() - guess.current.from) : "rest"),
    avatar: !!opts?.avatar,
    avatarModel: opts?.avatar_model ?? null,
    avatarLow: opts?.avatar_quality === "low",
    finish: () => (real ? dispatch({ type: "STOP" }) : stt.current?.finish()),
  };
}
export type VoiceEngine = ReturnType<typeof useVoiceEngine>;
