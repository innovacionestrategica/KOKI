// Ilustraciones del mapa de misiones: una idea por tarjeta, sobre fondo verde claro.
import { COLORS } from './config.js';
import { icon } from './icons.js';
import { binSVG } from './scenery.js';

const INK = COLORS.cfiaNegro;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const wrap = (body) => `<svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="120" fill="${COLORS.jlVerdeClaro}"/>${body}</svg>`;

// Misión 1: acera con KOKI, una bolsa de basura señalada por el pin amarillo y una botella.
export const mapArt1 = wrap(`
  <path d="M0 80h240v40H0z" fill="#d9d4cb"/>
  <path d="M0 100h240v20H0z" fill="#62656b"/><path d="M0 99h240" stroke="${COLORS.cfiaAmarillo}" stroke-width="3"/>
  <path d="M16 111h24M76 111h24M136 111h24M196 111h24" stroke="#fff" stroke-width="3"/>
  <rect x="32" y="44" width="6" height="38" fill="#7a5233"/><circle cx="35" cy="38" r="20" fill="#3f9a47"/>
  <g transform="translate(104 34)">
    <ellipse cx="16" cy="58" rx="16" ry="3" fill="${INK}" opacity=".15"/>
    <path d="M10 40v14M22 40v14" stroke="${COLORS.kokiAzul}" stroke-width="4" stroke-linecap="round"/>
    <path d="M5 55h9M19 55h9" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M5 57h9M19 57h9" stroke="${COLORS.binPlastico}" stroke-width="2"/>
    <circle cx="16" cy="24" r="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <path d="M16 8l6 4-2 7h-8l-2-7z" fill="${COLORS.kokiAzul}"/><path d="M2 22l5 2 1 7-4 2M30 22l-5 2-1 7 4 2" fill="${COLORS.kokiAzul}"/>
    <circle cx="11" cy="25" r="3.2" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="21" cy="25" r="3.2" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="11.5" cy="26" r="1.5" fill="${INK}"/><circle cx="21.5" cy="26" r="1.5" fill="${INK}"/>
    <path d="M11 32q5 5 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(66 78) rotate(80)"><rect x="-4" y="-12" width="8" height="22" rx="3" fill="#cfe8f7" stroke="${INK}" stroke-width="1.5"/><rect x="-2.5" y="-16" width="5" height="4" fill="${COLORS.binPapel}"/></g>
  <path d="M184 62l-4-6h16l-4 6c7 3 11 9 11 15 0 7-6 10-15 10s-15-3-15-10c0-6 4-12 11-15z" fill="${INK}"/>
  <path d="M188 22c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z" fill="${COLORS.cfiaAmarillo}" stroke="${INK}" stroke-width="2.5"/><circle cx="188" cy="33" r="4.5" fill="${INK}"/>
`);

// Misión 2: los cuatro contenedores.
export const mapArt2 = wrap(
  [COLORS.binPapel, COLORS.binPlastico, COLORS.binVidrio, COLORS.binOrganico]
    .map((c, i) => `<g transform="translate(${26 + i * 49} 18) scale(.6)">${inner(binSVG(c, inner(icon.recycle)))}</g>`)
    .join('')
);

// Misión 3: un globo de pregunta.
export const mapArt3 = wrap(`
  <path d="M74 20h92c9 0 16 7 16 16v38c0 9-7 16-16 16h-46l-18 16 2-16h-30c-9 0-16-7-16-16V36c0-9 7-16 16-16z" fill="#fff" stroke="${COLORS.jlVerde}" stroke-width="4" stroke-linejoin="round"/>
  <text x="120" y="76" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-weight="700" font-size="52" fill="${COLORS.jlVerdeOscuro}">?</text>
  <path d="M40 30l10 6M34 50h11M196 30l-10 6M202 50h-11" stroke="${COLORS.cfiaAmarillo}" stroke-width="4" stroke-linecap="round"/>
`);

// ---------- Mundo del menú: cielo, sol, nubes, colinas, suelo y camino ----------
// Íconos redondos de cada misión (se recortan en círculo por CSS).
export const stIcon1 = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${COLORS.jlVerdeClaro}"/>
  <path d="M0 70h100v30H0z" fill="#d9d4cb"/><path d="M0 84h100v16H0z" fill="#62656b"/><path d="M0 83h100" stroke="${COLORS.cfiaAmarillo}" stroke-width="2.5"/>
  <path d="M10 92h14M38 92h14M66 92h14" stroke="#fff" stroke-width="2.5"/>
  <path d="M46 50l-3-5h14l-3 5c6 3 10 8 10 13 0 6-5 9-13 9s-13-3-13-9c0-5 4-10 8-13z" fill="${INK}"/>
  <path d="M50 14c-7 0-12 5-12 11 0 8 12 18 12 18s12-10 12-18c0-6-5-11-12-11z" fill="${COLORS.cfiaAmarillo}" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="25" r="4.5" fill="${INK}"/>
  <g transform="translate(22 72) rotate(80)"><rect x="-3.5" y="-10" width="7" height="18" rx="2.5" fill="#cfe8f7" stroke="${INK}" stroke-width="1.4"/><rect x="-2" y="-13.5" width="4" height="3.5" fill="${COLORS.binPapel}"/></g>
  <rect x="68" y="66" width="20" height="6" rx="1.5" fill="#808285" stroke="${INK}" stroke-width="1.2"/>
