/**
 * About page: three people working round a table (CodeShaper's own drawing,
 * owner, 14 Dec 2026: "right side image animated"). Flat shapes in the
 * service drawings' hues (si-tone colours); table and chairs use ink tokens
 * so it reads on light and dark. Moves gently: the middle one waves, a chat
 * bubble pops, the laptop screen types, heads nod. Still under reduced motion.
 */
const SKIN = ["#f2b39b", "#e0a17f", "#b9785a"];
const HAIR = ["#e2456f", "#f2a541", "#3b2a4d"];

export default function AboutTeamScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 400" role="img" aria-label="Three people talking round a table with a tablet and a laptop" className={`about-scene ${className}`}>
      <title>Three people talking round a table with a tablet and a laptop</title>
      <ellipse cx="230" cy="372" rx="200" ry="10" className="fill-ink/[0.06]" />

      {/* chairs */}
      <g className="fill-ink-faint/70">
        <rect x="52" y="168" width="24" height="112" rx="12" />
        <rect x="70" y="262" width="70" height="12" rx="6" />
        <rect x="100" y="274" width="8" height="78" />
        <path d="M70 360 L138 360 M104 352 L104 362" className="stroke-ink-faint/70" strokeWidth="6" strokeLinecap="round" />
        <rect x="384" y="168" width="24" height="112" rx="12" />
        <rect x="320" y="262" width="70" height="12" rx="6" />
        <rect x="352" y="274" width="8" height="78" />
        <path d="M322 360 L390 360 M356 352 L356 362" className="stroke-ink-faint/70" strokeWidth="6" strokeLinecap="round" />
      </g>

      {/* middle: standing behind the table, waving */}
      <g>
        <rect x="190" y="122" width="82" height="120" rx="32" style={{ fill: "#f0709a" }} />
        <path d="M214 124 q17 16 34 0" className="fill-canvas" />
        <rect x="223" y="104" width="16" height="22" rx="7" style={{ fill: SKIN[1] }} />
        <g className="about-nod" style={{ animationDelay: "-1.2s" }}>
          <circle cx="231" cy="88" r="21" style={{ fill: SKIN[1] }} />
          <circle cx="224" cy="91" r="2.2" style={{ fill: "#2b2233" }} />
          <circle cx="238" cy="91" r="2.2" style={{ fill: "#2b2233" }} />
          <path d="M226 99 q5 4 10 0" fill="none" style={{ stroke: "#2b2233" }} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M210 84 q2 -26 26 -24 q18 2 17 22 q-8 -10 -22 -9 q-10 1 -21 11 Z" style={{ fill: HAIR[1] }} />
        </g>
        <g className="about-wave">
          <path d="M200 140 L176 112 L168 90" fill="none" style={{ stroke: "#f0709a" }} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="166" cy="84" r="9" style={{ fill: SKIN[1] }} />
        </g>
        <path d="M262 142 L282 196" fill="none" style={{ stroke: "#f0709a" }} strokeWidth="18" strokeLinecap="round" />
      </g>

      {/* left: seated, holding a tablet */}
      <g>
        <rect x="80" y="244" width="96" height="26" rx="13" style={{ fill: "#f2a541" }} />
        <rect x="158" y="250" width="22" height="104" rx="11" style={{ fill: SKIN[0] }} />
        <path d="M156 352 h30 l4 10 h-34 Z" className="fill-ink" />
        <rect x="80" y="150" width="62" height="112" rx="28" style={{ fill: "#2fbf8f" }} />
        <rect x="104" y="132" width="14" height="22" rx="6" style={{ fill: SKIN[0] }} />
        <g className="about-nod">
          <path d="M92 104 q-14 4 -10 30 q8 -6 12 -18 Z" style={{ fill: HAIR[0] }} />
          <circle cx="112" cy="116" r="20" style={{ fill: SKIN[0] }} />
          <circle cx="124" cy="117" r="2.2" style={{ fill: "#2b2233" }} />
          <path d="M92 112 q0 -24 22 -24 q18 0 20 16 q-14 -6 -28 0 q-6 3 -14 8 Z" style={{ fill: HAIR[0] }} />
        </g>
        <path d="M130 172 L162 204 L184 196" fill="none" style={{ stroke: SKIN[0] }} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="176" y="168" width="30" height="40" rx="4" transform="rotate(14 191 188)" className="fill-light-raised stroke-ink-faint" strokeWidth="2" />
        <path d="M184 180 h14 M184 188 h10 M184 196 h12" transform="rotate(14 191 188)" className="stroke-ink-faint/70" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* right: seated, on a laptop */}
      <g>
        <rect x="280" y="244" width="100" height="26" rx="13" className="fill-ink-dim" />
        <rect x="280" y="250" width="22" height="104" rx="11" className="fill-ink-dim" />
        <path d="M270 352 h30 l4 10 h-34 Z" className="fill-ink" />
        <rect x="316" y="146" width="66" height="118" rx="30" style={{ fill: "#4ba3f5" }} />
        <rect x="340" y="128" width="16" height="22" rx="7" style={{ fill: SKIN[2] }} />
        <g className="about-nod" style={{ animationDelay: "-2.4s" }}>
          <circle cx="346" cy="110" r="21" style={{ fill: SKIN[2] }} />
          <circle cx="334" cy="110" r="2.2" style={{ fill: "#2b2233" }} />
          <path d="M326 104 q0 -26 24 -25 q20 1 18 24 q-6 -8 -20 -8 q-12 0 -22 9 Z" style={{ fill: HAIR[2] }} />
          <path d="M327 112 q4 26 22 26 q-2 -10 -4 -14 q-8 -2 -18 -12 Z" style={{ fill: HAIR[2] }} />
        </g>
      </g>

      {/* the table */}
      <rect x="118" y="210" width="230" height="9" rx="4" className="fill-ink-faint" />
      <rect x="140" y="219" width="8" height="146" className="fill-ink-faint/80" />
      <rect x="318" y="219" width="8" height="146" className="fill-ink-faint/80" />

      {/* the laptop: its screen types */}
      <g>
        <path d="M250 208 h58 l-6 4 h-52 Z" className="fill-ink-faint" />
        <path d="M254 206 L242 168 L288 162 L304 206 Z" className="fill-light-raised stroke-ink-faint" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M256 180 l20 -3" className="about-type stroke-brand" strokeWidth="3" strokeLinecap="round" />
        <path d="M259 190 l26 -3" className="about-type stroke-ink-faint" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "-0.7s" }} />
        <path d="M262 199 l16 -2" className="about-type stroke-ink-faint" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "-1.4s" }} />
      </g>
      <path d="M326 176 L300 206 L282 206" fill="none" style={{ stroke: SKIN[2] }} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M318 168 L326 176" fill="none" style={{ stroke: "#4ba3f5" }} strokeWidth="18" strokeLinecap="round" />

      {/* a chat bubble over the table */}
      <g className="about-bubble">
        <rect x="262" y="40" width="66" height="34" rx="14" className="fill-light-raised stroke-ink-faint/60" strokeWidth="2" />
        <path d="M276 72 l-6 12 l16 -10 Z" className="fill-light-raised" />
        <circle cx="283" cy="57" r="3.6" className="fill-brand" />
        <circle cx="295" cy="57" r="3.6" className="fill-brand/70" />
        <circle cx="307" cy="57" r="3.6" className="fill-brand/40" />
      </g>
    </svg>
  );
}
