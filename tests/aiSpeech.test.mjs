import { test } from "node:test";
import assert from "node:assert/strict";
import { base64, createBargeIn, downsample, encodeWav, loudness, normalize } from "../src/lib/voice/wav.ts";
import { fromMarks, at } from "../src/lib/voice/visemes.ts";
import { createVoiceClient, parseOptions, parseSpeech, parseTranscript } from "../src/lib/voice/client.ts";
import { securityHeaderRules } from "../src/lib/securityHeaders.mjs";

test("microphone samples become the one WAV the server accepts", () => {
  const down = downsample(new Float32Array(48000).fill(0.5), 48000);
  assert.equal(down.length, 16000);
  assert.ok(Math.abs(down[10] - 0.5) < 1e-6);
  const wav = encodeWav(down);
  const view = new DataView(wav.buffer);
  assert.equal(Buffer.from(wav.slice(0, 4)).toString(), "RIFF");
  assert.deepEqual([view.getUint16(20, true), view.getUint16(22, true), view.getUint32(24, true), view.getUint16(34, true)], [1, 1, 16000, 16]);
  assert.equal(wav.length, 44 + 32000);
  assert.equal(base64(wav), Buffer.from(wav).toString("base64"));
  assert.equal(loudness(new Float32Array(100)), 0);
  assert.equal(loudness(new Float32Array(100).fill(0.9)), 1);
});

test("a quiet voice is turned up, a loud one and silence are left alone", () => {
  const quiet = normalize(new Float32Array([0.05, -0.02, 0.01]));
  assert.ok(Math.abs(quiet[0] - 0.9) < 1e-6);
  assert.ok(Math.abs(quiet[1] + 0.36) < 1e-6);
  const loud = normalize(new Float32Array([0.95, -0.5]));
  assert.ok(Math.abs(loud[0] - 0.95) < 1e-6 && Math.abs(loud[1] + 0.5) < 1e-6);
  assert.deepEqual([...normalize(new Float32Array(3))], [0, 0, 0]);
  assert.ok(Math.abs(normalize(new Float32Array([0.001]))[0] - 0.02) < 1e-6);
});

test("talking over the reply needs to be loud for a while", () => {
  const over = createBargeIn({ threshold: 0.3, ms: 300 });
  assert.equal(over(0.9, 0), false);
  assert.equal(over(0.1, 100), false);
  assert.equal(over(0.9, 200), false);
  assert.equal(over(0.9, 520), true);
});

test("real character timing drives the mouth, in any script", () => {
  const frames = fromMarks({ chars: ["m", "a", " ", "ক"], starts: [0, 0.1, 0.2, 0.3], ends: [0.1, 0.2, 0.3, 0.4] });
  assert.deepEqual([at(frames, 50), at(frames, 150), at(frames, 250), at(frames, 350), at(frames, 900)], ["closed", "open", "rest", "open", "rest"]);
});

test("speech answers are checked before they are used", () => {
  const options = { enabled: true, stt: "server", tts: "server", language: "bn", utterance_seconds: 30, silence_ms: 1500, avatar: false, avatar_model: null, avatar_quality: "auto" };
  assert.deepEqual(parseOptions({ ...options, extra: 1 }), options);
  assert.equal(parseOptions({ ...options, stt: "browser" }), null);
  const part = { audio: "bXAz", mime: "audio/mpeg", marks: { chars: ["a"], starts: [0], ends: [0.1] }, text: "a", part: 0, parts: 1 };
  assert.deepEqual(parseSpeech(part), part);
  assert.equal(parseSpeech({ ...part, marks: { chars: ["a"], starts: [], ends: [] } }).marks, null);
  assert.equal(parseSpeech({ ...part, mime: "text/html" }), null);
  assert.equal(parseSpeech({ ...part, parts: 99 }), null);
  assert.equal(parseTranscript({ text: "x".repeat(2000) }), null);
});

test("an avatar file that is not acceptable means no avatar, never a stand-in", () => {
  const base = { enabled: true, stt: "mock", tts: "mock", language: "en", utterance_seconds: 30, silence_ms: 1500, avatar: true };
  assert.equal(parseOptions(base).avatar, true);
  const model = { path: "/ai/avatar/head.glb", sha256: "a".repeat(64) };
  assert.deepEqual(parseOptions({ ...base, avatar_model: model }).avatar_model, model);
  for (const bad of [{ ...model, path: "https://elsewhere.test/head.glb" }, { ...model, sha256: "x" }]) assert.equal(parseOptions({ ...base, avatar_model: bad }).avatar, false);
});

test("a failed speech call is simply nothing, so the screen falls back to text", async () => {
  const api = createVoiceClient(async () => new Response("{}", { status: 503 }));
  assert.equal(await api.transcribe("AAAA"), null);
  assert.equal(await api.speak("11111111-1111-1111-1111-111111111111", 0), null);
});

test("the microphone is refused by the site unless real voice is built in", () => {
  const policy = (env) => securityHeaderRules(env)[0].headers.find((h) => h.key === "Permissions-Policy").value;
  assert.match(policy({}), /microphone=\(\)/);
  assert.match(policy({ AI_MICROPHONE: "1" }), /microphone=\(self\)/);
});
