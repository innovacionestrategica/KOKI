// Arranque del juego, pantallas (inicio, mapa, créditos), pausa, resultados, orientación y API para la app CFIA.
import * as THREE from 'three';
import { T, fmtTime } from './i18n.js';
import * as store from './storage.js';
import * as audio from './audio.js';
import { send } from './bridge.js';
import { icon } from './icons.js';
import { kokiSVG } from './koki2d.js';
import { COLORS } from './config.js';
import { Mission1 } from './mission1/index.js';
import { Mission2 } from './mission2/index.js';
import { Mission3 } from './mission3/index.js';
import { mapArt1, mapArt2, mapArt3, stIcon1, stIcon2, stIcon3, worldSky, mapGroundLand, mapGroundPort, homeGround } from './mapArt.js';
import cfiaLogo from './assets/cfia-logo.webp';
import sealLogo from './assets/esencial-cr.webp';
import membersLogo from './assets/colegios.webp';

const app = document.getElementById('app');
const canvas = document.getElementById('gl');
const debug = /[?&]debug=1/.test(location.search) || location.hash === '#debug';
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

const state = {
  screen: 'loading',
  mission: null,
  missionId: 0,
  overlay: null, // 'pause' | 'result' | 'nogl'
  renderer: null,
  glOk: null,
  t0: 0,
};

// ---------- Utilidades ----------
function setUnits() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const u = Math.max(0.8, Math.min(1.45, Math.min(w / 760, h / 400)));
  document.documentElement.style.setProperty('--u', `${u.toFixed(3)}px`);
}

const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:var(--st) var(--sr) var(--sb) var(--sl)';
document.body.appendChild(probe);
function getSafe() {
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
}

const isPortrait = () => window.innerHeight > window.innerWidth;
const reduced = () => store.load().reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyReduced() {
  document.body.classList.toggle('reduced', !!store.load().reducedMotion);
}

function unlockAudio() {
  audio.unlock();
}

function starsHTML(n, cls = 'stars') {
  return `<span class="${cls}" aria-label="${n} de 3 estrellas">${[0, 1, 2].map((i) => icon.star.replace('<svg', `<svg class="${i < n ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.25}s"`)).join('')}</span>`;
}

function soundIcon() {
  return audio.isMuted() ? icon.soundOff : icon.soundOn;
}

function screen(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('section');
    el.id = id;
    el.className = 'screen';
    app.appendChild(el);
  }
  return el;
}

function show(id) {
  app.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  state.screen = id;
  document.body.classList.toggle('gl-on', id === 'm1');
  checkOrientation();
}

// ---------- Inicio ----------
function renderHome() {
  const el = screen('home');
  el.innerHTML = `
    <div class="world">${worldSky}${homeGround}</div>
    <div class="home">
      <div class="home-top"><span class="badge"><b>${T.badgeTop}</b><i>${T.badgeBottom}</i></span>
        <span class="top-r"><button class="icon-btn info" aria-label="${T.credits}">${icon.info}</button><button class="icon-btn snd" aria-label="${T.sound}">${soundIcon()}</button></span></div>
      <div class="home-main">
        <div class="home-copy"><h1>${T.homeTitle}</h1><p>${T.homeSub}</p>
          <button class="btn btn-cta big pulse play">${icon.play}${T.playNow}</button></div>
        <div class="home-koki">${kokiSVG('wave')}</div>
      </div>
      <div class="home-foot"><span class="logo-pill"><img src="${cfiaLogo}" alt="CFIA" width="880" height="202"></span></div>
    </div>`;
  el.querySelector('.play').addEventListener('click', () => {
    unlockAudio();
    audio.sfx.click();
    renderMap();
    show('map');
  });
  el.querySelector('.info').addEventListener('click', () => {
    unlockAudio();
    audio.sfx.click();
    renderCredits();
    show('credits');
  });
  el.querySelector('.snd').addEventListener('click', (e) => toggleSound(e.currentTarget));
}

