// KOKI en 2D (SVG), según el mockup de la misión 2: balón blanco con paneles azules, ojos grandes,
// guantes blancos, piernas azules y tenis blancos con detalles verdes.
// TODO CFIA: reemplazar por la ilustración oficial cuando esté disponible (mismo viewBox 0 0 200 250).
// Poses (atributo data-pose): idle, wave, thumb, cheer, think.
import { COLORS } from './config.js';

let uid = 0;
const BLUE = COLORS.kokiAzul;
const INK = COLORS.cfiaNegro;

function pent(cx, cy, r, rot = -90) {
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const a = ((rot + i * 72) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function seams(cx, cy, r, rot = -90) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = ((rot + i * 72) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(a);
    const y1 = cy + r * Math.sin(a);
    const x2 = cx + (r + 17) * Math.cos(a);
    const y2 = cy + (r + 17) * Math.sin(a);
    d += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return d;
}

const glove = (x, y, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-9" y="10" width="18" height="9" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-14 4c-3-9 2-17 9-18 2-6 9-7 12-2 6-1 10 4 9 9 4 3 3 10-2 12-3 5-10 7-17 5-6-1-9-3-11-6z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-4-11c1 5 1 9 0 12M5-10c1 4 1 8-1 11" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;

const thumbGlove = (x, y) =>
  `<g transform="translate(${x} ${y})"><rect x="-10" y="12" width="18" height="9" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-4" width="26" height="18" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M2-4c-2-6-1-14 4-16 5-1 6 4 5 9l-1 7" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-12 3h20M-12 8h20" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>`;

const arm = (x1, y1, x2, y2) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;

export function kokiSVG(pose = 'idle', label = 'KOKI') {
  const id = `kc${++uid}`;
  const shoe = (x, flip) =>
    `<g transform="translate(${x} 222) scale(${flip ? -1 : 1} 1)"><path d="M-22 4c0-10 6-15 14-15 6 0 9 4 12 7 6 0 14 2 16 8 1 4-2 6-6 6h-30c-4 0-6-2-6-6z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-21 6h38" stroke="${COLORS.binPlastico}" stroke-width="4" stroke-linecap="round"/><path d="M-6-6l6 4M-2-9l6 4" stroke="${COLORS.binPlastico}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  return `<svg class="koki" data-pose="${pose}" viewBox="0 0 200 250" role="img" aria-label="${label}">
  <ellipse cx="100" cy="238" rx="58" ry="8" fill="${INK}" opacity=".16"/>
  <g class="k-body">
    <path d="M84 166 80 210M116 166 120 210" stroke="${BLUE}" stroke-width="11" stroke-linecap="round"/>
    <path d="M80 204v8M120 204v8" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    ${shoe(76, false)}${shoe(124, true)}
    <g class="a a-ld">${arm(34, 118, 20, 146)}${glove(16, 150, 20)}</g>
    <g class="a a-lu">${arm(36, 96, 16, 62)}${glove(12, 52, -20)}</g>
    <g class="a a-rd">${arm(166, 118, 180, 146)}${glove(184, 150, -20)}</g>
    <g class="a a-rt">${arm(166, 110, 184, 92)}${thumbGlove(188, 80)}</g>
    <g class="a a-ru">${arm(164, 96, 184, 62)}${glove(188, 52, 20)}</g>
    <clipPath id="${id}"><circle cx="100" cy="100" r="72"/></clipPath>
    <circle cx="100" cy="100" r="72" fill="#fff"/>
    <g clip-path="url(#${id})">
      <path d="${seams(100, 26, 22, 90)}${seams(30, 92, 22, -18)}${seams(170, 92, 22, 198)}${seams(56, 166, 22, 54)}${seams(144, 166, 22, 126)}" stroke="#a7a9ac" stroke-width="2.4"/>
      <polygon points="${pent(100, 26, 22, 90)}" fill="${BLUE}"/>
      <polygon points="${pent(30, 92, 22, -18)}" fill="${BLUE}"/>
      <polygon points="${pent(170, 92, 22, 198)}" fill="${BLUE}"/>
      <polygon points="${pent(56, 166, 22, 54)}" fill="${BLUE}"/>
      <polygon points="${pent(144, 166, 22, 126)}" fill="${BLUE}"/>
      <ellipse cx="78" cy="62" rx="26" ry="14" fill="#fff" opacity=".55"/>
    </g>
    <circle cx="100" cy="100" r="72" fill="none" stroke="${INK}" stroke-width="4"/>
    <path d="M62 66q14-10 26 0M112 66q12-10 26 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="k-eyes">
      <ellipse cx="78" cy="92" rx="16" ry="21" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <ellipse cx="122" cy="92" rx="16" ry="21" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="82" cy="97" r="10" fill="${INK}"/><circle cx="118" cy="97" r="10" fill="${INK}"/>
      <circle cx="78.5" cy="92.5" r="3.6" fill="#fff"/><circle cx="114.5" cy="92.5" r="3.6" fill="#fff"/>
    </g>
    <path d="M72 122q28 36 56 0q-28 10-56 0z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M88 139q12 7 24 0q-12-7-24 0z" fill="${COLORS.cfiaRojo}"/>
    <g class="a a-rc">${arm(166, 130, 150, 148)}${glove(146, 150, -40)}</g>
  </g>
</svg>`;
}
