// Efectos de sonido sintetizados con Web Audio: no hay archivos de audio.
// iOS exige crear o reanudar el contexto dentro de un gesto del usuario: unlock() se llama en el primer toque.
import { load, save } from './storage.js';

let ctx = null;
let master = null;
let muted = load().muted;
let rainNode = null;

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (e) {
    ctx = null;
  }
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
  if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
}

export function resume() {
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
