// Draws the hero pictures of four engagement models (end-to-end delivery,
// dedicated team, staff augmentation, offshore development center) in the
// same isometric style as mvp-sprint-*.svg (CodeShaper's own drawings):
// a plinth with a main card, two floating satellite cards linked to it.
// Writes <file>-{light,dark}.svg (moving) and -still.svg (reduced motion).
// Usage: node scripts/ai/art-engagement.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../../public/media/services/art/", import.meta.url));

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
  ".a-pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{transform:scale(.8)}}" +
  ".a-prog{transform-box:fill-box;transform-origin:left;animation:prog 5s ease-in-out infinite}@keyframes prog{0%{transform:scaleX(.3)}70%,100%{transform:scaleX(1)}}" +
  ".a-join{animation:join 5s ease-in-out infinite}@keyframes join{0%,20%{transform:translate(-40px,-26px);opacity:.35}55%,100%{transform:translate(0,0);opacity:1}}" +
  ".a-flag{transform-box:fill-box;transform-origin:left;animation:flag 1.6s ease-in-out infinite}@keyframes flag{50%{transform:scaleX(.86)}}" +
  ".a-spin{transform-box:fill-box;transform-origin:center;animation:spin 8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}" +
  "@media (prefers-reduced-motion:reduce){*{animation:none!important}.a-only{display:none}}";

const sw = 'stroke-width="2.2"';
const card = (c, x, y, w, h, fill = c.card) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${c.line}" ${sw}/>`;
const iso = (x, y, body) => `<g transform="matrix(1,0.5,0,1,${x},${y})">${body}</g>`;
const dots = (c) =>
  `<circle cx="20" cy="18" r="5" fill="${c.faint}"/><circle cx="36" cy="18" r="5" fill="${c.faint}"/><circle cx="52" cy="18" r="5" fill="${c.faint}"/>` +
  `<path d="M0,34 h250" stroke="${c.faint}" stroke-width="2"/>`;
/** A person: head and shoulders, in a rounded tile. */
const person = (c, x, y, on = false) =>
  `<rect x="${x}" y="${y}" width="58" height="58" rx="10" fill="${on ? c.tint : c.card}" stroke="${on ? c.accent : c.line}" stroke-width="2"/>` +
  `<circle cx="${x + 29}" cy="${y + 22}" r="9" fill="${on ? c.accent : c.faint}"/>` +
  `<path d="M${x + 13},${y + 50} q16,-20 32,0" fill="${on ? c.accent : c.faint}"/>`;
const bar = (c, x, y, w, col = c.line, h = 6) => `<path d="M${x},${y} h${w}" stroke="${col}" stroke-width="${h}"/>`;

