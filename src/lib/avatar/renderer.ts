/**
 * Draws a head and copies the behaviour layer's numbers onto it, every frame, reading the mouth from whoever
 * is playing the voice. Loaded only when the avatar is opened. Frees everything it made when closed.
 */
import { DirectionalLight, HemisphereLight, Mesh, Object3D, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, Texture, Material } from "three";
import { ease, face, type FaceState, type Weights } from "./behaviour.ts";
import { adapt, settings, type Tier } from "./quality.ts";
import { createTestHead } from "./testHead.ts";
import type { Viseme } from "../voice/visemes.ts";

export type Model = { path: string; sha256: string };
export type Avatar = { dispose: () => void };
type Options = {
  canvas: HTMLCanvasElement;
  model: Model | null;
  tier: Exclude<Tier, "off">;
  reducedMotion: boolean;
  state: () => FaceState;
  mouth: () => Viseme;
  /** the device cannot keep up, or the picture was lost */
  onGiveUp: () => void;
};

/** The reviewed file only: its fingerprint must be the one that was approved. */
async function loadModel(model: Model): Promise<Object3D> {
  const bytes = await (await fetch(model.path, { credentials: "omit" })).arrayBuffer();
  const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (digest !== model.sha256) throw new Error("the avatar file is not the approved one");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  return (await new GLTFLoader().parseAsync(bytes, "/ai/avatar/")).scene;
}

export async function createAvatar(o: Options): Promise<Avatar> {
  let tier = o.tier;
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: tier === "high", alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  const sky = new HemisphereLight("#ffffff", "#9a8f9f", 1.5);
  const key = new DirectionalLight("#fff4ea", 1.7);
  key.position.set(1.6, 1.8, 3);
  const rim = new DirectionalLight("#b9b4ff", 1.1);
  rim.position.set(-2.5, 0.6, -1.5);
  scene.add(sky, key, rim);

  let root: Object3D;
  let eyes: Mesh[] = [];
  let lids: Mesh[] = [];
  try {
    if (o.model) root = await loadModel(o.model);
    else ({ root, eyes, lids } = createTestHead(tier === "high" ? 160 : 96));
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  scene.add(root);
  camera.position.set(0, -0.15, 7);
  camera.lookAt(0, -0.2, 0);

  const faces: Mesh[] = [];
  root.traverse((n) => {
    if (n instanceof Mesh && n.morphTargetDictionary) faces.push(n);
  });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = o.canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings(tier).pixelRatio));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const watcher = new ResizeObserver(resize);
  watcher.observe(o.canvas);
  resize();

  let weights: Weights = {};
  let frame = 0;
  let last = 0;
  let times: number[] = [];
  let closed = false;
  const draw = (now: number) => {
    if (closed) return;
    frame = requestAnimationFrame(draw);
    const dt = last ? now - last : 16;
    if (last && dt < 1000 / settings(tier).fps - 2) return;
    last = now;
    const f = face(o.state(), now, o.mouth(), o.reducedMotion);
    weights = ease(weights, f.weights, dt);
    for (const mesh of faces) {
      for (const [name, i] of Object.entries(mesh.morphTargetDictionary!)) mesh.morphTargetInfluences![i] = weights[name] ?? 0;
    }
    const side = (weights.eyeLookInRight ?? 0) - (weights.eyeLookInLeft ?? 0);
    const up = weights.eyeLookUpLeft ?? 0;
    for (const eye of eyes) eye.rotation.set(-up * 0.35, side * 0.6, 0);
    // open: the cap sits back behind the brow; closed: rolled over the front of the eye
    for (const lid of lids) lid.rotation.x = 0.4 + (weights.eyeBlinkLeft ?? 0) * 1.35;
    root.rotation.set(f.head.pitch, f.head.yaw, 0);
    root.position.y = f.breath * 0.012;
    const from = performance.now();
    renderer.render(scene, camera);
    // slow frames (not the intended gap between them) are what lowers the quality
    times.push(Math.max(performance.now() - from, dt - 1000 / settings(tier).fps));
    o.canvas.dataset.jaw = (weights.jawOpen ?? 0).toFixed(2);
    o.canvas.dataset.frames = String(Number(o.canvas.dataset.frames ?? 0) + 1);
    if (times.length >= 90) {
      const next = adapt(tier, times);
      times = [];
      if (next === "off") return o.onGiveUp();
      if (next !== tier) {
        tier = next;
        resize();
      }
    }
  };
  const visibility = () => {
    cancelAnimationFrame(frame);
    last = 0;
    times = [];
    if (!document.hidden && !closed) frame = requestAnimationFrame(draw);
  };
  const lost = (e: Event) => {
    e.preventDefault();
    o.onGiveUp();
  };
  document.addEventListener("visibilitychange", visibility);
  o.canvas.addEventListener("webglcontextlost", lost);
  visibility();

  return {
    dispose() {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      o.canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((n) => {
        if (!(n instanceof Mesh)) return;
        n.geometry.dispose();
        for (const m of ([] as Material[]).concat(n.material)) {
          for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
