// Efectos de sonido sintetizados con Web Audio: no hay archivos de audio.
// iOS exige crear o reanudar el contexto dentro de un gesto del usuario: unlock() se llama en el primer toque.
import { load, save } from './storage.js';

let ctx = null;
let master = null;
let musicBus = null;
let muted = load().muted;
let musicOn = load().music !== false;
let rainNode = null;
let held = false; // true mientras el juego está en pausa: ningún toque reanuda el audio

export function unlock() {
  try {
    // iPhone: con «playback» el juego suena aunque el interruptor de silencio esté activado (Safari 17+).
    // TODO CFIA: decidir si el juego debe respetar el modo silencio; en la app nativa lo define AVAudioSession.
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
  } catch (e) {
    /* no disponible */
  }
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.42;
      musicBus.connect(master);
    }
    if (!held && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (musicOn) startMusic();
  } catch (e) {
    ctx = null;
  }
}

// ---------- Música de fondo ----------
// Bucle alegre de 8 compases (Do mayor, I–vi–IV–V) sintetizado: melodía, bajo, bombo suave y platillo.
const BPM = 112;
const STEP = 60 / BPM / 2; // corcheas
const MEL = [
  [67, 64, 67, 72, 0, 76, 74, 72],
  [69, 72, 76, 72, 0, 71, 69, 67],
  [65, 69, 72, 69, 0, 72, 74, 76],
  [74, 71, 67, 71, 74, 0, 79, 0],
  [72, 0, 76, 79, 76, 72, 0, 67],
  [69, 0, 72, 76, 79, 76, 72, 0],
  [65, 69, 72, 77, 76, 74, 72, 69],
  [71, 74, 79, 0, 74, 71, 67, 0],
];
const BASS = [
  [48, 43, 48, 43],
  [45, 52, 45, 52],
  [41, 48, 41, 48],
  [43, 50, 43, 47],
];
let musicTimer = null;
let nextT = 0;
let stepI = 0;
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function mTone(freq, t, dur, type, vol) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(musicBus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function mKick(t) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.22, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g);
  g.connect(musicBus);
  o.start(t);
  o.stop(t + 0.18);
}

function mHat(t) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 7000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(f);
  f.connect(g);
  g.connect(musicBus);
  src.start(t, Math.random());
  src.stop(t + 0.06);
}

function playStep(i, t) {
  const bar = Math.floor(i / 8) % 8;
  const e = i % 8;
  const n = MEL[bar][e];
  if (n) mTone(midi(n), t, STEP * 0.95, 'triangle', 0.1);
  if (e % 2 === 0) mTone(midi(BASS[bar % 4][e / 2]), t, STEP * 1.8, 'sine', 0.2);
  if (e === 0 || e === 4) mKick(t);
  if (e % 2 === 1) mHat(t);
}

function schedule() {
  if (!ctx || ctx.state !== 'running' || muted) return;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
  while (nextT < ctx.currentTime + 0.35) {
    playStep(stepI, nextT);
    nextT += STEP;
    stepI = (stepI + 1) % 64;
  }
}

function startMusic() {
  if (!ctx || musicTimer) return;
  nextT = ctx.currentTime + 0.1;
  musicTimer = setInterval(schedule, 100);
  if (musicBus) musicBus.gain.setTargetAtTime(0.42, ctx.currentTime, 0.1);
}

function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  if (musicBus && ctx) musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
}

export function isMusicOn() {
  return musicOn;
}

export function setMusic(on) {
  musicOn = !!on;
  save({ music: musicOn });
  if (musicOn) startMusic();
  else stopMusic();
}

// Baja la música mientras suena algo importante (por ejemplo, la lluvia final).
export function duckMusic(on) {
  if (musicBus && ctx) musicBus.gain.setTargetAtTime(on ? 0.18 : musicOn ? 0.42 : 0.0001, ctx.currentTime, 0.3);
}

export function isMuted() {
  return muted;
}

export function setMuted(m) {
  muted = !!m;
  save({ muted });
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.02);
}

export function suspend() {
  held = true;
  if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
}

export function resume() {
  held = false;
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, delay = 0, attack = 0.005 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let noiseBuf = null;
function noiseBuffer() {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function noise(dur, { freq = 1200, q = 0.8, vol = 0.25, sweep = 0, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(freq, t);
  if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), t + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t);
  src.stop(t + dur + 0.05);
}

export const sfx = {
  click: () => tone(660, 0.07, { type: 'triangle', vol: 0.18 }),
  pickup: () => {
    tone(520, 0.09, { type: 'triangle', vol: 0.25 });
    tone(780, 0.12, { type: 'triangle', vol: 0.25, delay: 0.07 });
  },
  correct: () => {
    tone(523, 0.1, { type: 'triangle', vol: 0.25 });
    tone(659, 0.1, { type: 'triangle', vol: 0.25, delay: 0.08 });
    tone(784, 0.18, { type: 'triangle', vol: 0.28, delay: 0.16 });
  },
  wrong: () => {
    tone(260, 0.16, { type: 'sine', vol: 0.25, slide: -80 });
    tone(200, 0.2, { type: 'sine', vol: 0.2, delay: 0.12, slide: -50 });
  },
  drainTick: () => noise(0.12, { freq: 900, vol: 0.12 }),
  drain: () => {
    noise(0.9, { freq: 400, sweep: 1600, vol: 0.3, q: 0.6 });
    tone(330, 0.15, { type: 'triangle', vol: 0.2, delay: 0.5 });
    tone(494, 0.22, { type: 'triangle', vol: 0.22, delay: 0.62 });
  },
  star: (i = 0) => tone(880 + i * 220, 0.22, { type: 'triangle', vol: 0.25, delay: 0 }),
  win: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.26, delay: i * 0.11 }));
  },
  bump: () => tone(140, 0.08, { type: 'sine', vol: 0.15 }),
};

export function rain(on) {
  if (!ctx) return;
  if (on && !rainNode && !muted) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.8);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start();
    rainNode = { src, g };
  } else if (!on && rainNode) {
    const { src, g } = rainNode;
    rainNode = null;
    try {
      g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      src.stop(ctx.currentTime + 0.8);
    } catch (e) {
      /* ignorar */
    }
  }
}
