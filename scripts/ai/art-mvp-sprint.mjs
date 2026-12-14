// Draws the MVP Sprint hero picture in the same isometric style as
// public/media/services/art/case-studies-*.svg (CodeShaper's own drawing).
// Writes mvp-sprint-{light,dark}.svg (moving) and -still.svg (reduced motion).
// Usage: node scripts/ai/art-mvp-sprint.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../../public/media/services/art/", import.meta.url));
const ALT = "A sprint board moving work week by week to done, with weekly demos and a launch flag";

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
  ".a-prog{transform-box:fill-box;transform-origin:left;animation:prog 5s ease-in-out infinite}@keyframes prog{0%{transform:scaleX(.3)}70%,100%{transform:scaleX(1)}}" +
  ".a-move{animation:move 5s ease-in-out infinite}@keyframes move{0%,25%{transform:translate(0,0)}55%,100%{transform:translate(74px,0)}}" +
  ".a-flag{transform-box:fill-box;transform-origin:left;animation:flag 1.6s ease-in-out infinite}@keyframes flag{50%{transform:scaleX(.86)}}" +
  "@media (prefers-reduced-motion:reduce){*{animation:none!important}.a-only{display:none}}";

function draw(c, moving) {
  const sw = 'stroke-width="2.2"';
  const card = (x, y, w, h, fill = c.card) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${c.line}" ${sw}/>`;
  const iso = (x, y, body) => `<g transform="matrix(1,0.5,0,1,${x},${y})">${body}</g>`;
  const task = (x, y, done = false) =>
    `<rect x="${x}" y="${y}" width="54" height="20" rx="5" fill="${done ? c.tint : c.card}" stroke="${done ? c.accent : c.line}" stroke-width="2"/>` +
    (done ? `<path d="M${x + 8},${y + 10} l5,5 l9,-10" fill="none" stroke="${c.accent}" stroke-width="2.5"/>` : `<path d="M${x + 8},${y + 10} h28" stroke="${c.floor}" stroke-width="4"/>`);
  // the sprint board: week progress on top, to do / doing / done below
  const board =
    card(0, 0, 250, 190) +
    `<circle cx="20" cy="18" r="5" fill="${c.faint}"/><circle cx="36" cy="18" r="5" fill="${c.faint}"/><circle cx="52" cy="18" r="5" fill="${c.faint}"/>` +
    `<path d="M0,34 h250" stroke="${c.faint}" stroke-width="2"/>` +
    `<rect x="24" y="48" width="202" height="10" rx="5" fill="${c.faint}"/>` +
    `<rect class="a-prog" x="24" y="48" width="152" height="10" rx="5" fill="${c.accent}"/>` +
    [24, 91, 158, 226].map((x, i) => `<circle cx="${x}" cy="70" r="4" fill="${i < 3 ? c.accent : c.faint}"/>`).join("") +
    [24, 98, 172].map((x) => `<path d="M${x},88 h34" stroke="${c.line}" stroke-width="5"/>`).join("") +
    task(24, 100) + task(24, 126) + task(24, 152) +
    task(98, 126) +
    task(172, 100, true) + task(172, 126, true) +
    `<g class="a-move">${task(98, 100)}</g>`;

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
    // the board: last week's board behind, this week's in front
    `<g class="a-lead">`,
    iso(406, 256, card(0, 0, 250, 190, c.side)),
    iso(388, 280, card(0, 0, 250, 190, c.side)),
    iso(370, 304, board),
    `</g>`,
    // satellite 1: the weekly demo (a screen with play, a week of days)
    `<g class="a-w1">`,
    iso(110, 640,
      card(0, 0, 160, 116) +
        `<rect x="22" y="20" width="70" height="50" rx="8" fill="${c.tint}" stroke="${c.accent}" stroke-width="3"/>` +
        `<path d="M50,34 l16,11 l-16,11 Z" fill="${c.accent}"/>` +
        `<path d="M104,32 h34" stroke="${c.line}" stroke-width="7"/><path d="M104,52 h24" stroke="${c.floor}" stroke-width="7"/>` +
        [0, 1, 2, 3, 4].map((i) => `<rect x="${22 + i * 24}" y="86" width="16" height="12" rx="3" fill="${i === 4 ? c.accent : c.faint}"/>`).join(""),
    ),
    `</g>`,
    // satellite 2: launch (a flag up, a live pill)
    `<g class="a-w2">`,
    iso(730, 380,
      card(0, 0, 160, 116) +
        `<path d="M36,96 V22" stroke="${c.ink}" stroke-width="4"/>` +
        `<path class="a-flag" d="M36,24 h48 l-12,13 l12,13 h-48 Z" fill="${c.accent}" stroke="${c.accent}" stroke-width="3"/>` +
        `<path d="M24,96 h26" stroke="${c.ink}" stroke-width="4"/>` +
        `<path d="M100,66 h38" stroke="${c.line}" stroke-width="7"/>` +
        `<rect x="100" y="80" width="40" height="18" rx="9" fill="${c.accent}"/>`,
    ),
    `</g>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-label="${ALT}"><title>${ALT}</title><style>${moving ? STYLE : ""}</style><g stroke-linejoin="round" stroke-linecap="round">${parts.join("")}</g></svg>`;
}

for (const [name, c] of Object.entries(PALETTES)) {
  writeFileSync(`${OUT}mvp-sprint-${name}.svg`, draw(c, true));
  writeFileSync(`${OUT}mvp-sprint-${name}-still.svg`, draw(c, false));
}
console.log("wrote mvp-sprint-{light,dark}{,-still}.svg");
