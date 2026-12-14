// Draws the Case Studies hero picture in the same isometric style as
// public/media/services/art/services-*.svg (CodeShaper's own drawing).
// Writes case-studies-{light,dark}.svg (moving) and -still.svg (reduced motion).
// Usage: node scripts/ai/art-case-studies.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../../public/media/services/art/", import.meta.url));
const ALT = "A shipped project report with a rising chart, backed by client feedback";

const PALETTES = {
  light: { accent: "#7c6cff", line: "#8a8a94", card: "#ffffff", side: "#f2f2f4", ink: "#5a5a64", floor: "#b6b6be", shade: "#e6e6ea", tint: "#f2f0ff", faint: "#d4d4da" },
  dark: { accent: "#9d91ff", line: "#8b909a", card: "#101215", side: "#181b21", ink: "#aab0ba", floor: "#5c616b", shade: "#20242b", tint: "#27263a", faint: "#3d424a" },
};

const STYLE =
  ".a-line{animation:flow 1s linear infinite}@keyframes flow{to{stroke-dashoffset:-22}}" +
  ".a-lead{animation:lead 4s ease-in-out infinite}@keyframes lead{50%{transform:translateY(-14px)}}" +
  ".a-w1{animation:bob 3.2s ease-in-out 0s infinite}.a-w2{animation:bob 3.2s ease-in-out 1.6s infinite}@keyframes bob{50%{transform:translateY(-10px)}}" +
  ".a-p0{opacity:0;animation:go0 2.8s ease-in 0s infinite}@keyframes go0{0%{transform:translate(0,0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(-300px,120px);opacity:0}}" +
  ".a-p1{opacity:0;animation:go1 2.8s ease-in 1.4s infinite}@keyframes go1{0%{transform:translate(0,0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(300px,-110px);opacity:0}}" +
  ".a-grow{transform-box:fill-box;transform-origin:bottom;animation:grow 4s ease-in-out infinite}@keyframes grow{0%,100%{transform:scaleY(.82)}50%{transform:scaleY(1)}}" +
  ".a-pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{transform:scale(.8)}}" +
  ".a-cursor{animation:cur 3s ease-in-out infinite}@keyframes cur{50%{transform:translate(-14px,-12px)}}" +
  "@media (prefers-reduced-motion:reduce){*{animation:none!important}.a-only{display:none}}";

