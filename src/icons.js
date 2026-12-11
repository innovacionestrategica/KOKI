// Iconos de la interfaz (24×24, trazo con currentColor) e ilustraciones de residuos (64×64).

const ui = (body, extra = '') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';

export const icon = {
  home: ui(`<path ${S} d="M3.5 11.2 12 4l8.5 7.2M6 9.6V20h4.5v-5.5h3V20H18V9.6"/>`),
  pause: ui(`<rect x="6" y="4.5" width="4" height="15" rx="1.4" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1.4" fill="currentColor"/>`),
  play: ui(`<path d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 0 0 0-1.6l-11-7.2c-.7-.5-1.6 0-1.6.8Z" fill="currentColor"/>`),
  soundOn: ui(`<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path ${S} d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>`),
  soundOff: ui(`<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path ${S} d="m15.5 9.5 5 5m0-5-5 5"/>`),
  restart: ui(`<path ${S} d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4h4"/>`),
  map: ui(`<path ${S} d="M9 5 3.5 7v12L9 17l6 2 5.5-2V5L15 7 9 5Zm0 0v12m6-10v12"/>`),
  check: ui(`<path ${S} stroke-width="3" d="m5 12.5 4.5 4.5L19 7.5"/>`),
  close: ui(`<path ${S} d="m6 6 12 12M18 6 6 18"/>`),
  motion: ui(`<path ${S} d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>`),
  star: ui(`<path d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>`),
  bulb: ui(`<path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.1.9 1.8v.5h6V16c0-.7.3-1.3.9-1.8A6.5 6.5 0 0 0 12 2.5Z" fill="#FCB429" stroke="#231F20" stroke-width="1.4"/><path d="M9.5 18.5h5M10.2 21h3.6" stroke="#231F20" stroke-width="1.8" stroke-linecap="round"/><path d="M10 9.5c.3-1.5 1.2-2.4 2.6-2.6" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>`),
  hand: ui(`<path d="M8.2 21.5c-1.7-1.2-3.4-3.9-4.3-6.1-.4-1 .3-2 1.3-1.9.6.1 1.1.4 1.4 1l1 1.7V6.2c0-.9.6-1.6 1.4-1.6s1.4.7 1.4 1.6v5.3V4.1c0-.9.6-1.6 1.4-1.6s1.4.7 1.4 1.6v7.4V5c0-.9.6-1.6 1.4-1.6S17 4.1 17 5v7V7.4c0-.9.6-1.6 1.4-1.6s1.3.7 1.3 1.6v8.2c0 3.2-2.4 5.9-5.6 5.9z" fill="currentColor"/>`),
  grate: ui(`<rect x="3" y="6" width="18" height="12" rx="2" ${S}/><path ${S} stroke-width="2" d="M7.5 9v6M10.5 9v6M13.5 9v6M16.5 9v6"/>`),
  bag: ui(`<path d="M9.4 5.2 8 3h8l-1.4 2.2c3.3 1.4 5.6 4.9 5.6 8.8 0 4.3-3 7-8.2 7S3.8 18.3 3.8 14c0-3.9 2.3-7.4 5.6-8.8Z" fill="#231F20"/><path d="M8.5 5.5h7" stroke="#808285" stroke-width="1.6" stroke-linecap="round"/><path d="M8 12.5c.8-1.6 2-2.6 3.4-3" stroke="#808285" stroke-width="1.3" fill="none" stroke-linecap="round"/>`),
  checklist: ui(`<rect x="4" y="3.5" width="16" height="18" rx="2.5" fill="#009244"/><rect x="8.5" y="2" width="7" height="3.6" rx="1.2" fill="#E1EBD9" stroke="#066A32" stroke-width="1"/><path d="m7 10 1.4 1.4L11 8.8M7 15.5l1.4 1.4 2.6-2.6" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 10h4.5M13 15.5h4.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`),
  info: ui(`<circle cx="12" cy="12" r="9.5" ${S}/><path ${S} d="M12 11v6"/><circle cx="12" cy="7.4" r="1.5" fill="currentColor"/>`),
  music: ui(`<path d="M9 17.5V5.5l11-2.5v12" ${S}/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="17.5" cy="15" r="3" fill="currentColor"/>`),
  flag: ui(`<path ${S} d="M5 21V4M5 4h11l-2 4 2 4H5"/>`),
  next: ui(`<path ${S} stroke-width="3" d="M5 12h13M13 6l6 6-6 6"/>`),
  phone: ui(`<rect x="7" y="2.5" width="10" height="19" rx="2.2" ${S}/><path ${S} stroke-width="2" d="M10.5 18.5h3"/>`),
  recycle: ui(
    `<g fill="currentColor"><path d="M10.3 3.6c.8-1.3 2.6-1.3 3.4 0l2.1 3.6 1.3-.8-.9 4.3-4.2-1.3 1.3-.8L12 5.6 9.6 9.8 7.3 8.4z"/><path d="M20.6 14.2c.7 1.3-.2 2.9-1.7 2.9h-4.2v1.5l-3-3.2 3-3v1.5h3.5l-2.4-4.2 2.4-1.4z"/><path d="M5.1 17.1c-1.5 0-2.4-1.6-1.7-2.9l2.1-3.7-1.3-.8 4.2-1.1.9 4.3-1.3-.7-1.7 3.1h4.8v2.7z"/></g>`
  ),
};