/** Each model: its main card (250×190) and two satellites (160×116). */
const MODELS = {
  "end-to-end-delivery": {
    alt: "One delivery pipeline from design to build, testing and launch, with design and launch cards linked to it",
    main: (c) =>
      dots(c) +
      // four stages joined by a line that fills up: design, build, test, launch
      `<path d="M47,78 h156" stroke="${c.faint}" stroke-width="4"/><path class="a-prog" d="M47,78 h156" stroke="${c.accent}" stroke-width="4"/>` +
      [25, 77, 129, 181].map((x, i) => `<rect x="${x}" y="56" width="44" height="44" rx="10" fill="${i < 3 ? c.tint : c.card}" stroke="${i < 3 ? c.accent : c.line}" stroke-width="2"/>`).join("") +
      `<path d="M37,88 l14,-20 l6,6 l-14,20 Z" fill="none" stroke="${c.accent}" stroke-width="2.5"/>` +
      `<path d="M94,70 l-6,8 l6,8 M104,70 l6,8 l-6,8" fill="none" stroke="${c.accent}" stroke-width="2.5"/>` +
      `<path d="M140,79 l6,6 l12,-13" fill="none" stroke="${c.accent}" stroke-width="2.5"/>` +
      `<path d="M196,90 V66 l14,6 l-14,6" fill="none" stroke="${c.line}" stroke-width="2.5"/>` +
      bar(c, 25, 124, 120) + bar(c, 25, 144, 170, c.floor) + bar(c, 25, 164, 90, c.floor),
    s1: (c) =>
      card(c, 0, 0, 160, 116) +
      [0, 1, 2].map((i) => `<rect x="${22 + i * 40}" y="22" width="30" height="30" rx="8" fill="${i === 0 ? c.accent : i === 1 ? c.tint : c.faint}" stroke="${c.line}" stroke-width="2"/>`).join("") +
      bar(c, 22, 72, 100, c.line, 7) + bar(c, 22, 90, 70, c.floor, 7),
    s2: (c) =>
      card(c, 0, 0, 160, 116) +
      `<path d="M36,96 V22" stroke="${c.ink}" stroke-width="4"/>` +
      `<path class="a-flag" d="M36,24 h48 l-12,13 l12,13 h-48 Z" fill="${c.accent}" stroke="${c.accent}" stroke-width="3"/>` +
      `<path d="M24,96 h26" stroke="${c.ink}" stroke-width="4"/>` +
      bar(c, 100, 66, 38, c.line, 7) + `<rect x="100" y="80" width="40" height="18" rx="9" fill="${c.accent}"/>`,
  },
  "dedicated-team": {
    alt: "A dedicated team of six working one roadmap, with a sprint progress bar, a roadmap card and a stand-up chat",
    main: (c) =>
      dots(c) +
      [0, 1, 2].map((i) => person(c, 24 + i * 72, 48, i === 0)).join("") +
      [0, 1, 2].map((i) => person(c, 24 + i * 72, 112, i === 2)).join(""),
    s1: (c) =>
      card(c, 0, 0, 160, 116) +
      // a roadmap: staggered bars on a timeline
      `<path d="M22,98 h116" stroke="${c.faint}" stroke-width="2"/>` +
      `<rect x="22" y="22" width="60" height="14" rx="7" fill="${c.accent}"/>` +
      `<rect x="56" y="46" width="64" height="14" rx="7" fill="${c.tint}" stroke="${c.accent}" stroke-width="2"/>` +
      `<rect x="90" y="70" width="48" height="14" rx="7" fill="${c.faint}"/>`,
    s2: (c) =>
      card(c, 0, 0, 160, 116) +
      `<rect x="20" y="20" width="84" height="30" rx="12" fill="${c.faint}"/>` +
      `<rect x="56" y="62" width="84" height="30" rx="12" fill="${c.accent}"/>` +
      bar(c, 32, 35, 50, c.line, 5) + bar(c, 68, 77, 56, c.card, 5),
  },
  "staff-augmentation": {
    alt: "An existing team grid with a new engineer moving into the open seat, a skills profile card and a calendar",
    main: (c) =>
      dots(c) +
      [0, 1, 2].map((i) => person(c, 24 + i * 72, 48)).join("") +
      [0, 1].map((i) => person(c, 24 + i * 72, 112)).join("") +
      // the open seat and the specialist joining it
      `<rect x="168" y="112" width="58" height="58" rx="10" fill="none" stroke="${c.accent}" stroke-width="2" stroke-dasharray="6 6"/>` +
      `<g class="a-join">${person(c, 168, 112, true)}</g>`,
    s1: (c) =>
      card(c, 0, 0, 160, 116) +
      `<circle cx="40" cy="40" r="18" fill="${c.tint}" stroke="${c.accent}" stroke-width="2"/><circle cx="40" cy="36" r="6" fill="${c.accent}"/><path d="M29,50 q11,-12 22,0" fill="${c.accent}"/>` +
      bar(c, 70, 32, 64, c.line, 7) + bar(c, 70, 48, 44, c.floor, 7) +
      [0, 1, 2].map((i) => `<rect x="${22 + i * 42}" y="76" width="34" height="18" rx="9" fill="${i === 0 ? c.accent : c.faint}"/>`).join(""),
    s2: (c) =>
      card(c, 0, 0, 160, 116) +
      `<path d="M0,34 h160" stroke="${c.faint}" stroke-width="2"/>` + bar(c, 22, 18, 40, c.line, 7) +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<rect x="${22 + (i % 5) * 24}" y="${48 + Math.floor(i / 5) * 26}" width="16" height="16" rx="4" fill="${i < 2 ? c.accent : c.faint}"/>`).join(""),
  },
  "offshore-development-center": {
    alt: "Two clocks with their working hours overlapping, an offshore team card and a quality gate shield",
    main: (c) =>
      dots(c) +
      [70, 180].map(
        (x, i) =>
          `<circle cx="${x}" cy="88" r="34" fill="${c.card}" stroke="${c.line}" stroke-width="2.5"/>` +
          `<circle cx="${x}" cy="88" r="26" fill="none" stroke="${c.faint}" stroke-width="2" stroke-dasharray="2 6"/>` +
          `<g class="a-spin" ${i ? 'style="animation-duration:12s"' : ""}><path d="M${x},88 V66" stroke="${c.accent}" stroke-width="4"/></g>` +
          `<path d="M${x},88 l14,8" stroke="${c.ink}" stroke-width="4"/><circle cx="${x}" cy="88" r="4" fill="${c.accent}"/>`,
      ).join("") +
      // working hours, overlapping in the middle
      `<rect x="24" y="142" width="130" height="12" rx="6" fill="${c.faint}"/>` +
      `<rect x="96" y="162" width="130" height="12" rx="6" fill="${c.faint}"/>` +
      `<rect class="a-pulse" x="96" y="142" width="58" height="32" rx="8" fill="${c.tint}" stroke="${c.accent}" stroke-width="2"/>`,
    s1: (c) =>
      card(c, 0, 0, 160, 116) +
      [0, 1, 2].map((i) => `<circle cx="${40 + i * 40}" cy="44" r="14" fill="${i === 1 ? c.accent : c.faint}"/><path d="M${24 + i * 40},84 q16,-22 32,0" fill="${i === 1 ? c.accent : c.faint}"/>`).join("") +
      bar(c, 22, 98, 116, c.floor, 5),
    s2: (c) =>
      card(c, 0, 0, 160, 116) +
      `<path d="M58,18 l28,10 v24 c0,20 -12,32 -28,40 c-16,-8 -28,-20 -28,-40 v-24 Z" fill="${c.tint}" stroke="${c.accent}" stroke-width="3"/>` +
      `<path d="M46,54 l9,9 l16,-18" fill="none" stroke="${c.accent}" stroke-width="3.5"/>` +
      bar(c, 104, 46, 34, c.line, 7) + bar(c, 104, 64, 24, c.floor, 7),
  },
};

function draw(m, c, moving) {
  const parts = [
    `<path d="M500,330 L930,545 L500,760 L70,545 Z M285,437 L715,652 M715,437 L285,652" fill="none" stroke="${c.floor}" stroke-width="2" stroke-dasharray="3 9"/>`,
    `<path class="a-line" d="M500,600 L200,720" stroke="${c.accent}" stroke-width="3" fill="none" stroke-dasharray="14 8"/>`,
    `<path class="a-line" d="M500,600 L800,490" stroke="${c.accent}" stroke-width="3" fill="none" stroke-dasharray="14 8"/>`,
    moving ? `<circle class="a-only a-p0" cx="500" cy="600" r="8" fill="${c.accent}"/><circle class="a-only a-p1" cx="500" cy="600" r="8" fill="${c.accent}"/>` : "",
    `<path d="M270,600 L500,715 L500,737 L270,622 Z" fill="${c.side}" stroke="${c.line}" ${sw}/>`,
    `<path d="M500,715 L730,600 L730,622 L500,737 Z" fill="${c.shade}" stroke="${c.line}" ${sw}/>`,
    `<path d="M500,485 L730,600 L500,715 L270,600 Z" fill="${c.card}" stroke="${c.line}" ${sw}/>`,
    `<g class="a-lead">`,
    iso(406, 256, card(c, 0, 0, 250, 190, c.side)),
    iso(388, 280, card(c, 0, 0, 250, 190, c.side)),
    iso(370, 304, card(c, 0, 0, 250, 190) + m.main(c)),
    `</g>`,
    `<g class="a-w1">`, iso(110, 640, m.s1(c)), `</g>`,
    `<g class="a-w2">`, iso(730, 380, m.s2(c)), `</g>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-label="${m.alt}"><title>${m.alt}</title><style>${moving ? STYLE : ""}</style><g stroke-linejoin="round" stroke-linecap="round">${parts.join("")}</g></svg>`;
}

for (const [file, m] of Object.entries(MODELS)) {
  for (const [name, c] of Object.entries(PALETTES)) {
    writeFileSync(`${OUT}${file}-${name}.svg`, draw(m, c, true));
    writeFileSync(`${OUT}${file}-${name}-still.svg`, draw(m, c, false));
  }
}
console.log(`wrote ${Object.keys(MODELS).join(", ")} -{light,dark}{,-still}.svg`);