function toggleSound(btn) {
  unlockAudio();
  audio.setMuted(!audio.isMuted());
  if (btn) {
    btn.innerHTML = soundIcon();
    btn.setAttribute('aria-label', audio.isMuted() ? T.soundOff : T.soundOn);
  }
  audio.sfx.click();
}

// ---------- Mapa de misiones ----------
const MISSIONS = [
  { n: 1, name: () => T.m1Name, goal: () => T.m1Goal, how: () => T.m1How, art: () => mapArt1, ico: () => stIcon1 },
  { n: 2, name: () => T.m2Name, goal: () => T.m2Goal, how: () => T.m2How, art: () => mapArt2, ico: () => stIcon2 },
  { n: 3, name: () => T.m3Name, goal: () => T.m3Goal, how: () => T.m3How, art: () => mapArt3, ico: () => stIcon3 },
];

// Misión sugerida: la primera sin jugar; si todas se jugaron, la primera sin 3 estrellas; 0 si no queda ninguna.
function nextMission(s) {
  for (const m of MISSIONS) if (!s[`m${m.n}`].best) return m.n;
  for (const m of MISSIONS) if (s[`m${m.n}`].stars < 3) return m.n;
  return 0;
}

function renderMap() {
  const el = screen('map');
  const s = store.load();
  const nx = nextMission(s);
  const played = MISSIONS.some((m) => s[`m${m.n}`].best);
  const allPlayed = MISSIONS.every((m) => s[`m${m.n}`].best);
  const flag = !played ? T.flagStart : !allPlayed ? T.flagNext : T.flagMore;
  const total = MISSIONS.reduce((a, m) => a + s[`m${m.n}`].stars, 0);
  const champ = nx === 0;
  const station = (m) => {
    const rec = s[`m${m.n}`];
    const isNext = m.n === nx;
    const koki = isNext || (champ && m.n === 3) ? `<span class="st-koki" aria-hidden="true">${kokiSVG(champ ? 'cheer' : played ? 'thumb' : 'wave')}</span>` : '';
    return `<button class="st st${m.n}${isNext ? ' next' : ''}" data-m="${m.n}" aria-label="${T.mission} ${m.n}: ${m.name()}. ${rec.stars} de 3 estrellas.">
        ${isNext ? `<span class="st-flag">${flag}</span>` : ''}${champ && m.n === 3 ? `<span class="st-flag">${T.champion}</span>` : ''}
        <span class="st-disc">${m.ico()}</span><span class="st-num" aria-hidden="true">${m.n}</span>${koki}
        <span class="st-under"><span class="st-name">${m.name()}</span>${starsHTML(rec.stars, 'stars st-stars')}</span>
      </button>`;
  };
  el.innerHTML = `
    <div class="world">${worldSky}${mapGroundLand}${mapGroundPort}</div>
    <div class="wmap">
      <div class="map-top"><button class="icon-btn back" aria-label="${T.home}">${icon.home}</button><h1>${T.mapTitle}</h1>
        <span class="pill tstars" aria-label="${T.starsTotal}: ${total} de 9">${icon.star}<b>${total}/9</b></span>
        <button class="icon-btn snd" aria-label="${T.sound}">${soundIcon()}</button></div>
      ${MISSIONS.map(station).join('')}
    </div>`;
  el.querySelector('.back').addEventListener('click', () => {
    audio.sfx.click();
    show('home');
  });
  el.querySelector('.snd').addEventListener('click', (e) => toggleSound(e.currentTarget));
  el.querySelectorAll('.st').forEach((b) => b.addEventListener('click', () => openSheet(Number(b.dataset.m))));
}