function draw(c, moving) {
  const sw = 'stroke-width="2.2"';
  const card = (x, y, w, h, fill = c.card) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${c.line}" ${sw}/>`;
  const iso = (x, y, body) => `<g transform="matrix(1,0.5,0,1,${x},${y})">${body}</g>`;
  const bars = [
    [34, 150, 34],
    [70, 150, 58],
    [106, 150, 84],
  ]
    .map(([x, b, h]) => `<rect class="a-grow" x="${x}" y="${b - h}" width="24" height="${h}" rx="5" fill="${c.tint}" stroke="${c.accent}" stroke-width="3"/>`)
    .join("");

  const parts = [
    // floor
    `<path d="M500,330 L930,545 L500,760 L70,545 Z M285,437 L715,652 M715,437 L285,652" fill="none" stroke="${c.floor}" stroke-width="2" stroke-dasharray="3 9"/>`,
    // links to the two satellites
    `<path class="a-line" d="M500,600 L200,720" stroke="${c.accent}" stroke-width="3" fill="none" stroke-dasharray="14 8"/>`,
    `<path class="a-line" d="M500,600 L800,490" stroke="${c.accent}" stroke-width="3" fill="none" stroke-dasharray="14 8"/>`,
    moving ? `<circle class="a-only a-p0" cx="500" cy="600" r="8" fill="${c.accent}"/><circle class="a-only a-p1" cx="500" cy="600" r="8" fill="${c.accent}"/>` : "",
    // the plinth
    `<path d="M270,600 L500,715 L500,737 L270,622 Z" fill="${c.side}" stroke="${c.line}" ${sw}/>`,
    `<path d="M500,715 L730,600 L730,622 L500,737 Z" fill="${c.shade}" stroke="${c.line}" ${sw}/>`,
    `<path d="M500,485 L730,600 L500,715 L270,600 Z" fill="${c.card}" stroke="${c.line}" ${sw}/>`,
    // the report: two filed cards behind, the lead card in front
    `<g class="a-lead">`,
    iso(406, 256, card(0, 0, 250, 190, c.side)),
    iso(388, 280, card(0, 0, 250, 190, c.side)),
    iso(370, 304,
      card(0, 0, 250, 190) +
        `<circle cx="20" cy="18" r="5" fill="${c.faint}"/><circle cx="36" cy="18" r="5" fill="${c.faint}"/><circle cx="52" cy="18" r="5" fill="${c.faint}"/>` +
        `<path d="M0,34 h250" stroke="${c.faint}" stroke-width="2"/>` +
        `<path d="M24,54 h84" stroke="${c.line}" stroke-width="7" fill="none"/><path d="M24,72 h56" stroke="${c.floor}" stroke-width="7" fill="none"/>` +
        bars +
        `<rect x="142" y="56" width="24" height="94" rx="5" fill="${c.accent}" stroke="${c.accent}" stroke-width="3"/>` +
        `<path class="a-line" d="M40,108 L82,86 L118,62 L156,40" fill="none" stroke="${c.ink}" stroke-width="3" stroke-dasharray="10 6"/>` +
        `<path d="M146,36 L160,38 L156,52" fill="none" stroke="${c.ink}" stroke-width="3"/>` +
        `<circle class="a-pulse" cx="212" cy="140" r="22" fill="${c.accent}"/><path d="M201,140 l8,8 l14,-16" fill="none" stroke="${c.card}" stroke-width="4"/>`,
    ),
    `</g>`,
    // satellite 1: client words (quote marks, five dots)
    `<g class="a-w1">`,
    iso(110, 640,
      card(0, 0, 160, 116) +
        `<path d="M26,30 q-6,14 4,22 M46,30 q-6,14 4,22" fill="none" stroke="${c.accent}" stroke-width="5"/>` +
        `<path d="M70,38 h66" stroke="${c.line}" stroke-width="7"/><path d="M26,66 h110" stroke="${c.floor}" stroke-width="6"/><path d="M26,82 h80" stroke="${c.floor}" stroke-width="6"/>` +
        [0, 1, 2, 3, 4].map((i) => `<circle cx="${30 + i * 16}" cy="100" r="5" fill="${c.accent}"/>`).join(""),
    ),
    `</g>`,
    // satellite 2: a shipped release (box with a tick)
    `<g class="a-w2">`,
    iso(730, 380,
      card(0, 0, 160, 116) +
        `<rect x="26" y="26" width="64" height="64" rx="12" fill="${c.tint}" stroke="${c.accent}" stroke-width="3"/>` +
        `<path d="M42,58 l12,12 l22,-24" fill="none" stroke="${c.accent}" stroke-width="5"/>` +
        `<path d="M104,40 h34" stroke="${c.line}" stroke-width="7"/><path d="M104,60 h24" stroke="${c.floor}" stroke-width="7"/>` +
        `<rect x="100" y="78" width="40" height="18" rx="9" fill="${c.accent}"/>`,
    ),
    `</g>`,
    // the visitor's pointer, reading
    `<g class="a-cursor"><path d="M606,548 l0,46 l12,-11 l9,20 l9,-4 l-9,-20 l16,0 Z" fill="${c.card}" stroke="${c.ink}" stroke-width="2.5"/></g>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-label="${ALT}"><title>${ALT}</title><style>${moving ? STYLE : ""}</style><g stroke-linejoin="round" stroke-linecap="round">${parts.join("")}</g></svg>`;
}

for (const [name, c] of Object.entries(PALETTES)) {
  writeFileSync(`${OUT}case-studies-${name}.svg`, draw(c, true));
  writeFileSync(`${OUT}case-studies-${name}-still.svg`, draw(c, false));
}
console.log("wrote case-studies-{light,dark}{,-still}.svg");
