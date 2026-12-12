// Draws the profile art: one line that runs through every project.
// The SVGs are static, so this only needs running after an edit here:
//   npm i --no-save opentype.js@1.3.4 @fontsource/bricolage-grotesque && node assets/draw.mjs
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(join(process.cwd(), "x.js"));
const opentype = require("opentype.js");
const OUT = dirname(fileURLToPath(import.meta.url));
const face = (w) => opentype.loadSync(
  require.resolve(`@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-${w}-normal.woff`));
const bold = face(600), regular = face(400);

const THEMES = {
  light: { ink: "#1f2328", soft: "#59636e", faint: "#1f232840", blue: "#2563eb", pink: "#e0447a", green: "#1a8f55", violet: "#7446f0" },
  dark: { ink: "#f0f6fc", soft: "#9198a1", faint: "#f0f6fc45", blue: "#6ba1ff", pink: "#ff8fb1", green: "#4fd18b", violet: "#a78bfa" },
};

// Text becomes outlines: an SVG inside <img> cannot load a web font.
const text = (font, str, x, y, size, fill) =>
  `<path fill="${fill}" d="${font.getPath(str, x, y, size).toPathData(1)}"/>`;

// Every tile is 220 wide. The line enters and leaves at y=90, so tiles join up;
// paths overshoot the edges slightly so no seam shows between them.
const TILES = [
  { id: "supermetry", name: "supermetry", line: "Cookie-free analytics",
    path: "M9 128C40 128 52 104 72 104S96 118 112 100S134 36 154 36S186 90 220 90H226",
    extra: (t) => `<circle cx="9" cy="128" r="5" fill="${t.ink}"/>`,
    accent: (t) => `<circle cx="154" cy="36" r="8" fill="${t.violet}"/>` },
  { id: "voicestudio", name: "VoiceStudio", line: "Local AI voice",
    path: "M-6 90H0C14 90 18 74 28 74S40 112 52 112S64 44 78 44S92 144 108 144S124 30 138 30S152 122 166 122S180 78 190 78S206 90 220 90H226",
    extra: () => "",
    accent: (t) => `<path fill="${t.pink}" d="M172 24c1.500 9 6 13.500 15 15-9 1.500-13.500 6-15 15-1.500-9-6-13.500-15-15 9-1.500 13.500-6 15-15Z"/>` },
  { id: "meshpanel", name: "meshpanel", line: "Panel for headscale",
    path: "M-6 90H34L84 42L112 132L164 54L186 90H226",
    extra: (t) => `<path class="late" d="M34 90L112 132M84 42L164 54M112 132L186 90" fill="none" stroke="${t.faint}" stroke-width="2"/>` +
      [[34, 90], [84, 42], [112, 132], [186, 90]].map(([x, y]) => `<circle class="late" cx="${x}" cy="${y}" r="7" fill="${t.ink}"/>`).join(""),
    accent: (t) => `<circle cx="164" cy="54" r="9" fill="${t.green}"/>` },
  { id: "paymux", name: "paymux", line: "Payments, one ledger",
    path: "M-6 90H196",
    extra: (t) => [34, 62, 118, 146].map((y) =>
      `<path class="draw" pathLength="1" d="M20 90C48 90 48 ${y} 76 ${y}H104C132 ${y} 132 90 160 90" fill="none" stroke="${t.ink}" stroke-width="4" stroke-linecap="round"/>`).join(""),
    accent: (t) => `<circle cx="196" cy="90" r="9" fill="${t.blue}"/>` },
];

const STEP = 0.7; // seconds each tile takes to draw; the next starts as it ends
const css = (i) => `<style>@media (prefers-reduced-motion:no-preference){` +
  `.draw{stroke-dasharray:1 2;animation:draw ${STEP}s ${(i * STEP).toFixed(1)}s linear backwards}` +
  `.late,.pop{animation:in .35s ${((i + 0.8) * STEP).toFixed(2)}s ease-out backwards}` +
  `.pop{transform-box:fill-box;transform-origin:center;animation-name:pop}}` +
  `@keyframes draw{from{stroke-dashoffset:1.05}}@keyframes in{from{opacity:0}}@keyframes pop{from{opacity:0;transform:scale(0)}}</style>`;

for (const [theme, t] of Object.entries(THEMES)) {
  writeFileSync(join(OUT, `headline-${theme}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 176">` +
    text(bold, "Small, fast software", 2, 72, 64, t.ink) +
    text(bold, "you can host yourself.", 2, 142, 64, t.soft) + `</svg>\n`);
  TILES.forEach((p, i) => writeFileSync(join(OUT, `${p.id}-${theme}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 236">${css(i)}` +
    `<path class="draw" pathLength="1" d="${p.path}" fill="none" stroke="${t.ink}" stroke-width="4" stroke-linejoin="round"/>` +
    p.extra(t) + `<g class="pop">${p.accent(t)}</g>` +
    text(bold, p.name, 4, 194, 25, t.ink) + text(regular, p.line, 4, 218, 15, t.soft) + `</svg>\n`));
}
