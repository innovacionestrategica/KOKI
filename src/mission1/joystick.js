// Joystick dinámico: aparece donde el pulgar toca dentro de la zona izquierda. Zona muerta del 12 %.
export class Joystick {
  constructor(zone, base, knob, host) {
    this.zone = zone;
    this.base = base;
    this.knob = knob;
    this.host = host;
    this.x = 0;
    this.y = 0;
    this.active = false;
    this.id = null;
    this.home = { x: 0, y: 0 };
    this.center = { x: 0, y: 0 };
    this.onStart = null;
    this.down = (e) => this._down(e);
    this.move = (e) => this._move(e);
    this.up = (e) => this._up(e);
    zone.addEventListener('pointerdown', this.down);
    window.addEventListener('pointermove', this.move, { passive: false });
    window.addEventListener('pointerup', this.up);
    window.addEventListener('pointercancel', this.up);
  }

  layout(safe) {
    const r = this.base.getBoundingClientRect();
    const rad = r.width / 2 || 66;
    const hr = this.host.getBoundingClientRect();
    this.home = { x: safe.left + rad + 22, y: hr.height - safe.bottom - rad - 22 };
    if (!this.active) this._place(this.home.x, this.home.y);
  }

  _place(x, y) {
    this.center = { x, y };
    this.base.style.left = `${x}px`;
    this.base.style.top = `${y}px`;
  }

  _local(e) {
    const hr = this.host.getBoundingClientRect();
    return { x: e.clientX - hr.left, y: e.clientY - hr.top };
  }

  _down(e) {
    if (this.active) return;
    e.preventDefault();
    this.active = true;
    this.id = e.pointerId;
    const p = this._local(e);
    const rad = this.base.getBoundingClientRect().width / 2;
    const hr = this.host.getBoundingClientRect();
    this._place(Math.max(rad + 6, Math.min(p.x, hr.width * 0.5)), Math.max(rad + 6, Math.min(p.y, hr.height - rad - 6)));
    if (this.onStart) this.onStart();
    this._move(e);
  }

  _move(e) {
    if (!this.active || e.pointerId !== this.id) return;
    e.preventDefault();
    const p = this._local(e);
    const rad = (this.base.getBoundingClientRect().width / 2) * 0.78;
    let dx = p.x - this.center.x;
    let dy = p.y - this.center.y;
    const len = Math.hypot(dx, dy);
    const k = len > rad ? rad / len : 1;
    dx *= k;
    dy *= k;
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const v = Math.min(1, len / rad);
    const dead = 0.12;
    const m = v < dead ? 0 : (v - dead) / (1 - dead);
    this.x = len ? (dx / (len * k)) * m : 0;
    this.y = len ? (-dy / (len * k)) * m : 0;
  }

  _up(e) {
    if (!this.active || e.pointerId !== this.id) return;
    this.reset();
  }

  reset() {
    this.active = false;
    this.id = null;
    this.x = 0;
    this.y = 0;
    this.knob.style.transform = 'translate(0px, 0px)';
    this._place(this.home.x, this.home.y);
  }

  destroy() {
    this.zone.removeEventListener('pointerdown', this.down);
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('pointerup', this.up);
    window.removeEventListener('pointercancel', this.up);
  }
}
