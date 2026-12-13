/**
 * /partner-program hero art: an original hairline isometric drawing of how a partnership runs
 * (owner, 13 Dec 2026: liniqo.com-style line illustration, animated, instead of the card diagram).
 * 01 you introduce → 02 mutual NDA → 03 we build → 04 your client launches.
 * Pure SVG, no script: motion is CSS + one SVG path animation, and stops under reduced motion
 * (globals.css .pi-*).
 */

type Pt = [number, number];
const C = Math.cos(Math.PI / 6);
/** isometric projection: x runs down-right, y down-left, z up */
const P = (x: number, y: number, z: number): Pt => [+((x - y) * C).toFixed(2), +((x + y) * 0.5 - z).toFixed(2)];
const pts = (...p: Pt[]) => p.map((q) => q.join(",")).join(" ");
const d = (...p: Pt[]) => "M" + p.map((q) => q.join(" ")).join(" L");

const INK = "#0b0f19";
const line = { stroke: INK, strokeWidth: 0.9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };

/** A box with its three visible faces: top, x-side (right), y-side (left). */
function Box({ x, y, z, w, dp, h, top = "#fff" }: { x: number; y: number; z: number; w: number; dp: number; h: number; top?: string }) {
  const t = z + h;
  return (
    <g {...line}>
      <polygon points={pts(P(x + w, y, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x + w, y, t))} fill="#f4f4f7" />
      <polygon points={pts(P(x, y + dp, z), P(x + w, y + dp, z), P(x + w, y + dp, t), P(x, y + dp, t))} fill="#ececf1" />
      <polygon points={pts(P(x, y, t), P(x + w, y, t), P(x + w, y + dp, t), P(x, y + dp, t))} fill={top} />
    </g>
  );
}

function Dots({ x, y, z, w, dp, n = 3 }: { x: number; y: number; z: number; w: number; dp: number; n?: number }) {
  const out: Pt[] = [];
  for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) out.push(P(x + (w * i) / (n + 1), y + (dp * j) / (n + 1), z));
  return (
    <g fill={INK}>
      {out.map(([cx, cy], k) => (
        <circle key={k} cx={cx} cy={cy} r={k === 4 ? 1.8 : 1.1} />
      ))}
    </g>
  );
}

function Label({ at, n, text, anchor = "middle" }: { at: Pt; n: string; text: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text className="pi-label" x={at[0]} y={at[1]} textAnchor={anchor} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="7.5" letterSpacing="0.6" fill="#626873">
      <tspan fill={INK} fontWeight="600">
        {n}
      </tspan>{" "}
      {text}
    </text>
  );
}

// layout (ground units)
const PLATE = { x: 0, y: 0, w: 320, dp: 120, h: 8 };
const G = PLATE.h; // plate top
const A = { x: 24, y: 34, w: 56, dp: 56, h: 26 }; // partner
const B = { x: 126, y: 26, w: 72, dp: 72, h: 12 }; // CodeShaper base
const LAYERS = [30, 46, 62]; // build layers (z)
const Cb = { x: 236, y: 30, w: 58, dp: 58, h: 58 }; // client
const ROUTE: Pt[] = [P(52, A.y + A.dp, G), P(52, 106, G), P(265, 106, G), P(265, Cb.y + Cb.dp, G)];
const LOCK = P(104, 106, G);
/** where the NDA callout lands, below the plate */
const NDA_TAG = P(70, 150, 0);

