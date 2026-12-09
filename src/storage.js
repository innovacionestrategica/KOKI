// Guardado local. Algunas WebView desactivan localStorage: todo va en try/catch con respaldo en memoria.
import { STORAGE_KEY } from './config.js';

const defaults = () => ({
  muted: false,
  music: true,
  reducedMotion: false,
  m1: { stars: 0, best: 0 },
  m2: { stars: 0, best: 0 },
  m3: { stars: 0, best: 0 },
});

let memory = null;

export function load() {
  if (memory) return memory;
  let data = defaults();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      data = { ...data, ...parsed, m1: { ...data.m1, ...(parsed.m1 || {}) }, m2: { ...data.m2, ...(parsed.m2 || {}) }, m3: { ...data.m3, ...(parsed.m3 || {}) } };
    }
  } catch (e) {
    /* sin almacenamiento: seguimos en memoria */
  }
  memory = data;
  return memory;
}

export function save(patch) {
  memory = { ...load(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch (e) {
    /* ignorar */
  }
  return memory;
}

// Guarda el resultado de una misión y devuelve si es récord.
export function saveMission(key, points, stars) {
  const cur = load()[key];
  const record = points > cur.best;
  save({ [key]: { best: Math.max(cur.best, points), stars: Math.max(cur.stars, stars) } });
  return record;
}
