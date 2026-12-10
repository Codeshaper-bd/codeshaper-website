import { test } from "node:test";
import assert from "node:assert/strict";
import { addDictated, initialLive, liveReducer } from "../src/lib/ai/liveMachine.ts";
import { capture } from "../src/lib/voice/capture.ts";
import { createSpeaker } from "../src/lib/voice/speaker.ts";

const play = (events, from = initialLive) => events.reduce((m, e) => liveReducer(m, typeof e === "string" ? { type: e } : e), from);
const start = { type: "START", permitted: true };

test("live voice takes turns: listen, write down, send, read, listen again", () => {
  assert.equal(play([{ type: "START", permitted: false }]).phase, "permission");
  assert.equal(play([{ type: "START", permitted: false }, "ALLOW"]).phase, "listening");
  assert.equal(play([start, "HEARD", "SENT", "REPLY", "SPOKEN"]).phase, "listening");
  assert.equal(play([start, "HEARD", "NOTHING"]).phase, "idle", "silence pauses instead of listening for ever");
  assert.equal(play([start, "HEARD", "NOTHING", "LISTEN"]).phase, "listening");
});

test("mute, interruption, typing and ending", () => {
  const speaking = play([start, "HEARD", "SENT", "REPLY"]);
  assert.equal(play(["INTERRUPT"], speaking).phase, "listening");
  const muted = play(["MUTE", "SPOKEN"], speaking);
  assert.deepEqual([muted.phase, muted.muted], ["listening", true], "muting is the microphone's and outlasts the reply");
  assert.equal(play(["TYPED"], speaking).phase, "thinking");
  assert.deepEqual(play(["END"], muted), initialLive);
  assert.equal(play(["REPLY", "SENT", "SPOKEN"]).phase, "off", "nothing happens once ended");
  assert.equal(play([{ type: "START", permitted: false }, { type: "FAIL", error: "mic_denied" }]).error, "mic_denied");
});

test("dictated words are added to the box, never over what was written, never past the limit", () => {
  assert.equal(addDictated("", " hello "), "hello");
  assert.equal(addDictated("We need ", "a booking app"), "We need a booking app");
  assert.equal(addDictated("x".repeat(1499), "more").length, 1500);
});

const options = { enabled: true, stt: "server", tts: "server", utterance_seconds: 30, silence_ms: 1500 };
const microphone = (wav) => {
  const log = { taken: 0 };
  return { log, record: () => ({ take: () => (log.taken++, wav) }) };
};

test("a turn releases the microphone before sending, and a cancelled turn sends nothing", async () => {
  const sent = [];
  const api = { transcribe: async (a) => (sent.push(a), { text: "hello" }) };
  const m = microphone(new Uint8Array(100));
  const turn = capture({ api, options, silenceMs: 1, sample: () => "", level: () => {}, ended: () => {}, microphone: m.record });
  const result = turn.take();
  assert.equal(m.log.taken, 1);
  assert.deepEqual(await result, { kind: "text", text: "hello" });
  assert.deepEqual(await turn.take(), { kind: "nothing" });
  const other = microphone(new Uint8Array(100));
  const cancelled = capture({ api, options, silenceMs: 1, sample: () => "", level: () => {}, ended: () => {}, microphone: other.record });
  cancelled.cancel();
  assert.deepEqual([other.log.taken, sent.length], [1, 1]);
  const quiet = capture({ api, options, silenceMs: 1, sample: () => "", level: () => {}, ended: () => {}, microphone: microphone(null).record });
  assert.deepEqual(await quiet.take(), { kind: "nothing" });
  const failing = capture({ api: { transcribe: async () => null }, options, silenceMs: 1, sample: () => "", level: () => {}, ended: () => {}, microphone: m.record });
  assert.deepEqual(await failing.take(), { kind: "failed" });
});

const fakePlay = () => {
  const players = [];
  return {
    players,
    play: (fetchPart, on) => {
      const p = { stopped: false, stop: () => (p.stopped = true), level: () => 0, mouth: () => "rest", mute: () => {} };
      players.push(Object.assign(p, { on, load: () => fetchPart(0) }));
      return p;
    },
  };
};

test("one thing plays at a time, the same reply is not started twice, and is not synthesised twice", async () => {
  let calls = 0;
  const api = { speak: async () => (calls++, { audio: "x" }) };
  const f = fakePlay();
  const speaker = createSpeaker(api, { play: f.play });
  const ends = [];
  const on = (name) => ({ level: () => {}, caption: () => {}, end: (how) => ends.push(`${name}:${how}`) });
  const a = { key: "a", text: "one", requestId: "r1" };
  speaker.speak(a, options, on("a"));
  speaker.speak(a, options, on("a-again"));
  assert.equal(f.players.length, 1);
  await f.players[0].load();
  speaker.speak({ key: "b", text: "two", requestId: "r2" }, options, on("b"));
  assert.ok(f.players[0].stopped, "the first stops before the second starts");
  assert.deepEqual(ends, ["a:stopped"]);
  speaker.speak(a, options, on("a"));
  await f.players[2].load();
  assert.equal(calls, 1, "hearing it again costs nothing");
  speaker.stop();
  assert.equal(speaker.playing(), null);
  speaker.speak({ key: "c", text: "no id" }, options, on("c"));
  assert.equal(ends.at(-1), "c:failed", "a paid voice reads only what the service answered");
});

test("a failed synthesis is asked for again, not remembered", async () => {
  let calls = 0;
  const f = fakePlay();
  const speaker = createSpeaker({ speak: async () => (calls++, null) }, { play: f.play });
  const on = { level: () => {}, caption: () => {}, end: () => {} };
  for (const key of ["a", "b"]) {
    speaker.speak({ key, text: "t", requestId: "r" }, options, on);
    await f.players.at(-1).load();
    await new Promise((r) => setTimeout(r));
    speaker.stop();
  }
  assert.equal(calls, 2);
});