export default function PartnerIllustration({ className = "" }: { className?: string }) {
  const aTop = G + A.h;
  const cTop = G + Cb.h;
  const flagBase = P(Cb.x + Cb.w / 2, Cb.y + Cb.dp / 2, cTop);
  return (
    <svg
      viewBox="-150 -70 450 340"
      className={className}
      role="img"
      aria-label="How a partnership works: you introduce a client, we sign a mutual NDA, CodeShaper builds the product, and your client launches."
    >
      {/* ground guides */}
      <g stroke={INK} strokeWidth={0.6} strokeDasharray="1.5 3" opacity={0.45} vectorEffect="non-scaling-stroke">
        <path d={d(P(-34, 0, 0), P(354, 0, 0))} />
        <path d={d(P(-34, 120, 0), P(354, 120, 0))} />
        <path d={d(P(0, -30, 0), P(0, 150, 0))} />
        <path d={d(P(320, -30, 0), P(320, 150, 0))} />
        <path d={d(P(-20, 134, 0), P(334, 134, 0))} />
      </g>

      <Box x={PLATE.x} y={PLATE.y} z={0} w={PLATE.w} dp={PLATE.dp} h={PLATE.h} />
      <polygon points={pts(P(8, 8, G), P(312, 8, G), P(312, 112, G), P(8, 112, G))} fill="none" stroke={INK} strokeWidth={0.5} strokeDasharray="2 3" opacity={0.35} />

      {/* 01 partner: a block with an introduction card standing on it */}
      <Box {...A} z={G} />
      <Box x={A.x + 10} y={A.y + 22} z={aTop} w={40} dp={3} h={34} />
      <g {...line} fill="none">
        <path d={d(P(A.x + 16, A.y + 25, aTop + 24), P(A.x + 42, A.y + 25, aTop + 24))} />
        <path d={d(P(A.x + 16, A.y + 25, aTop + 17), P(A.x + 36, A.y + 25, aTop + 17))} />
        <path d={d(P(A.x + 16, A.y + 25, aTop + 10), P(A.x + 30, A.y + 25, aTop + 10))} />
      </g>
      <Dots x={A.x} y={A.y} z={aTop} w={A.w} dp={20} n={2} />

      {/* 03 CodeShaper: a base with build layers that lift */}
      <Box {...B} z={G} />
      <g stroke={INK} strokeWidth={0.6} strokeDasharray="1.5 2.5" opacity={0.5}>
        {[
          [B.x + 6, B.y + 6],
          [B.x + 66, B.y + 6],
          [B.x + 66, B.y + 66],
          [B.x + 6, B.y + 66],
        ].map(([x, y], i) => (
          <path key={i} d={d(P(x, y, G + B.h), P(x, y, LAYERS[2] + 5))} />
        ))}
      </g>
      {LAYERS.map((z, i) => (
        <g key={z} className="pi-layer" style={{ animationDelay: `${i * 0.35}s` }}>
          <Box x={B.x + 6} y={B.y + 6} z={z} w={60} dp={60} h={5} />
          {i === LAYERS.length - 1 && <Dots x={B.x + 6} y={B.y + 6} z={z + 5} w={60} dp={60} />}
        </g>
      ))}

      {/* 04 client: a tall block with a launch flag */}
      <Box {...Cb} z={G} />
      <g {...line} fill="none">
        <polygon points={pts(P(Cb.x + Cb.w, Cb.y + 12, G + 14), P(Cb.x + Cb.w, Cb.y + 46, G + 14), P(Cb.x + Cb.w, Cb.y + 46, G + 44), P(Cb.x + Cb.w, Cb.y + 12, G + 44))} />
        <path d={d(P(Cb.x + Cb.w, Cb.y + 18, G + 36), P(Cb.x + Cb.w, Cb.y + 36, G + 36))} />
        <path d={d(P(Cb.x + Cb.w, Cb.y + 18, G + 29), P(Cb.x + Cb.w, Cb.y + 40, G + 29))} />
        <path d={d(P(Cb.x + Cb.w, Cb.y + 18, G + 22), P(Cb.x + Cb.w, Cb.y + 30, G + 22))} />
        <path d={`M${flagBase[0]} ${flagBase[1]} L${flagBase[0]} ${flagBase[1] - 36}`} />
      </g>
      <polygon className="pi-flag" points={`${flagBase[0]},${flagBase[1] - 36} ${flagBase[0] + 18},${flagBase[1] - 30} ${flagBase[0]},${flagBase[1] - 24}`} fill="#fff" {...line} />
      <circle cx={flagBase[0]} cy={flagBase[1]} r={1.6} fill={INK} />

      {/* the route: introduction travels to us, then to the launch */}
      <path className="pi-dash" d={d(...ROUTE)} fill="none" stroke={INK} strokeWidth={0.9} strokeDasharray="3 3.5" vectorEffect="non-scaling-stroke" />
      {ROUTE.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={1.5} fill={INK} />
      ))}
      <g className="pi-packet">
        <circle r={3.4} fill="#615fff" />
        <circle r={7} fill="none" stroke="#615fff" strokeWidth={0.6} opacity={0.5} />
        <animateMotion dur="7s" repeatCount="indefinite" path={d(...ROUTE)} keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear" />
      </g>

      {/* 02 mutual NDA: a lock standing on the route */}
      <g className="pi-lock">
        <path d={`M${LOCK[0]} ${LOCK[1]} L${LOCK[0]} ${LOCK[1] - 16}`} stroke={INK} strokeWidth={0.6} strokeDasharray="1.5 2" />
        <path d={`M${LOCK[0] - 5} ${LOCK[1] - 30} v-5 a5 5 0 0 1 10 0 v5`} fill="none" {...line} strokeWidth={1.2} />
        <rect x={LOCK[0] - 8} y={LOCK[1] - 30} width={16} height={13} rx={2} fill="#fff" {...line} />
        <circle cx={LOCK[0]} cy={LOCK[1] - 24.5} r={1.6} fill={INK} />
      </g>

      <Label at={[P(A.x + A.w / 2, A.y, aTop + 50)[0] - 14, P(A.x + A.w / 2, A.y, aTop + 50)[1] - 6]} n="01" text="YOU INTRODUCE" />
      <path className="pi-label" d={d(LOCK, NDA_TAG)} stroke={INK} strokeWidth={0.6} strokeDasharray="1.5 2" fill="none" />
      <circle className="pi-label" cx={NDA_TAG[0]} cy={NDA_TAG[1]} r={1.3} fill={INK} />
      <Label at={[NDA_TAG[0] - 5, NDA_TAG[1] + 3]} n="02" text="MUTUAL NDA" anchor="end" />
      <Label at={[P(B.x + 36, B.y + 36, LAYERS[2] + 5)[0], P(B.x + 36, B.y + 36, LAYERS[2] + 5)[1] - 40]} n="03" text="WE BUILD" />
      <Label at={[flagBase[0] + 4, flagBase[1] - 46]} n="04" text="CLIENT LAUNCHES" anchor="start" />
    </svg>
  );
}