</svg>`;

export const stIcon2 = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${COLORS.jlVerdeClaro}"/>
  ${[COLORS.binPapel, COLORS.binPlastico, COLORS.binVidrio].map((c, i) => `<g transform="translate(${8 + i * 29} 26) scale(.33)">${inner(binSVG(c, inner(icon.recycle)))}</g>`).join('')}
</svg>`;

export const stIcon3 = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${COLORS.jlVerde}"/>
  <path d="M26 24h48c6 0 10 4 10 10v22c0 6-4 10-10 10H52l-12 11 1-11H26c-6 0-10-4-10-10V34c0-6 4-10 10-10z" fill="#fff"/>
  <text x="50" y="58" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-weight="700" font-size="34" fill="${COLORS.jlVerdeOscuro}">?</text>
  <path d="M12 20l6 4M88 20l-6 4" stroke="${COLORS.cfiaAmarillo}" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

// Cielo (se recorta para llenar la pantalla).
export const worldSky = `<svg class="w-sky" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  <g class="sun" transform="translate(860 74)"><g class="rays" stroke="${COLORS.cfiaAmarillo}" stroke-width="8" stroke-linecap="round" opacity=".55">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -58V-80" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="42" fill="${COLORS.cfiaAmarillo}"/><circle r="42" fill="#fff" opacity=".18"/></g>
  <g class="cloud c1" fill="#fff"><ellipse cx="200" cy="96" rx="70" ry="26"/><ellipse cx="246" cy="78" rx="44" ry="30"/><ellipse cx="160" cy="84" rx="36" ry="24"/></g>
  <g class="cloud c2" fill="#fff" opacity=".9"><ellipse cx="660" cy="64" rx="56" ry="20"/><ellipse cx="694" cy="50" rx="34" ry="24"/></g>
  <path d="M0 230C120 170 260 200 380 176s260 10 380-20 300 20 440-10V320H0z" fill="#8cc63f" opacity=".55"/>
</svg>`;

const ground = (id, d) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COLORS.jlVerde}"/><stop offset="1" stop-color="${COLORS.jlVerdeOscuro}"/></linearGradient></defs><path d="${d}" fill="url(#${id})"/>`;
const road = (d) => `<path class="rd-edge" d="${d}"/><path class="rd" d="${d}"/><path class="rd-line" d="${d}"/>`;

// Suelo y camino del mapa. Las estaciones (HTML) se ubican en los mismos puntos, en porcentaje.
export const mapGroundLand = `<svg class="w-ground land" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
  ${ground('ggL', 'M0 165C180 130 330 190 520 158S860 128 1000 160V500H0Z')}
  <rect x="327" y="452" width="6" height="14" fill="#7a5233"/><circle cx="330" cy="446" r="20" fill="#3f9a47"/><rect x="369" y="466" width="6" height="14" fill="#7a5233"/><circle cx="372" cy="460" r="14" fill="#4caf50"/><rect x="647" y="455" width="6" height="14" fill="#7a5233"/><circle cx="650" cy="449" r="20" fill="#3f9a47"/><rect x="687" y="470" width="6" height="14" fill="#7a5233"/><circle cx="690" cy="464" r="13" fill="#4caf50"/><rect x="957" y="448" width="6" height="14" fill="#7a5233"/><circle cx="960" cy="442" r="18" fill="#3f9a47"/><rect x="47" y="196" width="6" height="14" fill="#7a5233"/><circle cx="50" cy="190" r="16" fill="#4caf50"/>
  ${road('M-30 395C60 360 120 318 190 310C300 296 380 220 500 220C620 220 700 298 810 310C880 318 940 290 1030 262')}
</svg>`;
export const mapGroundPort = `<svg class="w-ground port" viewBox="0 0 500 1000" preserveAspectRatio="none" aria-hidden="true">
  ${ground('ggP', 'M0 230C120 190 300 260 500 220V1000H0Z')}
  ${road('M330 200C260 250 160 270 160 340C160 430 340 460 340 550C340 640 160 670 160 760C160 850 260 900 300 1020')}
</svg>`;
// Suelo de la portada (sin camino).
export const homeGround = `<svg class="w-ground hg" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
  ${ground('ggH', 'M0 330C200 280 420 350 620 310S880 290 1000 320V500H0Z')}
</svg>`;
