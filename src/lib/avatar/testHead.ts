/**
 * A TEST head made entirely by this code: no downloaded asset, so no licence question. It is a plain clay
 * mannequin that carries every face shape the behaviour layer drives, to prove the renderer and the lip and
 * eye animation. It is NOT the consultant and is never shown outside development.
 */
import { Color, Group, Mesh, MeshStandardMaterial, SphereGeometry, Float32BufferAttribute, Vector3 } from "three";
import { REQUIRED_MORPHS } from "./behaviour.ts";

type V = [number, number, number];
const near = (p: Vector3, c: V, r: number) => Math.exp(-(((p.x - c[0]) ** 2 + (p.y - c[1]) ** 2 + (p.z - c[2]) ** 2) / (r * r)));

/** the head's resting surface, from a point on the unit sphere */
function shape(p: Vector3): Vector3 {
  const q = p.clone();
  const jaw = Math.max(0, -q.y);
  q.x *= 0.82 * (1 - 0.34 * jaw * jaw);
  q.z *= 0.9 * (1 - 0.12 * jaw * jaw);
  q.y *= 1.12;
  const front = Math.max(0, p.z);
  q.z += front * (0.2 * near(p, [0, -0.08, 1], 0.14) + 0.07 * near(p, [0, 0.1, 1], 0.12) + 0.08 * near(p, [0, -0.78, 0.65], 0.25));
  q.z -= front * 0.13 * (near(p, [-0.34, 0.14, 0.93], 0.15) + near(p, [0.34, 0.14, 0.93], 0.15));
  q.z += front * 0.05 * (near(p, [-0.32, 0.32, 0.9], 0.2) + near(p, [0.32, 0.32, 0.9], 0.2) + near(p, [0, -0.38, 0.92], 0.14));
  q.z -= front * 0.045 * near(p, [0, -0.4, 0.92], 0.05) * (1 + 0.2 * Math.cos(p.x * 9));
  return q;
}

/** how one face shape moves a point (full strength) */
function offset(name: string, p: Vector3): V {
  if (p.z < 0.2) return [0, 0, 0];
  const mouth = near(p, [0, -0.4, 0.92], 0.2);
  const lower = p.y < -0.4 ? near(p, [0, -0.62, 0.78], 0.34) : 0;
  const side = /Left$/.test(name) ? 1 : /Right$/.test(name) ? -1 : 0;
  const corner = near(p, [0.24 * side, -0.4, 0.9], 0.13);
  switch (name.replace(/(Left|Right)$/, "")) {
    case "jawOpen":
      return [0, -0.17 * lower, -0.03 * lower];
    case "mouthClose":
      return [0, (p.y < -0.4 ? 0.025 : -0.025) * mouth, 0];
    case "mouthPress":
      return [0, (p.y < -0.4 ? 0.02 : -0.02) * corner, -0.02 * corner];
    case "mouthStretch":
      return [0.07 * side * corner, 0, -0.01 * corner];
    case "mouthSmile":
      return [0.035 * side * corner, 0.06 * corner, 0];
    case "mouthFunnel":
      return [-p.x * 0.25 * mouth, (p.y < -0.4 ? -0.035 : 0.035) * mouth, 0.07 * mouth];
    case "mouthPucker":
      return [-p.x * 0.45 * mouth, 0, 0.09 * mouth];
    case "mouthRollLower":
      return p.y < -0.4 ? [0, 0.04 * mouth, -0.05 * mouth] : [0, 0, 0];
    case "tongueOut":
      return [0, 0, 0.03 * mouth];
    case "browInnerUp":
      return [0, 0.07 * near(p, [0, 0.34, 0.92], 0.22), 0];
    default:
      // eye shapes move the eyes and lids themselves, not the skin
      return [0, 0, 0];
  }
}

export function createTestHead(detail: number): { root: Group; eyes: Mesh[]; lids: Mesh[] } {
  const root = new Group();
  const skin = new MeshStandardMaterial({ color: new Color("#c9b7ae"), roughness: 0.72, metalness: 0 });
  const geometry = new SphereGeometry(1, detail, detail);
  const base = geometry.attributes.position;
  const points = Array.from({ length: base.count }, (_, i) => new Vector3().fromBufferAttribute(base, i));
  const rest = points.map(shape);
  geometry.setAttribute("position", new Float32BufferAttribute(rest.flatMap((v) => [v.x, v.y, v.z]), 3));
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = REQUIRED_MORPHS.map((name) => new Float32BufferAttribute(points.flatMap((p) => offset(name, p)), 3));
  geometry.computeVertexNormals();
  // lips, the line between them and brows are tinted, so that their movement can be seen
  const tone = new Color("#c9b7ae");
  const tint = (p: Vector3) => {
    const c = tone.clone();
    if (p.z > 0.4) {
      const lip = (p.x / 0.23) ** 2 + ((p.y + 0.4) / 0.075) ** 2;
      if (lip < 1) c.lerp(new Color("#9c5f5c"), Math.min(1, (1 - lip) * 2.5));
      if (lip < 1 && Math.abs(p.y + 0.4) < 0.016) c.lerp(new Color("#3a1f20"), 0.85);
      for (const x of [-0.31, 0.31]) {
        const brow = ((p.x - x) / 0.17) ** 2 + ((p.y - 0.33 + 0.35 * (p.x - x) ** 2) / 0.03) ** 2;
        if (brow < 1) c.lerp(new Color("#6d544a"), Math.min(1, (1 - brow) * 2));
      }
    }
    return c;
  };
  geometry.setAttribute("color", new Float32BufferAttribute(points.flatMap((p) => tint(p).toArray()), 3));
  const head = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 }));
  head.morphTargetDictionary = Object.fromEntries(REQUIRED_MORPHS.map((n, i) => [n, i]));
  head.morphTargetInfluences = REQUIRED_MORPHS.map(() => 0);
  root.add(head);

  const part = (radius: number, color: string, roughness = 0.4) => new Mesh(new SphereGeometry(radius, 24, 24), new MeshStandardMaterial({ color, roughness }));
  const eyes: Mesh[] = [];
  const lids: Mesh[] = [];
  for (const x of [-0.28, 0.28]) {
    const eye = part(0.105, "#e9e6e2", 0.25);
    const iris = part(0.047, "#3b2f2a", 0.2);
    iris.position.z = 0.078;
    const pupil = part(0.022, "#111111", 0.1);
    pupil.position.z = 0.113;
    eye.add(iris, pupil);
    eye.position.set(x, 0.155, 0.68);
    eyes.push(eye);
    // the upper lid: a cap that rolls down over the eye to blink
    const lid = new Mesh(new SphereGeometry(0.114, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), skin);
    lid.position.copy(eye.position);
    lids.push(lid);
    root.add(eye, lid);
  }
  const neck = new Mesh(new SphereGeometry(0.42, 32, 16), skin);
  neck.scale.set(1, 1.6, 1);
  neck.position.set(0, -1.2, -0.16);
  const shoulders = new Mesh(new SphereGeometry(1, 48, 24), new MeshStandardMaterial({ color: "#2b3040", roughness: 0.9 }));
  shoulders.scale.set(1.7, 0.62, 0.8);
  shoulders.position.set(0, -2.15, -0.2);
  root.add(neck, shoulders);
  return { root, eyes, lids };
}
