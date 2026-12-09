// Misión 2 — Clasifica los residuos. Interfaz 2D en HTML/SVG: arrastrar, tocar o usar el teclado.
import { MISSION2 as C, COLORS } from '../config.js';
import { T } from '../i18n.js';
import { icon, wasteArt } from '../icons.js';
import { kokiSVG } from '../koki2d.js';
import { citySVG, binSVG } from '../scenery.js';
import { WASTES, CATEGORIES, BIN_SENTENCE } from '../data/wastes.js';
import { sfx } from '../audio.js';

const BIN_COLOR = { papel: COLORS.binPapel, plastico: COLORS.binPlastico, vidrio: COLORS.binVidrio, organico: COLORS.binOrganico };
const BIN_LABEL_HTML = { papel: 'PAPEL Y<br>CARTÓN', plastico: 'PLÁSTICO', vidrio: 'VIDRIO', organico: 'ORGÁNICO' };
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// 4 rondas de 6: cada ronda tiene al menos un residuo de cada contenedor y ninguno se repite.
function buildRounds() {
  const byCat = {};
  for (const c of CATEGORIES) {
    const list = WASTES.filter((w) => w.cat === c);
    byCat[c] = c === 'papel' ? [list[0], ...shuffle(list.slice(1))] : shuffle(list);
  }
  const rounds = [];
  const extra = [];
  for (let r = 0; r < C.rounds; r++) rounds.push(CATEGORIES.map((c) => byCat[c][r]));
  for (const c of CATEGORIES) extra.push(...byCat[c].slice(C.rounds));
  const ex = shuffle(extra);
  for (let r = 0; r < C.rounds; r++) {
    rounds[r].push(...ex.slice(r * 2, r * 2 + 2));
    if (r === 0) {
      const first = rounds[0][0];
      rounds[0] = [first, ...shuffle(rounds[0].slice(1))];
    } else rounds[r] = shuffle(rounds[r]);
  }
  return rounds.map((round) => round.map((w) => ({ ...w, attempts: 0, hinted: false })));
}

export class Mission2 {
  constructor(ctx) {
    this.ctx = ctx;
    this.paused = false;
    this.points = 0;
    this.shownPoints = 0;
    this.streak = 0;
    this.firstTry = 0;
    this.total = 0;
    this.round = 0;
    this.sel = null;
    this.drag = null;
    this.busy = false;
    this.timers = [];
  }

  start() {
    this.rounds = buildRounds();
    this.total = this.rounds.flat().length;
    this._build();
    this._bind();
    this._startRound(0);
  }

  _build() {
    const root = document.createElement('div');
    root.className = 'm2';
    root.innerHTML = `
      <div class="m2-bg"><div class="city">${citySVG}</div><div class="floor"></div></div>
      <header class="m2-head">
        <button class="icon-btn sq m2home" aria-label="${T.paused}">${icon.home}</button>
        <span class="badge flat"><b>${T.badgeTop}</b><i>${T.badgeBottom}</i></span>
        <div class="m2-koki">${kokiSVG('thumb')}</div>
        <div class="bubble" aria-live="polite"><b class="bt">${T.m2Title}</b><span class="bs">${T.m2Help}</span></div>
        <div class="spacer"></div>
        <div class="pill pts">${icon.star}<span class="lbl"><small>${T.points}</small><b class="pv">0</b></span></div>
        <div class="pill prog"><span class="lbl"><small>${T.progress}:</small></span><span class="dots">${'<i></i>'.repeat(C.rounds)}</span><b class="pr">0/${C.rounds}</b></div>
        <button class="icon-btn sq pause" aria-label="${T.paused}">${icon.pause}</button>
      </header>
      <div class="m2-stage">
        <div class="cheer-bubble"><b>${T.m2Cheer}</b><span>${T.m2CheerSub}</span></div>
        <div class="bins">${CATEGORIES.map((c) => `<button class="bin" data-cat="${c}" aria-label="${BIN_SENTENCE[c]}">${binSVG(BIN_COLOR[c], inner(icon.recycle))}<span class="tagl">${BIN_LABEL_HTML[c]}</span></button>`).join('')}</div>
      </div>
      <div class="m2-tray" role="group" aria-label="Residuos"></div>
      <button class="hint-btn" aria-label="${T.hint}">${icon.bulb}<span>${T.hint}</span><span class="n">${C.hintsPerRound}</span></button>
      <svg class="guide" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path class="h" d="M0 0L10 5L0 10z"/></marker></defs><path class="l" d="" marker-end="url(#ah)"/></svg>`;
    this.ctx.root.appendChild(root);
    this.root = root;
    const $ = (s) => root.querySelector(s);
    this.el = {
      tray: $('.m2-tray'), bubbleT: $('.bt'), bubbleS: $('.bs'), pv: $('.pv'), pr: $('.pr'), dots: [...root.querySelectorAll('.dots i')],
      koki: $('.m2-koki svg'), hint: $('.hint-btn'), hintN: $('.hint-btn .n'), guide: $('.guide'), guideL: $('.guide path.l'),
      pause: $('.pause'), home: $('.m2home'), pts: $('.pill.pts'),
    };
    this.bins = {};
    root.querySelectorAll('.bin').forEach((b) => (this.bins[b.dataset.cat] = b));
  }