// Ficha de misión: qué hay que hacer, cómo se juega y un solo botón grande.
function openSheet(n) {
  unlockAudio();
  audio.sfx.click();
  const m = MISSIONS[n - 1];
  const rec = store.load()[`m${n}`];
  state.overlay = 'sheet';
  const el = overlay();
  el.innerHTML = `<div class="modal sheet">
    <button class="icon-btn x" aria-label="${T.close}">${icon.close}</button>
    <div class="sh-art">${m.art()}<span class="sh-num" aria-hidden="true">${n}</span></div>
    <div class="sh-body">
      <span class="sh-tag">${T.mission} ${n}</span>
      <h2>${m.name()}</h2>
      <ul class="sh-list"><li>${icon.flag}<span>${m.goal()}</span></li><li>${icon.hand}<span>${m.how()}</span></li></ul>
      <div class="sh-rec">${starsHTML(rec.stars)}${rec.best ? `<span>${T.best}: <b>${rec.best}</b></span>` : ''}</div>
      <button class="btn btn-primary big go">${icon.play}${T.playNow}</button>
    </div>
  </div>`;
  el.classList.add('on');
  el.onclick = (e) => {
    if (e.target === el && state.overlay === 'sheet') closeSheet();
  };
  el.querySelector('.x').addEventListener('click', closeSheet);
  el.querySelector('.go').addEventListener('click', () => {
    audio.sfx.click();
    startMission(n);
  });
  el.querySelector('.go').focus({ preventScroll: true });
}

function closeSheet() {
  audio.sfx.click();
  closeOverlay();
}

// ---------- Créditos ----------
function renderCredits() {
  const el = screen('credits');
  el.innerHTML = `
    <div class="world">${worldSky}${homeGround}</div>
    <div class="credits-wrap">
      <div class="map-top"><button class="icon-btn back" aria-label="${T.home}">${icon.home}</button><h1>${T.creditsTitle}</h1></div>
      <div class="body"><div class="credits-card">
        <div class="logos"><img src="${cfiaLogo}" alt="CFIA" width="880" height="202"><img class="seal" src="${sealLogo}" alt="Somos esencial Costa Rica" width="257" height="242"></div>
        <p>${T.creditsLine}</p>
        <h3>${T.creditsMembers}</h3>
        <img class="members" src="${membersLogo}" alt="Colegio de Ingenieros Civiles, Colegio de Arquitectos de Costa Rica, CIEMI, Colegio de Ingenieros Topógrafos de Costa Rica y CITEC" width="1263" height="184">
        <p class="proto">${T.creditsProto}</p>
      </div></div>
    </div>`;
  el.querySelector('.back').addEventListener('click', () => {
    audio.sfx.click();
    show('home');
  });
}

