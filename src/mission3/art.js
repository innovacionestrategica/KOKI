// Ilustraciones de las respuestas de la trivia (64×64) y la franja de ciudad del fondo.
import { COLORS } from '../config.js';
import { icon, wasteArt } from '../icons.js';
import { binSVG } from '../scenery.js';

const O = 'stroke="#231F20" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const w = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const BIN = { papel: COLORS.binPapel, plastico: COLORS.binPlastico, vidrio: COLORS.binVidrio, organico: COLORS.binOrganico, basurero: COLORS.binPlastico };

const art = {
  grate: w(`<rect x="6" y="16" width="52" height="34" rx="4" fill="#808285" ${O}/><path d="M14 22v22M22 22v22M30 22v22M38 22v22M46 22v22" stroke="#231F20" stroke-width="4" stroke-linecap="round"/><path d="M8 52h48" stroke="#76777B" stroke-width="3" stroke-linecap="round"/>`),
  bag: w(`<path d="M25 16 21 9h22l-4 7c9 4 15 13 15 23 0 11-8 17-22 17S10 50 10 39c0-10 6-19 15-23z" fill="#231F20"/><path d="M24 16h16" stroke="#808285" stroke-width="2.5" stroke-linecap="round"/><path d="M20 34c2-5 6-8 10-9" stroke="#808285" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M28 9l4 5 4-5" stroke="#FCB429" stroke-width="2.5" fill="none" stroke-linecap="round"/>`),
  leaves: wasteArt.hojas,
  stump: w(`<path d="M18 30h28v20c0 3-6 6-14 6s-14-3-14-6z" fill="#a8752f" ${O}/><ellipse cx="32" cy="30" rx="14" ry="6" fill="#e3c08b" ${O}/><ellipse cx="32" cy="30" rx="8" ry="3.2" fill="none" stroke="#a8752f" stroke-width="1.6"/><ellipse cx="32" cy="30" rx="3" ry="1.2" fill="#a8752f"/><path d="M10 56h44" ${O}/><path d="M44 14l10 4-6 8z" fill="#76777B" ${O}/><path d="M48 22 38 40" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>`),
  flood: w(`<path d="M14 30 32 15l18 15v12H14z" fill="#f2e3c6" ${O}/><path d="M10 31 32 12l22 19" fill="none" stroke="#B21F24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="30" width="8" height="12" fill="#6b4a2f"/><path d="M4 42c5-4 9 4 14 0s9 4 14 0 9 4 14 0 9 4 14 0v18H4z" fill="#5aa9e6" ${O}/><path d="M10 50c4-3 7 3 11 0s7 3 11 0 7 3 11 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  drops: w(`<path d="M24 12c6 9 10 14 10 19a10 10 0 0 1-20 0c0-5 4-10 10-19z" fill="#5aa9e6" ${O}/><path d="M44 28c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="#5aa9e6" ${O}/><path d="M6 46h14M10 52h18M36 54h20" stroke="#5aa9e6" stroke-width="3" stroke-linecap="round"/>`),
  sparkle: w(`<path d="M32 6l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="#FCB429" ${O}/><path d="M50 40l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FCB429" ${O}/><path d="M14 44l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff" ${O}/>`),
  neutral: w(`<circle cx="32" cy="32" r="22" fill="#E1EBD9" ${O}/><circle cx="24" cy="27" r="3" fill="#231F20"/><circle cx="40" cy="27" r="3" fill="#231F20"/><path d="M22 41h20" ${O} stroke-width="3"/>`),
  crosswalk: w(`<rect x="4" y="14" width="56" height="36" rx="3" fill="#62656b"/><path d="M12 18v28M22 18v28M32 18v28M42 18v28M52 18v28" stroke="#fff" stroke-width="5"/><path d="M4 14h56M4 50h56" stroke="#FCB429" stroke-width="3"/>`),
  car: w(`<path d="M8 40V31l7-10h26l9 10h6v9z" fill="#0162A9" ${O}/><path d="M18 24h10v8H13zM32 24h8l6 8H32z" fill="#cfe8f7"/><circle cx="19" cy="42" r="6" fill="#231F20"/><circle cx="46" cy="42" r="6" fill="#231F20"/><circle cx="19" cy="42" r="2.2" fill="#c0c2c4"/><circle cx="46" cy="42" r="2.2" fill="#c0c2c4"/><path d="M4 52h56" stroke="#76777B" stroke-width="3" stroke-linecap="round"/>`),
  shortcut: w(`<path d="M10 52C14 30 30 16 50 14" fill="none" stroke="#B21F24" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/><path d="M42 8l10 6-8 9" fill="none" stroke="#B21F24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 36h22M36 52h22" stroke="#76777B" stroke-width="3" stroke-linecap="round"/>`),
  run: w(`<circle cx="38" cy="11" r="6" fill="#f2c9a0" ${O}/><path d="M36 19 28 36l10 6-4 14M28 36l-12 4M33 24l10 8 9-3M32 23l-12 2-5 7" fill="none" stroke="#0162A9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20h10M4 28h10M8 44h8" stroke="#808285" stroke-width="2.5" stroke-linecap="round"/>`),
  paper: wasteArt.arrugado,
  bench: w(`<rect x="8" y="22" width="48" height="7" rx="2" fill="#a86b3c" ${O}/><rect x="8" y="33" width="48" height="7" rx="2" fill="#a86b3c" ${O}/><path d="M14 40v14M50 40v14M12 29v4M52 29v4" ${O} stroke-width="3.5"/><path d="M28 44c2-3 7-3 9 0l-2 5h-5z" fill="#f7f7f4" ${O}/>`),
  recycle: w(`<circle cx="32" cy="32" r="26" fill="#16992B" ${O}/><g transform="translate(14 14) scale(1.5)" style="color:#fff">${inner(icon.recycle)}</g>`),
  flame: w(`<path d="M32 6c3 10 14 14 14 28a14 14 0 0 1-28 0c0-7 4-11 6-16 2 5 4 7 6 7-2-8 0-14 2-19z" fill="#f39a1e" ${O}/><path d="M32 30c2 5 7 7 7 12a7 7 0 0 1-14 0c0-4 4-7 7-12z" fill="#FCB429"/><path d="M8 58h48" stroke="#76777B" stroke-width="3" stroke-linecap="round"/>`),
  shovel: w(`<path d="M6 54c8-10 20-12 30-8 8 3 14 4 22 2v8H6z" fill="#8a5a2b" ${O}/><path d="M44 8 30 36" stroke="#a86b3c" stroke-width="5" stroke-linecap="round"/><path d="M24 32l12 6-4 10c-1 3-5 4-8 2l-4-3c-2-2-2-5 0-7z" fill="#808285" ${O}/><path d="M40 6h10" stroke="#231F20" stroke-width="4" stroke-linecap="round"/>`),
  house: w(`<path d="M12 30 32 13l20 17v24H12z" fill="#f2e3c6" ${O}/><path d="M8 32 32 10l24 22" fill="none" stroke="#B21F24" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="38" width="12" height="16" fill="#6b4a2f"/><path d="M40 52c0-6 3-10 7-11l-2-3h7l-2 3c3 1 5 5 5 11z" fill="#231F20"/>`),
  people: w(`<circle cx="20" cy="18" r="7" fill="#f2c9a0" ${O}/><circle cx="44" cy="18" r="7" fill="#c98f52" ${O}/><circle cx="32" cy="30" r="6" fill="#e9b07a" ${O}/><path d="M8 50c0-10 5-17 12-17s12 7 12 17zM32 50c0-10 5-17 12-17s12 7 12 17z" fill="#009244" ${O}/><path d="M22 58c0-9 4-14 10-14s10 5 10 14z" fill="#FCB429" ${O}/>`),
  broom: w(`<path d="M44 6 30 36" stroke="#a86b3c" stroke-width="4.5" stroke-linecap="round"/><path d="M22 34l14 6-6 16c-6-1-14-4-18-8z" fill="#e3c08b" ${O}/><path d="M18 47l7-6M22 51l7-8M27 54l5-9" stroke="#a8752f" stroke-width="1.8" stroke-linecap="round"/>`),
  building: w(`<path d="M8 24 32 10l24 14z" fill="#f6f1e7" ${O}/><rect x="10" y="24" width="44" height="28" fill="#f6f1e7" ${O}/><path d="M17 28v20M27 28v20M37 28v20M47 28v20" stroke="#808285" stroke-width="4"/><path d="M6 54h52" ${O} stroke-width="3"/><circle cx="32" cy="18" r="2.5" fill="#FCB429"/>`),
  none: w(`<circle cx="32" cy="32" r="24" fill="#fff" stroke="#808285" stroke-width="3" stroke-dasharray="4 5"/><path d="M24 24l16 16M40 24 24 40" stroke="#808285" stroke-width="4" stroke-linecap="round"/>`),
};

export function optionArt(key) {
  if (key.startsWith('bin:')) return binSVG(BIN[key.slice(4)] || COLORS.binPlastico, inner(icon.recycle));
  return art[key] || art.none;
}

// Franja de ciudad para el borde inferior de la trivia.
export const cityStrip = `<svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<path d="M0 92h1200v58H0z" fill="#8cc63f"/><path d="M0 108h1200v26H0z" fill="#62656b"/><path d="M20 121h40M100 121h40M180 121h40M260 121h40M340 121h40M420 121h40M500 121h40M580 121h40M660 121h40M740 121h40M820 121h40M900 121h40M980 121h40M1060 121h40M1140 121h40" stroke="#fff" stroke-width="3"/>
<g stroke="#231F20" stroke-width="1.5" stroke-linejoin="round">
<rect x="18" y="48" width="58" height="44" fill="#d9715a"/><path d="M14 48h66l-6-8H20z" fill="#B21F24"/><path d="M28 58h10v10H28zm24 0h10v10H52z" fill="#cfe8f7"/><path d="M22 76h50l-4 6H26z" fill="#FCB429"/>
<rect x="88" y="30" width="34" height="62" fill="#f6f1e7"/><path d="M95 38h8v8h-8zm13 0h8v8h-8zM95 54h8v8h-8zm13 0h8v8h-8zM95 70h8v8h-8zm13 0h8v8h-8z" fill="#8fc1e3"/>
<rect x="128" y="18" width="40" height="74" fill="#a9bccb"/><path d="M134 26h28M134 38h28M134 50h28M134 62h28M134 74h28" stroke="#f6f1e7" stroke-width="3"/>
<rect x="310" y="56" width="48" height="36" fill="#f2c14e"/><path d="M306 56h56l-8-10h-40z" fill="#c98f52"/><path d="M320 66h10v10h-10zm18 0h10v10h-10z" fill="#cfe8f7"/>
<rect x="560" y="50" width="56" height="42" fill="#f7f5ef"/><path d="M556 50h64l-32-18z" fill="#9a3b2e"/><rect x="576" y="14" width="24" height="40" fill="#f7f5ef"/><path d="M572 16l16-14 16 14z" fill="#9a3b2e"/><circle cx="588" cy="28" r="5" fill="#3d5466"/><path d="M582 72h12v20h-12z" fill="#6b4a2f"/>
<rect x="800" y="44" width="60" height="48" fill="#e99a9a"/><path d="M796 44h68l-6-8h-56z" fill="#B21F24"/><path d="M806 74h48l-4 6h-40z" fill="#009244"/><path d="M812 52h10v10h-10zm24 0h10v10h-10z" fill="#cfe8f7"/>
<rect x="960" y="22" width="44" height="70" fill="#f6f1e7"/><path d="M967 30h10v10h-10zm17 0h10v10h-10zM967 48h10v10h-10zm17 0h10v10h-10zM967 66h10v10h-10zm17 0h10v10h-10z" fill="#8fc1e3"/>
<rect x="1010" y="40" width="40" height="52" fill="#a9bccb"/><path d="M1016 48h28M1016 60h28M1016 72h28" stroke="#f6f1e7" stroke-width="3"/>
<rect x="1080" y="52" width="70" height="40" fill="#5fae7b"/><path d="M1076 52h78l-8-10h-62z" fill="#066A32"/><path d="M1090 62h12v10h-12zm26 0h12v10h-12z" fill="#cfe8f7"/>
<rect x="676" y="100" width="62" height="24" rx="4" fill="#f7f7f4"/><path d="M676 112h62" stroke="#009244" stroke-width="5"/><path d="M684 104h44v6h-44z" fill="#3d5466"/><circle cx="690" cy="126" r="5" fill="#231F20"/><circle cx="724" cy="126" r="5" fill="#231F20"/>
<rect x="390" y="100" width="40" height="18" rx="4" fill="#FCB429"/><path d="M396 104h28v5h-28z" fill="#3d5466"/><circle cx="398" cy="120" r="4.5" fill="#231F20"/><circle cx="422" cy="120" r="4.5" fill="#231F20"/>
</g>
<g fill="#3f9a47" stroke="#231F20" stroke-width="1.5"><circle cx="210" cy="74" r="12"/><circle cx="250" cy="70" r="14"/><circle cx="460" cy="72" r="13"/><circle cx="520" cy="76" r="10"/><circle cx="660" cy="74" r="12"/><circle cx="760" cy="72" r="13"/><circle cx="900" cy="74" r="12"/><circle cx="1180" cy="72" r="12"/></g>
<g fill="#7a5233"><rect x="208" y="84" width="4" height="9"/><rect x="248" y="82" width="4" height="11"/><rect x="458" y="84" width="4" height="9"/><rect x="518" y="84" width="4" height="9"/><rect x="658" y="84" width="4" height="9"/><rect x="758" y="84" width="4" height="9"/><rect x="898" y="84" width="4" height="9"/><rect x="1178" y="82" width="4" height="11"/></g>
</svg>`;

export const mission3Art = `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="320" height="120" fill="#009244"/><rect x="92" y="12" width="210" height="96" rx="14" fill="#E1EBD9"/>
<path d="M112 28h170" stroke="#231F20" stroke-width="6" stroke-linecap="round"/><path d="M140 40h114" stroke="#066A32" stroke-width="6" stroke-linecap="round"/>
<g fill="#fff" stroke="#009244" stroke-width="2.5"><rect x="106" y="54" width="88" height="22" rx="7"/><rect x="200" y="54" width="88" height="22" rx="7"/><rect x="106" y="80" width="88" height="22" rx="7"/><rect x="200" y="80" width="88" height="22" rx="7"/></g>
<circle cx="48" cy="62" r="30" fill="#fff" stroke="#231F20" stroke-width="3"/><text x="48" y="76" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-weight="700" font-size="40" fill="#066A32">?</text>
</svg>`;
