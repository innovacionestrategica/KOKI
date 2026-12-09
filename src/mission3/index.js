// Misión 3 — Trivia de KOKI. 10 preguntas de 4 respuestas, según el mockup de la trivia.
// Acierto al primer intento: 100 puntos; al segundo: 50. Tras dos errores se muestra la respuesta correcta.
import { MISSION3 as C } from '../config.js';
import { T } from '../i18n.js';
import { icon } from '../icons.js';
import { kokiSVG } from '../koki2d.js';
import { QUIZ } from '../data/quiz.js';
import { optionArt, cityStrip } from './art.js';
import { sfx } from '../audio.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const highlight = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const spark = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M5 25l8-6M3 14h10M11 3l5 9" stroke="#FCB429" stroke-width="3.2" stroke-linecap="round"/></svg>`;

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export class Mission3 {
  constructor(ctx) {
    this.ctx = ctx;
    this.paused = false;
    this.points = 0;
    this.firstTry = 0;
    this.i = 0;
    this.tries = 0;
    this.answered = false;
    this.timers = [];
  }

  start() {
    this.qs = QUIZ.map((q) => ({ ...q, options: shuffle(q.options) }));
    this.n = this.qs.length;
    this._build();
    this._bind();
    this._show(0);
    this._say(T.qIntro);
  }

  _build() {
    const root = document.createElement('div');
    root.className = 'm3';
    root.innerHTML = `
      <div class="m3-bg"><div class="m3-city">${cityStrip}</div></div>
      <div class="m3-top">
        <span class="badge flat"><b>${T.badgeTop}</b><i>${T.badgeBottom}</i></span>
        <div class="qprog"><b class="qn"></b><span class="qdots">${'<i></i>'.repeat(this.n)}</span></div>
        <div class="pill score">${icon.star}<span class="lbl"><small>${T.score}</small><b class="sv">0</b></span></div>
        <button class="icon-btn sq pause" aria-label="${T.paused}">${icon.pause}</button>
      </div>
      <div class="m3-main">
        <div class="m3-left"><div class="m3-say" aria-live="polite"></div><div class="m3-plat"></div><div class="m3-koki">${kokiSVG('thumb')}</div></div>
        <section class="qcard" aria-live="polite">
          <span class="spk l">${spark}</span><span class="spk r">${spark}</span>
          <h2 class="qt"></h2>
          <div class="opts" role="group"></div>
          <button class="btn btn-primary next" hidden>${T.nextQ}</button>
        </section>
      </div>`;
    this.ctx.root.appendChild(root);
    this.root = root;
    const $ = (s) => root.querySelector(s);
    this.el = {
      qn: $('.qn'), dots: [...root.querySelectorAll('.qdots i')], sv: $('.sv'), score: $('.pill.score'), pause: $('.pause'),
      say: $('.m3-say'), koki: $('.m3-koki svg'), qt: $('.qt'), opts: $('.opts'), next: $('.next'),
    };
  }

  _bind() {
    this.h = {
      opt: (e) => {
        const b = e.target.closest('.opt');
        if (b) this._answer(Number(b.dataset.k));
      },
      next: () => this._next(),
      pause: () => this.ctx.requestPause(),
      key: (e) => {
        if (this.paused) return;
        if (/^[1-4]$/.test(e.key)) this._answer(Number(e.key) - 1);
        else if ((e.key === 'Enter' || e.key === 'ArrowRight') && this.answered && document.activeElement !== this.el.next) this._next();
        else if (e.key === 'Escape' || e.key === 'p') this.ctx.requestPause();
      },
    };
    this.el.opts.addEventListener('click', this.h.opt);
    this.el.next.addEventListener('click', this.h.next);
    this.el.pause.addEventListener('click', this.h.pause);
    window.addEventListener('keydown', this.h.key);
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
  }

  _show(i) {
    this.i = i;
    this.tries = 0;
    this.answered = false;
    const q = this.qs[i];
    this.el.qn.textContent = T.qOf(i + 1, this.n);
    this.el.dots.forEach((d, k) => {
      d.className = k < i ? 'done' : k === i ? 'cur' : '';
    });
    this.el.qt.innerHTML = highlight(q.q);
    this.el.opts.innerHTML = q.options
      .map((o, k) => `<button class="opt in" data-k="${k}" style="animation-delay:${k * 70}ms" aria-label="${k + 1}. ${esc(o.t)}"><span class="oi">${optionArt(o.icon)}</span><span class="ot">${esc(o.t)}</span><span class="mark" aria-hidden="true"></span></button>`)
      .join('');
    this.btns = [...this.el.opts.querySelectorAll('.opt')];
    this.el.next.hidden = true;
    this.el.next.textContent = i + 1 < this.n ? T.nextQ : T.seeResult;
    this.el.koki.dataset.pose = 'thumb';
  }

  _answer(k) {
    if (this.paused || this.answered) return;
    const q = this.qs[this.i];
    const o = q.options[k];
    const btn = this.btns[k];
    if (!o || !btn || btn.disabled) return;
    this.ctx.unlockAudio();
    if (o.ok) {
      this.answered = true;
      const gain = this.tries === 0 ? C.pointsFirst : C.pointsSecond;
      if (this.tries === 0) this.firstTry++;
      this._addPoints(gain);
      btn.classList.add('ok');
      btn.querySelector('.mark').innerHTML = icon.check;
      this._lock(btn);
      sfx.correct();
      this.el.koki.dataset.pose = 'cheer';
      this._say(`${T.qRight} ${q.why}`, 'ok');
      this._float(`+${gain}`, btn);
      this._showNext();
    } else {
      this.tries++;
      btn.classList.add('bad');
      btn.disabled = true;
      btn.querySelector('.mark').innerHTML = icon.close;
      sfx.wrong();
      this.el.koki.dataset.pose = 'think';
      if (this.tries >= 2) {
        this.answered = true;
        const ci = q.options.findIndex((x) => x.ok);
        const cb = this.btns[ci];
        cb.classList.add('ok', 'reveal');
        cb.querySelector('.mark').innerHTML = icon.check;
        this._lock(cb);
        this._say(`${T.qReveal} ${q.why}`);
        this._showNext();
      } else {
        this._say(T.qTry);
      }
    }
  }

  _lock(keep) {
    for (const b of this.btns) {
      b.disabled = true;
      if (b !== keep && !b.classList.contains('bad')) b.classList.add('dim');
    }
  }

  _showNext() {
    this.el.next.hidden = false;
    this._later(() => {
      if (!this.el.next.hidden) this.el.next.focus({ preventScroll: true });
    }, 50);
  }

  _next() {
    if (!this.answered || this.paused) return;
    sfx.click();
    if (this.i + 1 < this.n) {
      this._show(this.i + 1);
      this._say('');
    } else this._finish();
  }

  _finish() {
    const acc = this.firstTry / this.n;
    const stars = this.firstTry >= C.starThree ? 3 : this.firstTry >= C.starTwo ? 2 : this.firstTry >= C.starOne ? 1 : 0;
    this.el.dots.forEach((d) => (d.className = 'done'));
    sfx.win();
    this.ctx.onComplete({ mission: 3, points: this.points, stars, accuracy: acc });
  }

  _say(text, kind = '') {
    const s = this.el.say;
    s.textContent = text;
    s.className = `m3-say${text ? ' on' : ''}${kind ? ` ${kind}` : ''}`;
  }

  _addPoints(n) {
    const from = this.points;
    this.points += n;
    const to = this.points;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 450);
      if (this.destroyed) return;
      this.el.sv.textContent = String(Math.round(from + (to - from) * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    this.el.score.classList.remove('pop');
    void this.el.score.offsetWidth;
    this.el.score.classList.add('pop');
  }

  _float(text, el) {
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = text;
    d.style.left = `${r.left + r.width / 2}px`;
    d.style.top = `${r.top}px`;
    this.root.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  getState() {
    return { mission: 3, points: this.points, question: this.i + 1 };
  }

  destroy() {
    this.destroyed = true;
    this.timers.forEach(clearTimeout);
    this.el.opts.removeEventListener('click', this.h.opt);
    this.el.next.removeEventListener('click', this.h.next);
    this.el.pause.removeEventListener('click', this.h.pause);
    window.removeEventListener('keydown', this.h.key);
    this.root.remove();
  }
}