// ---------- Misiones ----------
function webglOk() {
  if (state.glOk !== null) return state.glOk;
  try {
    const c = document.createElement('canvas');
    state.glOk = !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch (e) {
    state.glOk = false;
  }
  return state.glOk;
}

function getRenderer() {
  if (!state.renderer) {
    const dpr = window.devicePixelRatio || 1;
    const r = new THREE.WebGLRenderer({ canvas, antialias: dpr < 2, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(dpr, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    state.renderer = r;
  }
  return state.renderer;
}

function missionRoot(id) {
  const el = screen(id);
  el.innerHTML = '';
  return el;
}

function startMission(n) {
  endMission();
  closeOverlay();
  if (n === 1 && !webglOk()) {
    openNoGL();
    return;
  }
  const ctx = {
    root: missionRoot(`m${n}`),
    debug,
    reduced,
    getSafe,
    unlockAudio,
    requestPause: () => openPause(),
    onComplete: (res) => missionComplete(res),
  };
  if (n === 1) ctx.renderer = getRenderer();
  show(`m${n}`);
  state.missionId = n;
  state.t0 = performance.now();
  try {
    state.mission = n === 1 ? new Mission1(ctx) : n === 2 ? new Mission2(ctx) : new Mission3(ctx);
    state.mission.start();
  } catch (err) {
    console.error(err);
    state.mission = null;
    if (n === 1) {
      state.glOk = false;
      openNoGL();
      return;
    }
  }
  send('mission_start', { mission: n });
  checkOrientation();
}

function endMission() {
  if (state.mission) {
    try {
      state.mission.destroy();
    } catch (e) {
      console.error(e);
    }
    state.mission = null;
  }
}

function missionComplete(res) {
  const key = `m${res.mission}`;
  const record = store.saveMission(key, res.points, res.stars);
  const duration = Math.round((performance.now() - state.t0) / 1000);
  send('mission_complete', { mission: res.mission, points: res.points, stars: res.stars, duration });
  openResult(res, record);
}

// ---------- Superposiciones ----------
function overlay() {
  let el = document.getElementById('ov');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ov';
    el.className = 'overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    app.appendChild(el);
  }
  return el;
}

function closeOverlay() {
  const el = document.getElementById('ov');
  if (el) {
    el.classList.remove('on');
    el.innerHTML = '';
  }
  state.overlay = null;
}

function openPause() {
  if (!state.mission || state.overlay === 'result') return;
  state.mission.pause();
  audio.suspend();
  state.overlay = 'pause';
  const s = store.load();
  const el = overlay();
  el.onclick = null;
  const tgl = (cls, on, ic, label) => `<button class="tgl ${cls}" aria-pressed="${on}"><span class="ti">${ic}</span><span>${label}</span></button>`;
  el.innerHTML = `<div class="modal pz">
    <h2>${T.paused}</h2>
    <button class="btn btn-primary big resume">${icon.play}${T.resume}</button>
    <div class="row"><button class="btn btn-white restart">${icon.restart}${T.restart}</button><button class="btn btn-white exit">${icon.map}${T.map}</button></div>
    <div class="tgls">${tgl('snd', !audio.isMuted(), soundIcon(), T.sound)}${tgl('mus', audio.isMusicOn(), icon.music, T.music)}${tgl('mot', !!s.reducedMotion, icon.motion, T.reducedMotion)}</div>
  </div>`;
  el.classList.add('on');
  el.querySelector('.resume').addEventListener('click', resumeMission);
  el.querySelector('.snd').addEventListener('click', (e) => {
    toggleSound(null);
    const b = e.currentTarget;
    b.setAttribute('aria-pressed', String(!audio.isMuted()));
    b.querySelector('.ti').innerHTML = soundIcon();
  });
  el.querySelector('.mus').addEventListener('click', (e) => {
    audio.setMusic(!audio.isMusicOn());
    e.currentTarget.setAttribute('aria-pressed', String(audio.isMusicOn()));
  });
  el.querySelector('.mot').addEventListener('click', (e) => {
    const v = !store.load().reducedMotion;
    store.save({ reducedMotion: v });
    applyReduced();
    e.currentTarget.setAttribute('aria-pressed', String(v));
  });
  el.querySelector('.restart').addEventListener('click', () => {
    audio.resume();
    startMission(state.missionId);
  });
  el.querySelector('.exit').addEventListener('click', () => exitToMap());
  el.querySelector('.resume').focus({ preventScroll: true });
}

function resumeMission() {
  if (isPortrait()) return;
  unlockAudio();
  audio.resume();
  closeOverlay();
  if (state.mission) state.mission.resume();
}

function exitToMap() {
  audio.resume();
  endMission();
  closeOverlay();
  renderMap();
  show('map');
  send('game_exit', { to: 'map' });
}

function openResult(res, record) {
  state.overlay = 'result';
  const el = overlay();
  el.onclick = null;
  const detail =
    res.mission === 1
      ? `<div><b>${fmtTime(res.time)}</b><span>${T.resultTime}</span></div>`
      : `<div><b>${Math.round(res.accuracy * 100)} %</b><span>${T.resultAccuracy}</span></div>`;
  el.innerHTML = `<div class="modal">
    <h2>${T.resultTitle}</h2>
    <div class="result-stars">${[0, 1, 2].map((i) => icon.star.replace('<svg', `<svg class="${i < res.stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.3}s"`)).join('')}</div>
    ${record ? `<span class="record">${T.newRecord}</span>` : ''}
    <div class="result-grid"><div><b>${res.points}</b><span>${T.resultPoints}</span></div>${detail}</div>
    <p class="result-msg">${res.mission === 1 ? T.m1Finale : T.resultMsg}</p>
    <div class="row">${res.mission < 3 ? `<button class="icon-btn mapb" aria-label="${T.map}">${icon.map}</button>` : ''}<button class="btn btn-white again">${icon.restart}${T.again}</button>
    ${res.mission < 3 ? `<button class="btn btn-primary next">${T.next}${icon.next}</button>` : `<button class="btn btn-primary mapb">${icon.map}${T.map}</button>`}</div>
  </div>`;
  el.classList.add('on');
  for (let i = 0; i < res.stars; i++) setTimeout(() => audio.sfx.star(i), 250 + i * 300);
  el.querySelector('.again').addEventListener('click', () => startMission(res.mission));
  const nx = el.querySelector('.next');
  if (nx) nx.addEventListener('click', () => startMission(res.mission + 1));
  const mp = el.querySelector('.mapb');
  if (mp) mp.addEventListener('click', () => exitToMap());
}

function openNoGL() {
  state.overlay = 'nogl';
  const el = overlay();
  el.onclick = null;
  el.innerHTML = `<div class="modal"><h2>${T.m1Name}</h2><p class="result-msg">${T.noGL}</p>
    <div class="row"><button class="btn btn-white mapb">${icon.map}${T.map}</button><button class="btn btn-primary m2b">${T.goM2}</button></div></div>`;
  el.classList.add('on');
  el.querySelector('.mapb').addEventListener('click', () => {
    closeOverlay();
    renderMap();
    show('map');
  });
  el.querySelector('.m2b').addEventListener('click', () => startMission(2));
}

// ---------- Orientación ----------
function rotateEl() {
  let el = document.getElementById('rotate');
  if (!el) {
    el = document.createElement('section');
    el.id = 'rotate';
    el.innerHTML = `<div class="in"><div class="k">${kokiSVG('wave')}</div><div class="ph">${icon.phone}</div><p>${T.rotate}</p></div>`;
    app.appendChild(el);
  }
  return el;
}

function checkOrientation() {
  const inMission = /^m[123]$/.test(state.screen);
  const show = inMission && isPortrait();
  const el = rotateEl();
  el.style.display = show ? 'grid' : 'none';
  if (show && state.mission && state.overlay !== 'pause' && state.overlay !== 'result') openPause();
}

// ---------- API para la app nativa ----------
window.CFIAGame = {
  pause() {
    if (state.mission && !state.overlay) openPause();
  },
  resume() {
    if (state.overlay === 'pause') resumeMission();
  },
  mute(m) {
    audio.setMuted(!!m);
  },
  handleBack() {
    if (state.overlay === 'sheet') {
      closeOverlay();
      return true;
    }
    if (state.overlay === 'pause') {
      resumeMission();
      return true;
    }
    if (state.overlay === 'result' || state.overlay === 'nogl') {
      exitToMap();
      return true;
    }
    if (state.mission) {
      openPause();
      return true;
    }
    if (state.screen === 'map' || state.screen === 'credits') {
      show('home');
      return true;
    }
    return false;
  },
  getState() {
    return { screen: state.screen, overlay: state.overlay, muted: audio.isMuted(), mission: state.mission ? state.mission.getState() : null, progress: { m1: store.load().m1, m2: store.load().m2, m3: store.load().m3 } };
  },
};

// ---------- Eventos globales ----------
window.addEventListener('resize', () => {
  setUnits();
  checkOrientation();
});
window.addEventListener('orientationchange', () => setTimeout(() => {
  setUnits();
  checkOrientation();
}, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', setUnits);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (state.mission && !state.overlay) openPause();
    audio.suspend();
  } else if (!state.mission) audio.resume();
});
window.addEventListener('pagehide', () => {
  if (state.mission && !state.overlay) openPause();
  audio.suspend();
});
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('pointerup', unlockAudio, { passive: true });
window.addEventListener('touchend', unlockAudio, { passive: true });
window.addEventListener('click', unlockAudio, { passive: true });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.overlay === 'pause') resumeMission();
  else if (e.key === 'Escape' && state.overlay === 'sheet') closeSheet();
});
// Evita el menú contextual y el zoom por gesto en iOS
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

// ---------- Arranque ----------
function boot() {
  setUnits();
  applyReduced();
  renderHome();
  const go = () => {
    show('home');
    send('game_ready', { version: '1.0.0-prototipo' });
  };
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(go);
  else go();
}
boot();
