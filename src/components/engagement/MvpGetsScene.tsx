import { P, pts, d, Box } from "@/components/services/illustrationParts";

/**
 * "What will you get from our MVP Sprint?", the drawing under the words
 * (owner, 14 Dec 2026: an artistic, relevant drawing in place of the photo,
 * no text in it). The four things you get, in the service drawings'
 * isometric hairline style (globals.css .svc-ill):
 *  · a rocket lifting off its pad (launch sooner);
 *  · stacks of coins, the budget kept (spend only on what matters);
 *  · a week board with its days ticked (no expensive rework, weekly demos);
 *  · the product on its stand, handed along a path into an open box (a quick, clean handover).
 * A clock floats at the top left (time saved) so the picture sits centred.
 * Motion is CSS only (si-float, si-pulse) and stops under reduced motion.
 */

const G = 3; // plate top

/** a coin (a short upright cylinder) */
function Coin({ x, y, z, r = 5, h = 2, accent = false }: { x: number; y: number; z: number; r?: number; h?: number; accent?: boolean }) {
  const lo = P(x, y, z);
  const hi = P(x, y, z + h);
  const rx = +(r * 1.2247).toFixed(2);
  const ry = +(r * 0.7071).toFixed(2);
  return (
    <g>
      <path className="si-l" d={`M${lo[0] - rx} ${hi[1]} L${lo[0] - rx} ${lo[1]} A${rx} ${ry} 0 0 0 ${lo[0] + rx} ${lo[1]} L${lo[0] + rx} ${hi[1]} Z`} />
      <ellipse cx={hi[0]} cy={hi[1]} rx={rx} ry={ry} className={accent ? "si-accent" : "si-top"} />
    </g>
  );
}

function Stack({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => (
        <Coin key={k} x={x} y={y} z={G + k * 2.2} accent={k === n - 1} />
      ))}
    </g>
  );
}

