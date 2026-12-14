/**
 * Speech in and speech out, behind two small interfaces so a provider can be added without touching the
 * screen. Today: a MOCK transcriber that never opens the microphone, a silent MOCK voice, and the visitor's
 * own ON-DEVICE voice. Nothing here sends audio or text anywhere.
 */
import { createSilenceDetector } from "./silence.ts";

export type Listener = { level: (v: number) => void; partial: (text: string) => void; done: (text: string) => void; failed: () => void };
export type SpeechToText = { start: (on: Listener, options: { silenceMs: number; maxMs: number }) => void; finish: () => void; abort: () => void };
export type Speaker = { level: (v: number) => void; done: () => void };
export type TextToSpeech = { kind: "mock" | "device"; speak: (text: string, on: Speaker) => void; stop: () => void; mute: (muted: boolean) => void };

type Timers = { every: (fn: () => void, ms: number) => () => void; now: () => number };
const browser: Timers = {
  every: (fn, ms) => {
    const t = setInterval(fn, ms);
    return () => clearInterval(t);
  },
  now: () => Date.now(),
};
const FRAME = 100;
/** a calm, speech-like loudness without randomness */
const wobble = (i: number) => 0.35 + 0.3 * Math.abs(Math.sin(i * 0.9)) + 0.2 * Math.abs(Math.sin(i * 0.37));

export function mockTranscriber(sample: () => string, timers: Timers = browser): SpeechToText {
  let stop: (() => void) | null = null;
  let end: (() => void) | null = null;
  const halt = () => {
    stop?.();
    stop = end = null;
  };
  return {
    start(on, { silenceMs, maxMs }) {
      halt();
      const words = sample().split(/\s+/).filter(Boolean);
      const detect = createSilenceDetector({ silenceMs });
      const speakFrames = Math.max(8, words.length * 3);
      const from = timers.now();
      let i = 0;
      let heard = "";
      end = () => {
        const text = heard;
        halt();
        if (text) on.done(text);
        else on.failed();
      };
      stop = timers.every(() => {
        const level = i < speakFrames ? wobble(i) : 0.02;
        const spoken = words.slice(0, Math.min(words.length, Math.ceil(((i + 1) / speakFrames) * words.length))).join(" ");
        if (i < speakFrames && spoken !== heard) on.partial((heard = spoken));
        on.level(level);
        i++;
        const state = detect(level, timers.now());
        if (state === "finished" || state === "nothing" || timers.now() - from >= maxMs) end?.();
      }, FRAME);
    },
    finish: () => end?.(),
    abort: halt,
  };
}

export function mockSpeaker(timers: Timers = browser): TextToSpeech {
  let stop: (() => void) | null = null;
  const halt = () => {
    stop?.();
    stop = null;
  };
  return {
    kind: "mock",
    speak(text, on) {
      halt();
      const frames = Math.ceil((text.split(/\s+/).length * 320) / FRAME) + 6;
      let i = 0;
      stop = timers.every(() => {
        on.level(wobble(i));
        if (++i >= frames) {
          halt();
          on.done();
        }
      }, FRAME);
    },
    stop: halt,
    mute: () => {},
  };
}

/** Only voices that run on the visitor's device: a "network" voice would send the reply to a third party. */
export const localVoice = (voices: { localService: boolean; lang: string }[], lang = "en") => voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(lang)) ?? null;

/** Bangla script is read by a Bangla voice when the device has one; everything else follows the setting. */
export const spokenLang = (text: string, language = "en") => (/[\u0980-\u09FF]/.test(text) || language === "bn" ? "bn" : "en");

export function deviceSpeaker(language = "en"): TextToSpeech | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const synth = window.speechSynthesis;
  if (!localVoice(synth.getVoices(), "") && !localVoice(synth.getVoices())) return null;
  let pulse = 0;
  let current: SpeechSynthesisUtterance | null = null;
  let args: { text: string; on: Speaker } | null = null;
  let quiet = false;
  const halt = () => {
    clearInterval(pulse);
    current = null;
    synth.cancel();
  };
  const say = () => {
    if (!args) return;
    const { text, on } = args;
    const u = new SpeechSynthesisUtterance(text);
    const picked = (localVoice(synth.getVoices(), spokenLang(text, language)) ?? localVoice(synth.getVoices(), "")) as SpeechSynthesisVoice | null;
    if (picked) {
      u.voice = picked;
      u.lang = picked.lang;
    }
    u.volume = quiet ? 0 : 1;
    let i = 0;
    pulse = window.setInterval(() => on.level(wobble(i++)), FRAME);
    u.onend = u.onerror = () => {
      if (current !== u) return;
      clearInterval(pulse);
      current = null;
      on.done();
    };
    current = u;
    synth.speak(u);
  };
  return {
    kind: "device",
    speak(text, on) {
      halt();
      args = { text, on };
      say();
    },
    stop() {
      args = null;
      halt();
    },
    // the browser cannot change a running utterance's volume: muting stops the sound, the text stays
    mute(muted) {
      quiet = muted;
      if (muted) synth.pause();
      else synth.resume();
    },
  };
}