  _bind() {
    this.h = {
      down: (e) => this._down(e),
      move: (e) => this._move(e),
      up: (e) => this._up(e),
      keyCard: (e) => {
        const card = e.target.closest('.card');
        if (!card || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        this._select(card);
      },
      binClick: (e) => {
        const bin = e.currentTarget;
        if (this.paused || this.busy) return;
        if (!this.sel) {
          this._say(T.m2Title, T.m2Help);
          return;
        }
        this._evaluate(this.sel, bin.dataset.cat, null);
      },
      hint: () => this._hint(),
      pause: () => this.ctx.requestPause(),
      resize: () => this._layoutGuide(),
    };
    this.el.tray.addEventListener('pointerdown', this.h.down);
    this.el.tray.addEventListener('keydown', this.h.keyCard);
    window.addEventListener('pointermove', this.h.move, { passive: false });
    window.addEventListener('pointerup', this.h.up);
    window.addEventListener('pointercancel', this.h.up);
    Object.values(this.bins).forEach((b) => b.addEventListener('click', this.h.binClick));
    this.el.hint.addEventListener('click', this.h.hint);
    this.el.pause.addEventListener('click', this.h.pause);
    this.el.home.addEventListener('click', this.h.pause);
    window.addEventListener('resize', this.h.resize);
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
  }

  // ---------- Rondas ----------
  _startRound(r) {
    this.round = r;
    this.hints = C.hintsPerRound;
    this._updateHint();
    this.items = this.rounds[r];
    this.remaining = this.items.length;
    this.el.tray.innerHTML = this.items
      .map((w, i) => `<button class="card in" data-i="${i}" aria-label="${w.name}" style="animation-delay:${i * 60}ms">${wasteArt[w.id]}</button>`)
      .join('');
    this.cards = [...this.el.tray.querySelectorAll('.card')];
    this.cards.forEach((c, i) => (c._item = this.items[i]));
    this.el.pr.textContent = `${r}/${C.rounds}`;
    this._say(T.m2Title, T.m2Help);
    if (r === 0) {
      this.cards[0].classList.add('tut');
      this.tutorial = true;
      this._later(() => this._layoutGuide(), 450);
    }
  }

  _roundDone() {
    const r = this.round;
    this.el.dots[r].classList.add('done');
    this.el.dots[r].innerHTML = icon.check;
    this.el.pr.textContent = `${r + 1}/${C.rounds}`;
    sfx.star(r);
    this._say(T.roundDone(r + 1, C.rounds), T.m2CheerSub);
    this._pose('cheer', 1400);
    this.busy = true;
    this._later(() => {
      this.busy = false;
      if (r + 1 < C.rounds) this._startRound(r + 1);
      else this._finish();
    }, 1300);
  }

  _finish() {
    const acc = this.firstTry / this.total;
    const stars = acc >= 1 ? 3 : acc >= 0.75 ? 2 : acc >= 0.5 ? 1 : 0;
    sfx.win();
    this.ctx.onComplete({ mission: 2, points: this.points, stars, accuracy: acc });
  }

  // ---------- Interacción ----------
  _down(e) {
    const card = e.target.closest('.card');
    if (!card || this.paused || this.busy || card.classList.contains('gone')) return;
    e.preventDefault();
    this.ctx.unlockAudio();
    this.drag = { card, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
  }

  _move(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    e.preventDefault();
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) {
      d.moved = true;
      this._hideGuide();
      this._clearSel();
      d.card.classList.add('lift');
      this.ghost = this._makeGhost(d.card, e.clientX, e.clientY);
      this.binRects = Object.entries(this.bins).map(([cat, el]) => ({ cat, el, r: el.getBoundingClientRect() }));
      this._say(T.ask(d.card._item.name), '');
    }
    if (d.moved) {
      this._placeGhost(e.clientX, e.clientY);
      const over = this._binAt(e.clientX, e.clientY);
      for (const b of this.binRects) b.el.classList.toggle('over', b === over);
    }
  }

  _up(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    if (!d.moved) {
      this._select(d.card);
      return;
    }
    const over = this._binAt(e.clientX, e.clientY);
    for (const b of this.binRects) b.el.classList.remove('over');
    if (over) this._evaluate(d.card, over.cat, this.ghost);
    else this._returnGhost(d.card, this.ghost);
    this.ghost = null;
  }

  _binAt(x, y) {
    const pad = 14;
    return (this.binRects || []).find((b) => x >= b.r.left - pad && x <= b.r.right + pad && y >= b.r.top - pad * 2 && y <= b.r.bottom + pad) || null;
  }

  _select(card) {
    if (this.paused || this.busy || card.classList.contains('gone')) return;
    this.ctx.unlockAudio();
    this._hideGuide();
    if (this.sel === card) {
      this._clearSel();
      return;
    }
    this._clearSel();
    this.sel = card;
    card.classList.add('sel');
    Object.values(this.bins).forEach((b) => b.classList.add('target'));
    this._say(T.ask(card._item.name), '');
    sfx.click();
  }

  _clearSel() {
    if (this.sel) this.sel.classList.remove('sel');
    this.sel = null;
    Object.values(this.bins).forEach((b) => b.classList.remove('target'));
  }

  _makeGhost(card, x, y) {
    const g = document.createElement('div');
    g.className = 'ghost';
    g.innerHTML = card.innerHTML;
    document.body.appendChild(g);
    g._x = x;
    g._y = y;
    g.style.transform = `translate(${x}px, ${y}px)`;
    return g;
  }

  _placeGhost(x, y) {
    if (!this.ghost) return;
    this.ghost._x = x;
    this.ghost._y = y;
    this.ghost.style.transform = `translate(${x}px, ${y}px) rotate(-6deg)`;
  }

  _returnGhost(card, ghost) {
    const r = card.getBoundingClientRect();
    if (ghost) {
      ghost.classList.add('fly');
      ghost.style.transform = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px)`;
      this._later(() => {
        ghost.remove();
        card.classList.remove('lift');
      }, 300);
    } else card.classList.remove('lift');
  }

  _evaluate(card, cat, ghost) {
    const item = card._item;
    const bin = this.bins[cat];
    this._clearSel();
    this._hideGuide();
    if (item.cat === cat) {
      if (item.attempts === 0 && !item.hinted) this.firstTry++;
      this.streak++;
      let gain = C.pointsCorrect;
      if (this.streak % C.streakEvery === 0) gain += C.pointsStreak;
      this._addPoints(gain);
      const br = bin.getBoundingClientRect();
      let g = ghost;
      if (!g) {
        const cr = card.getBoundingClientRect();
        g = this._makeGhost(card, cr.left + cr.width / 2, cr.top + cr.height / 2);
      }
      card.classList.add('gone');
      requestAnimationFrame(() => {
        g.classList.add('fly');
        g.style.transform = `translate(${br.left + br.width / 2}px, ${br.top + br.height * 0.22}px) scale(.25)`;
        g.style.opacity = '0';
      });
      this._later(() => g.remove(), 340);
      bin.classList.add('open');
      this._later(() => bin.classList.remove('open'), 650);
      sfx.correct();
      this._pose('cheer', 1100);
      this._say(T.right(item.name, BIN_SENTENCE[cat]), this.streak % C.streakEvery === 0 ? `+${C.pointsCorrect + C.pointsStreak} · ¡Racha de ${this.streak}!` : `+${C.pointsCorrect}`);
      this._float(`+${gain}`, br.left + br.width / 2, br.top);
      this.remaining--;
      if (this.remaining === 0) this._later(() => this._roundDone(), 500);
    } else {
      item.attempts++;
      this.streak = 0;
      if (ghost) this._returnGhost(card, ghost);
      bin.classList.remove('shake');
      void bin.offsetWidth;
      bin.classList.add('shake');
      this._later(() => bin.classList.remove('shake'), 450);
      sfx.wrong();
      this._pose('think', 1500);
      this._say(T.wrong(item.name, BIN_SENTENCE[cat]), '');
    }
  }

  _hint() {
    if (this.paused || this.busy) return;
    this.ctx.unlockAudio();
    if (this.hints <= 0) {
      this._say(T.noHints, '');
      return;
    }
    const card = this.sel || this.cards.find((c) => !c.classList.contains('gone'));
    if (!card) return;
    this.hints--;
    this._updateHint();
    card._item.hinted = true;
    if (this.sel !== card) this._select(card);
    const bin = this.bins[card._item.cat];
    bin.classList.remove('hint');
    void bin.offsetWidth;
    bin.classList.add('hint');
    this._later(() => bin.classList.remove('hint'), 2200);
    this._say(T.hintMsg(card._item.name, BIN_SENTENCE[card._item.cat]), '');
    sfx.click();
  }

  _updateHint() {
    this.el.hintN.textContent = String(this.hints);
    this.el.hint.disabled = this.hints <= 0;
  }

  // ---------- Presentación ----------
  _say(title, sub) {
    this.el.bubbleT.textContent = title;
    this.el.bubbleS.textContent = sub;
    this.el.bubbleS.style.display = sub ? '' : 'none';
  }

  _pose(p, ms) {
    this.el.koki.dataset.pose = p;
    clearTimeout(this.poseT);
    this.poseT = setTimeout(() => {
      if (this.el && this.el.koki) this.el.koki.dataset.pose = 'thumb';
    }, ms);
  }

  _addPoints(n) {
    const from = this.points;
    this.points += n;
    const to = this.points;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 420);
      this.el.pv.textContent = String(Math.round(from + (to - from) * p));
      if (p < 1 && !this.destroyed) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    this.el.pts.classList.remove('pop');
    void this.el.pts.offsetWidth;
    this.el.pts.classList.add('pop');
  }

  _float(text, x, y) {
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = text;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    this.root.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  _layoutGuide() {
    if (!this.tutorial || !this.cards || !this.cards[0]) return;
    const card = this.cards[0];
    const bin = this.bins[card._item.cat];
    const rr = this.root.getBoundingClientRect();
    const a = card.getBoundingClientRect();
    const b = bin.getBoundingClientRect();
    const x1 = a.left + a.width * 0.78 - rr.left;
    const y1 = a.top - 6 - rr.top;
    const x2 = b.left + b.width * 0.5 - rr.left;
    const y2 = b.top + b.height * 0.12 - rr.top;
    const lift = Math.max(40, (y1 - y2) * 0.75);
    this.el.guideL.setAttribute('d', `M${x1} ${y1}C${x1 + 40} ${y1 - lift} ${x2 - 60} ${y2 - 50} ${x2 - 12} ${y2}`);
    this.el.guide.style.display = '';
  }

  _hideGuide() {
    if (!this.tutorial) return;
    this.tutorial = false;
    this.el.guide.style.display = 'none';
    if (this.cards[0]) this.cards[0].classList.remove('tut');
  }

  // ---------- Ciclo de vida ----------
  pause() {
    this.paused = true;
    if (this.drag) {
      const d = this.drag;
      this.drag = null;
      if (d.moved) this._returnGhost(d.card, this.ghost);
      this.ghost = null;
      if (this.binRects) for (const b of this.binRects) b.el.classList.remove('over');
    }
  }

  resume() {
    this.paused = false;
  }

  getState() {
    return { mission: 2, points: this.points, round: this.round + 1 };
  }

  destroy() {
    this.destroyed = true;
    this.timers.forEach(clearTimeout);
    clearTimeout(this.poseT);
    this.el.tray.removeEventListener('pointerdown', this.h.down);
    this.el.tray.removeEventListener('keydown', this.h.keyCard);
    window.removeEventListener('pointermove', this.h.move);
    window.removeEventListener('pointerup', this.h.up);
    window.removeEventListener('pointercancel', this.h.up);
    window.removeEventListener('resize', this.h.resize);
    document.querySelectorAll('.ghost').forEach((g) => g.remove());
    this.root.remove();
  }
}