export default function MvpGetsScene() {
  // the product: a screen on a stand, facing the lower left
  const sx = 40, sy = 46, sz = G + 8;
  const face = (u: number, v: number) => P(sx + u, sy + 2, sz + v);
  const rect = (u0: number, v0: number, u1: number, v1: number) => pts(face(u0, v0), face(u1, v0), face(u1, v1), face(u0, v1));

  // the week board, at the back left
  const bx = 0, by = 48;
  const bface = (u: number, v: number) => P(bx + u, by + 2, G + v);
  const brect = (u0: number, v0: number, u1: number, v1: number) => pts(bface(u0, v0), bface(u1, v0), bface(u1, v1), bface(u0, v1));
  const days = [0, 1, 2, 3, 4, 5];

  // the rocket, above its pad at the back right
  const pad = P(74, 0, G);
  const [rx, ry] = P(74, 0, 42);

  // the open box for the handover, at the front right
  const hx = 82, hy = 30, hw = 15, hh = 10;

  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-[10%] -z-10 rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(closest-side, var(--color-brand-soft), transparent)" }} />
      <svg
        viewBox="-92 -26 184 132"
        role="img"
        aria-label="What an MVP Sprint gives you: a rocket lifting off, stacks of coins kept, a week board with every day ticked, and the finished product handed along a path into an open box"
        className="svc-ill si-tone-violet h-auto w-full overflow-visible"
        style={{ strokeWidth: 0.55 }}
      >
        {/* the ground */}
        <Box x={0} y={0} z={0} w={100} dp={100} h={G} />

        {/* the rocket's pad and its trail */}
        <ellipse cx={pad[0]} cy={pad[1]} rx={9.8} ry={5.6} className="si-r" />
        <ellipse cx={pad[0]} cy={pad[1]} rx={6.1} ry={3.5} className="si-line" strokeDasharray="1.5 1.5" />
        <path d={`M${pad[0]} ${pad[1] - 2} L${rx} ${ry + 12}`} className="si-line-brand" strokeDasharray="2 2.5" />

        {/* the week board: six days, ticked as they go */}
        <Box x={bx} y={by} z={G} w={30} dp={2} h={22} />
        {days.map((k) => {
          const c = k % 3;
          const r = Math.floor(k / 3);
          const u0 = 3 + c * 9;
          const v0 = 12 - r * 9;
          const done = k < 5;
          const mid = bface(u0 + 3.5, v0 + 3.5);
          return (
            <g key={k}>
              <polygon points={brect(u0, v0, u0 + 7, v0 + 7)} className={done ? "si-accent" : "si-top"} />
              {done && <path d={`M${mid[0] - 2.2} ${mid[1]} l1.6 1.8 l3 -3.4`} className="si-line" style={{ strokeWidth: 0.9 }} />}
            </g>
          );
        })}

        {/* the coins: the budget kept for what matters */}
        <Stack x={16} y={76} n={3} />
        <Stack x={26} y={86} n={6} />
        <Stack x={12} y={90} n={2} />

        {/* the product on its stand */}
        <Box x={36} y={38} z={G} w={30} dp={26} h={8} />
        <Box x={sx} y={sy} z={sz} w={26} dp={2} h={19} />
        <polygon points={rect(1.5, 15.5, 24.5, 17.5)} className="si-r" />
        <polygon points={rect(2.5, 3, 11, 13)} className="si-accent" />
        <path d={d(face(13.5, 12), face(23.5, 12))} className="si-line" />
        <path d={d(face(13.5, 9), face(21, 9))} className="si-line" />
        <path d={d(face(13.5, 6), face(18.5, 6))} className="si-line" />
        <polygon points={rect(13.5, 2.5, 19, 4.2)} className="si-accent" />

        {/* the handover: the product travels along a path into the open box */}
        <path d={d(P(66, 40, G + 0.2), P(hx, 40, G + 0.2))} className="si-line-brand" strokeDasharray="2 2.5" />
        <Box x={hx} y={hy} z={G} w={hw} dp={hw} h={hh} />
        {/* the box's flaps, folded open */}
        <polygon points={pts(P(hx, hy, G + hh), P(hx + hw, hy, G + hh), P(hx + hw, hy - 6, G + hh + 5), P(hx, hy - 6, G + hh + 5))} className="si-top" />
        <polygon points={pts(P(hx, hy, G + hh), P(hx, hy + hw, G + hh), P(hx - 6, hy + hw, G + hh + 5), P(hx - 6, hy, G + hh + 5))} className="si-r" />
        {/* what goes in: code, a page, a design swatch */}
        <g className="si-float" style={{ animationDelay: "-0.8s" }}>
          <Box x={hx + 4} y={hy + 5} z={G + hh + 3} w={9} dp={9} h={2.5} accent />
          {(() => {
            const c = P(hx + 8.5, hy + 9.5, G + hh + 5.5);
            return <path d={`M${c[0] - 2.6} ${c[1] - 0.4} l-1.6 1.4 l1.6 1.4 M${c[0] + 2.6} ${c[1] - 0.4} l1.6 1.4 l-1.6 1.4`} className="si-line" style={{ strokeWidth: 0.8 }} />;
          })()}
        </g>

        {/* the rocket, lifting off */}
        <g className="si-float">
          <path d={`M${rx - 3} ${ry + 9} Q${rx} ${ry + 19} ${rx + 3} ${ry + 9} Z`} className="si-fill-brand si-pulse" />
          <path d={`M${rx - 4.2} ${ry + 3} L${rx - 8} ${ry + 9} L${rx - 4} ${ry + 8} Z`} className="si-r" />
          <path d={`M${rx + 4.2} ${ry + 3} L${rx + 8} ${ry + 9} L${rx + 4} ${ry + 8} Z`} className="si-r" />
          <path
            d={`M${rx} ${ry - 15} C${rx + 6} ${ry - 9} ${rx + 6} ${ry + 3} ${rx + 4} ${ry + 9} L${rx - 4} ${ry + 9} C${rx - 6} ${ry + 3} ${rx - 6} ${ry - 9} ${rx} ${ry - 15} Z`}
            className="si-top"
          />
          <circle cx={rx} cy={ry - 4} r={2.3} className="si-accent" />
        </g>

        {/* a clock floating at the top left: time saved (balances the rocket on the right) */}
        <g className="si-float" style={{ animationDelay: "-1.8s" }}>
          <circle cx={-62} cy={-4} r={11} className="si-top" />
          <circle cx={-62} cy={-4} r={8} className="si-line" strokeDasharray="1 2.2" />
          <path d="M-62 -4 L-62 -9.5 M-62 -4 L-57.5 -1.5" className="si-line-brand" style={{ strokeWidth: 1.2 }} />
          <circle cx={-62} cy={-4} r={1.3} className="si-fill-brand" />
          <path d="M-73.5 -11 l-2.6 -1.6 M-50.5 -11 l2.6 -1.6" className="si-line" />
        </g>

        {/* a spark over the coins: money kept */}
        <circle cx={P(26, 86, G + 20)[0]} cy={P(26, 86, G + 20)[1]} r={1.6} className="si-fill-brand si-pulse" />
      </svg>
    </div>
  );
}
