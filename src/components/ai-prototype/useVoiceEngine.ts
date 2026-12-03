"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch } from "react";
import { deviceSpeaker, mockSpeaker, mockTranscriber } from "@/lib/voice/adapters";
import { createVoiceClient, type VoiceOptions } from "@/lib/voice/client";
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
  reply?: { state: string; text: string };
}) {
  const api = useMemo(() => createVoiceClient(), []);
  const [options, setOptions] = useState<VoiceOptions | null | "loading">("loading");
  const [level, setLevel] = useState(0);
  const [partial, setPartial] = useState("");
  const [limit, setLimit] = useState(false);
  /** the last turn held no words: said plainly, not as an error */
  const [silent, setSilent] = useState(false);
  const stt = useRef<ReturnType<typeof mockTranscriber> | null>(null);
  const tts = useRef<ReturnType<typeof mockSpeaker> | null>(null);
  const heard = useRef("");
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
  const ready = connected && !!opts?.enabled;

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
    if (voice.state === "transcribing") {
      const text = heard.current || interim.current;
      if (text) return dispatch({ type: "TRANSCRIBED", text });
      // stopped before anything was said: back to the start, nothing failed
      setSilent(true);
      dispatch({ type: "CANCEL" });
    }
  }, [ready, voice.state, dispatch]);

  // speaking: the finished reply, once; stop, mute and interrupting are the visitor's
  const speaking = voice.state === "speaking" || voice.state === "muted";
  const text = reply?.state === "done" ? reply.text : "";
  useEffect(() => {
    if (!ready || !speaking || !text || !opts) return;
    let gone = false;
    let held: string | null = null;
    const from = Date.now();
    const adapter = (tts.current = (opts.tts === "device" ? deviceSpeaker() : null) ?? mockSpeaker());
    void api.reserve("speak").then((r) => {
      if (gone) return r && api.settle(r.id, 0);
      // out of voice time: the reply is on screen as text
      if (!r) return setLimit(true);
      held = r.id;
      adapter.speak(text, { level: setLevel, done: () => dispatch({ type: "DONE" }) });
      window.setTimeout(() => !gone && (adapter.stop(), dispatch({ type: "DONE" })), r.seconds * 1000);
    });
    return () => {
      gone = true;
      adapter.stop();
      setLevel(0);
      if (held) api.settle(held, (Date.now() - from) / 1000);
    };
  }, [ready, speaking, text, opts, api, dispatch]);

  const muted = voice.state === "muted";
  useEffect(() => {
    tts.current?.mute(muted);
  }, [muted]);

  return {
    connected,
    loading: connected && options === "loading",
    unavailable: connected && options !== "loading" && !opts?.enabled,
    live: ready,
    limit,
    silent,
    level,
    partial,
    spoken: opts?.tts === "device",
    avatar: !!opts?.avatar,
    finish: () => stt.current?.finish(),
  };
}
export type VoiceEngine = ReturnType<typeof useVoiceEngine>;