// ---------- Residuos ----------
const O = 'stroke="#231F20" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const w = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;

export const wasteArt = {
  periodico: w(`<path d="M10 16h38l6 6v28H16l-6-6z" fill="#f4f2ec" ${O}/><path d="M10 16v28l6 6V22z" fill="#dcd8cf" ${O}/><path d="M21 24h12v9H21z" fill="#808285"/><path d="M36 25h13M36 29h13M36 33h10M21 38h28M21 42h28M21 46h20" stroke="#76777B" stroke-width="2" stroke-linecap="round"/>`),
  caja: w(`<path d="M12 26 32 18l20 8v22L32 56 12 48z" fill="#c98f52" ${O}/><path d="M12 26 32 34l20-8M32 34v22" fill="none" ${O}/><path d="M12 26 6 18l20-8 6 8M52 26l6-8-20-8-6 8" fill="#dba86f" ${O}/><path d="M22 30v6" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>`),
  arrugado: w(`<path d="M14 30 20 15l13 3 12-5 7 14-3 14 4 9-15 6-12-3-11-6 3-10z" fill="#f7f7f4" ${O}/><path d="M20 15l6 14-12 1M33 18l-7 11 9 8 10-23M26 29l-4 12 13-4 14 4M35 37l-1 14" fill="none" stroke="#a7a9ac" stroke-width="1.6" stroke-linejoin="round"/>`),
  revista: w(`<rect x="15" y="9" width="34" height="46" rx="2" fill="#0162A9" ${O}/><rect x="20" y="15" width="24" height="7" rx="1.5" fill="#fff"/><circle cx="32" cy="36" r="9" fill="#FCB429"/><path d="M20 49h24" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  tubo: w(`<path d="M18 18h28v32H18z" fill="#c98f52" ${O}/><ellipse cx="32" cy="18" rx="14" ry="5" fill="#dba86f" ${O}/><ellipse cx="32" cy="18" rx="9" ry="3" fill="#8a5a2b"/><ellipse cx="32" cy="50" rx="14" ry="5" fill="#c98f52" ${O}/><path d="M18 26c9 4 19 4 28 0M18 36c9 4 19 4 28 0" fill="none" stroke="#8a5a2b" stroke-width="1.6"/>`),
  bolsaPapel: w(`<path d="M14 22h36l-3 34H17z" fill="#c98f52" ${O}/><path d="M14 22l4-10h28l4 10" fill="#dba86f" ${O}/><path d="M18 12l4 10 4-10M38 12l4 10 4-10" fill="none" stroke="#8a5a2b" stroke-width="1.6"/><path d="M26 32c0 5 12 5 12 0" fill="none" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/>`),

  botella: w(`<path d="M26 6h12v6h-12z" fill="#0162A9" ${O}/><path d="M26 12h12l3 8v30c0 4-3 7-9 7s-9-3-9-7V20z" fill="#cfe8f7" ${O}/><path d="M23 30h18v10H23z" fill="#8fc6ea"/><path d="M28 22v26" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`),
  refresco: w(`<path d="M27 5h10v6H27z" fill="#B21F24" ${O}/><path d="M27 11h10l4 9v31c0 4-3 7-9 7s-9-3-9-7V20z" fill="#bfe3c4" ${O}/><path d="M23 30h18v12H23z" fill="#16992B"/><path d="M27 36h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  champu: w(`<path d="M27 6h10l2 8H25z" fill="#76777B" ${O}/><path d="M22 16c0-2 2-3 4-3h12c2 0 4 1 4 3l2 34c0 4-3 7-7 7h-10c-4 0-7-3-7-7z" fill="#f3c6d3" ${O}/><path d="M25 30h14v12H25z" fill="#fff" rx="2"/><path d="M28 34h8M28 38h6" stroke="#76777B" stroke-width="2" stroke-linecap="round"/>`),
  detergente: w(`<path d="M30 6h9v6h-9z" fill="#B21F24" ${O}/><path d="M17 20c0-5 4-8 9-8h17c3 0 5 2 5 5v35c0 3-2 5-5 5H22c-3 0-5-2-5-5z" fill="#9fd3f0" ${O}/><path d="M36 15h7c2 0 3 1 3 3v10c0 2-1 3-3 3h-3" fill="none" ${O}/><rect x="21" y="32" width="18" height="14" rx="2" fill="#fff"/><path d="M24 39h12" stroke="#0162A9" stroke-width="3" stroke-linecap="round"/>`),
  recipiente: w(`<path d="M9 26h46l-4 26c-.3 2-2 3-4 3H17c-2 0-3.7-1-4-3z" fill="#e9f4fb" ${O}/><path d="M7 20h50v7H7z" fill="#16992B" ${O}/><path d="M16 34h32" stroke="#b7d9ee" stroke-width="3" stroke-linecap="round"/>`),
  yogur: w(`<path d="M15 16h34l-5 40H20z" fill="#fff" ${O}/><path d="M13 12h38v5H13z" fill="#c0c2c4" ${O}/><path d="M17 28h30l-2 14H19z" fill="#f3c6d3"/><circle cx="32" cy="35" r="4" fill="#B21F24"/>`),

  frasco: w(`<rect x="19" y="8" width="26" height="8" rx="2" fill="#a7a9ac" ${O}/><path d="M17 18c0-2 1-3 3-3h24c2 0 3 1 3 3v33c0 3-2 5-5 5H22c-3 0-5-2-5-5z" fill="#e3f1f4" ${O}/><path d="M23 22v26" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M17 26h30" stroke="#bcd8dd" stroke-width="2"/>`),
  vidrioVerde: w(`<path d="M28 5h8v7h-8z" fill="#c0c2c4" ${O}/><path d="M28 12h8v8l5 6v27c0 3-2 5-5 5h-8c-3 0-5-2-5-5V26l5-6z" fill="#2f8f4e" ${O}/><path d="M27 30v20" stroke="#8fd1a5" stroke-width="2.5" stroke-linecap="round"/><rect x="25" y="34" width="14" height="10" rx="1.5" fill="#f4f2ec"/>`),
  vidrioCafe: w(`<path d="M28 5h8v7h-8z" fill="#FCB429" ${O}/><path d="M28 12h8v8l5 6v27c0 3-2 5-5 5h-8c-3 0-5-2-5-5V26l5-6z" fill="#8a4b1c" ${O}/><path d="M27 30v20" stroke="#d29a68" stroke-width="2.5" stroke-linecap="round"/>`),
  mermelada: w(`<rect x="18" y="10" width="28" height="9" rx="2" fill="#B21F24" ${O}/><path d="M22 10h4v9h-4zm8 0h4v9h-4zm8 0h4v9h-4z" fill="#fff" opacity=".85"/><path d="M17 20c0-1 1-2 2-2h26c1 0 2 1 2 2v32c0 3-2 5-5 5H22c-3 0-5-2-5-5z" fill="#eef6f7" ${O}/><rect x="22" y="31" width="20" height="13" rx="2" fill="#fff" stroke="#a7a9ac" stroke-width="1.5"/><path d="M22 26v22" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  salsa: w(`<path d="M28 4h8v8h-8z" fill="#231F20"/><path d="M28 12h8l3 10v31c0 3-2 5-5 5h-4c-3 0-5-2-5-5V22z" fill="#e9b07a" ${O}/><rect x="25" y="32" width="14" height="13" rx="1.5" fill="#f4f2ec"/><path d="M28 38h8" stroke="#B21F24" stroke-width="2.5" stroke-linecap="round"/>`),
  frascoCafe: w(`<rect x="17" y="8" width="30" height="9" rx="2" fill="#5a3a22" ${O}/><path d="M16 19c0-1 1-2 2-2h28c1 0 2 1 2 2v33c0 3-2 5-5 5H21c-3 0-5-2-5-5z" fill="#e6f0f1" ${O}/><rect x="20" y="28" width="24" height="16" rx="2" fill="#FCB429"/><path d="M26 36h12" stroke="#231F20" stroke-width="2.4" stroke-linecap="round"/>`),

  banano: w(`<path d="M30 10c2-2 5-1 5 2l-1 9c6 3 12 10 16 21-6-4-11-6-15-6 3 6 4 12 3 18-4-6-6-11-8-14-2 3-6 8-12 12 2-7 4-12 7-16-4-1-9 0-14 3 4-8 10-13 16-15z" fill="#FCB429" ${O}/><path d="M33 24c-1 5-3 9-4 12" stroke="#c98a12" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M30 10l-1-3" ${O}/>`),
  manzana: w(`<path d="M24 12c-6 0-9 5-9 9 0 4 4 6 4 11s-4 7-4 11c0 5 4 10 9 10 3 0 5-2 8-2s5 2 8 2c5 0 9-5 9-10 0-4-4-6-4-11s4-7 4-11c0-4-3-9-9-9-3 0-5 2-8 2s-5-2-8-2z" fill="#fbf1d8" ${O}/><path d="M15 21c0-4 3-9 9-9 3 0 5 2 8 2v0c-5 3-9 5-17 7zM49 21c0-4-3-9-9-9-3 0-5 2-8 2 5 3 9 5 17 7zM15 43c0 5 4 10 9 10 3 0 5-2 8-2-5-3-10-6-17-8zM49 43c0 5-4 10-9 10-3 0-5-2-8-2 5-3 10-6 17-8z" fill="#B21F24" ${O}/><path d="M32 13V5" ${O}/><path d="M32 7c3-3 7-3 9-1-3 2-6 2-9 1z" fill="#16992B" ${O}/><path d="M30 30l2 3 2-3" stroke="#5a3a22" stroke-width="2" fill="none"/>`),
  huevo: w(`<path d="M12 40c0-10 5-20 12-20 3 0 5 2 7 5l-3 4 4 4-3 5 3 4-5 3c-7 0-15-1-15-5z" fill="#f3dfc3" ${O}/><path d="M33 33l3-4-3-4 4-3c2-1 4-2 6-2 7 0 10 10 10 19 0 4-8 6-15 6l3-5-4-3z" fill="#f3dfc3" ${O}/><path d="M18 38c1-6 3-10 6-12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  hojas: w(`<path d="M10 44C12 26 26 14 44 12c-1 18-12 32-34 32z" fill="#b5762f" ${O}/><path d="M10 44 38 18M20 34l-1-8M27 27l-1-8M27 34l8-1" fill="none" stroke="#7a4a17" stroke-width="1.8" stroke-linecap="round"/><path d="M30 54c4-12 14-18 26-18-3 12-12 19-26 18z" fill="#d79a3c" ${O}/><path d="M30 54l20-14" stroke="#7a4a17" stroke-width="1.8" stroke-linecap="round"/>`),
  naranja: w(`<path d="M8 40a24 24 0 0 1 48 0z" fill="#f39a1e" ${O}/><path d="M13 40a19 19 0 0 1 38 0z" fill="#fcd27a"/><path d="M32 40V22M32 40 19 27M32 40l13-13M32 40H14M32 40h18" stroke="#f39a1e" stroke-width="2" stroke-linecap="round"/><path d="M6 40h52" ${O}/>`),
  borraCafe: w(`<path d="M10 22h44l-14 32H24z" fill="#fff" ${O}/><path d="M14 26h36c-3 7-9 11-18 11s-15-4-18-11z" fill="#5a3a22"/><path d="M18 26c4-3 8-2 10 0 3-3 8-3 11 0 3-2 7-2 11 0" fill="#7a5233" stroke="#5a3a22" stroke-width="1.5"/><path d="M22 44h20" stroke="#d6d2c9" stroke-width="2" stroke-linecap="round"/>`),
};
