import { test } from "node:test";
import assert from "node:assert/strict";
import { createTestHead } from "../src/lib/avatar/testHead.ts";
import { blink, ease, face, gaze, REQUIRED_MORPHS } from "../src/lib/avatar/behaviour.ts";
import { problems } from "../src/lib/avatar/asset.ts";
import { adapt, startTier } from "../src/lib/avatar/quality.ts";

test("the face stays within bounds and only speaking moves the lips", () => {
  for (const state of ["idle", "listening", "thinking", "speaking"]) {
    for (let ms = 0; ms < 20_000; ms += 137) {
      const f = face(state, ms, "open");
      for (const [k, v] of Object.entries(f.weights)) {
        assert.ok(v >= 0 && v <= 1, `${k} ${v}`);
        assert.ok(REQUIRED_MORPHS.includes(k), k);
      }
      assert.ok(Math.abs(f.head.yaw) < 0.035 && Math.abs(f.head.pitch) < 0.035);
    }
    assert.equal((face(state, 0, "open").weights.jawOpen ?? 0) > 0, state === "speaking");
  }
});

test("blinks are short, happen at uneven times, and gaze stays small", () => {
  const starts = [];
  let closed = 0;
  for (let ms = 0; ms < 60_000; ms += 10) {
    const b = blink(ms);
    if (b > 0 && blink(ms - 10) === 0) starts.push(ms);
    if (b > 0) closed += 10;
    assert.ok(Math.abs(gaze(ms)) <= 0.25);
  }
  const gaps = starts.slice(1).map((s, i) => s - starts[i]);
  assert.ok(starts.length >= 10 && closed < 3_000);
  assert.ok(new Set(gaps).size > 3 && gaps.every((g) => g > 1_500 && g < 6_500));
});

test("reduced motion stops the head and eyes, not blinking or speech", () => {
  const f = face("speaking", 5_000, "open", true);
  assert.equal(Math.abs(f.head.yaw) + Math.abs(f.head.pitch) + f.breath + f.weights.eyeLookInLeft + f.weights.eyeLookOutLeft, 0);
  assert.ok(f.weights.jawOpen > 0);
});

test("changes are eased, except the lids", () => {
  const e = ease({}, { jawOpen: 1, eyeBlinkLeft: 1 }, 16);
  assert.ok(e.jawOpen > 0 && e.jawOpen < 0.5);
  assert.equal(e.eyeBlinkLeft, 1);
});

test("a model is refused without a licence, within budget, and with every face shape", () => {
  const good = { path: "/ai/avatar/head.glb", sha256: "a".repeat(64), license: { name: "L", url: "https://example.test/l", commercialWebUse: true, reviewedBy: "owner" }, bytes: 5e6, triangles: 50_000, largestTexture: 2048, morphs: REQUIRED_MORPHS };
  assert.deepEqual(problems(good, REQUIRED_MORPHS), []);
  assert.equal(problems({ ...good, license: { ...good.license, commercialWebUse: false } }, REQUIRED_MORPHS).length, 1);
  assert.equal(problems({ ...good, path: "https://cdn.example.test/x.glb", bytes: 2e7, morphs: [] }, REQUIRED_MORPHS).length, 3);
});

test("weak devices never load it, and slow frames only step down", () => {
  assert.equal(startTier({ webgl2: false }), "off");
  assert.equal(startTier({ webgl2: true, saveData: true }), "off");
  assert.equal(startTier({ webgl2: true, coarsePointer: true }), "low");
  assert.equal(startTier({ webgl2: true }), "high");
  const slow = Array(60).fill(80);
  assert.equal(adapt("high", slow), "low");
  assert.equal(adapt("low", slow), "off");
  assert.equal(adapt("low", Array(60).fill(10)), "low");
});

test("the test head carries every face shape, and the mouth shapes really move it", () => {
  const { root, eyes, lids } = createTestHead(48);
  const head = root.children[0];
  assert.deepEqual(Object.keys(head.morphTargetDictionary).sort(), REQUIRED_MORPHS);
  const moved = (name) => head.geometry.morphAttributes.position[head.morphTargetDictionary[name]].array.some((v) => Math.abs(v) > 0.005);
  for (const name of ["jawOpen", "mouthClose", "mouthFunnel", "mouthPucker", "mouthSmileLeft", "mouthStretchRight", "browInnerUp"]) assert.ok(moved(name), name);
  assert.deepEqual([eyes.length, lids.length], [2, 2]);
});
