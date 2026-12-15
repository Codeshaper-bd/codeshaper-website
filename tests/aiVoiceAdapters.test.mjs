import { test } from "node:test";
import assert from "node:assert/strict";
import { createSilenceDetector } from "../src/lib/voice/silence.ts";
import { localVoice, mockSpeaker, mockTranscriber, spokenLang } from "../src/lib/voice/adapters.ts";
import { at, estimate } from "../src/lib/voice/visemes.ts";
import { parseOptions, parseReservation } from "../src/lib/voice/client.ts";

/** time that moves only when told */
const clock = () => {
  let now = 0;
  let run = null;
  return { timers: { now: () => now, every: (fn) => ((run = fn), () => (run = null)) }, tick: (n) => { for (let i = 0; i < n && run; i++) { now += 100; run(); } }, running: () => !!run };
};

test("silence ends a turn only after speech, and nobody speaking is reported", () => {
  const d = createSilenceDetector({ silenceMs: 500 });
  assert.equal(d(0, 0), "waiting");
  assert.equal(d(0.5, 100), "speaking");
  assert.equal(d(0, 200), "speaking");
  assert.equal(d(0.5, 400), "speaking", "a short pause is not the end");
  assert.equal(d(0, 500), "speaking");
  assert.equal(d(0, 1000), "finished");
  const quiet = createSilenceDetector({ silenceMs: 500, giveUpMs: 1000 });
  quiet(0, 0);
  assert.equal(quiet(0, 1000), "nothing");
});

test("a constant fan is the floor: speech over it ends, and the fan alone ends the turn", () => {
  const d = createSilenceDetector({ silenceMs: 500 });
  assert.equal(d(0.15, 0), "waiting", "fan alone is not speech");
  assert.equal(d(0.15, 500), "waiting");
  assert.equal(d(0.6, 600), "speaking", "a voice over the fan is speech");
  assert.equal(d(0.6, 800), "speaking");
  assert.equal(d(0.15, 900), "speaking", "a short pause is not the end");
  assert.equal(d(0.15, 1400), "finished", "back to fan level for silenceMs ends the turn");
});

test("the mock transcriber reports words, stops at silence or the limit, and abort says nothing", () => {
  const c = clock();
  const got = { partial: [], done: null };
  const on = { level: () => {}, partial: (t) => got.partial.push(t), done: (t) => (got.done = t), failed: () => (got.done = "") };
  mockTranscriber(() => "one two three", c.timers).start(on, { silenceMs: 500, maxMs: 30_000 });
  c.tick(100);
  assert.equal(got.done, "one two three");
  assert.ok(got.partial.length >= 2 && !c.running());

  got.done = null;
  mockTranscriber(() => "a very long sentence that keeps going on and on", c.timers).start(on, { silenceMs: 500, maxMs: 500 });
  c.tick(100);
  assert.ok(got.done && got.done.split(" ").length < 10, "cut at the reserved time");

  got.done = null;
  const t = mockTranscriber(() => "x y", c.timers);
  t.start(on, { silenceMs: 500, maxMs: 30_000 });
  t.abort();
  c.tick(50);
  assert.equal(got.done, null);
});

test("the mock voice finishes once and stop is final", () => {
  const c = clock();
  let done = 0;
  const s = mockSpeaker(c.timers);
  s.speak("a short reply", { level: () => {}, done: () => done++ });
  c.tick(200);
  assert.equal(done, 1);
  s.speak("again", { level: () => {}, done: () => done++ });
  s.stop();
  c.tick(200);
  assert.equal(done, 1);
});

test("only an on-device voice may speak", () => {
  assert.equal(localVoice([{ localService: false, lang: "en-US" }]), null);
  assert.equal(localVoice([{ localService: false, lang: "en-US" }, { localService: true, lang: "en-GB" }]).lang, "en-GB");
});

test("Bangla words are read as Bangla, other words follow the setting", () => {
  assert.equal(spokenLang("আসসালামু আলাইকুম", "multi"), "bn");
  assert.equal(spokenLang("Hello there", "multi"), "en");
  assert.equal(spokenLang("Hello there", "bn"), "bn");
  assert.equal(localVoice([{ localService: true, lang: "en-US" }, { localService: true, lang: "bn-BD" }], spokenLang("ধন্যবাদ", "multi")).lang, "bn-BD");
});

test("mouth shapes cover the text in order and rest outside it", () => {
  const f = estimate("Mama, vote.");
  assert.equal(f[0].viseme, "closed");
  assert.ok(f.every((x, i) => x.end > x.start && (i === 0 || x.start === f[i - 1].end)));
  assert.equal(at(f, f[1].start), "open");
  assert.equal(at(f, 10 ** 9), "rest");
});

test("voice settings and reservations that do not fit are refused", () => {
  assert.ok(parseOptions({ enabled: true, stt: "mock", tts: "mock", language: "en", utterance_seconds: 30, silence_ms: 1500, avatar: false }));
  assert.equal(parseOptions({ enabled: true, stt: "mock", tts: "cloud", language: "en", utterance_seconds: 30, silence_ms: 1500, avatar: false }), null);
  assert.equal(parseReservation({ id: "x", seconds: 5 }), null);
  assert.equal(parseReservation({ id: "0".repeat(26), seconds: 600 }), null);
});
