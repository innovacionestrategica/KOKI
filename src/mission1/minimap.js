// Minimapa circular con el norte arriba (norte = calle adelante, eje Z negativo), centrado en KOKI.
import { STREET } from '../data/mission1.js';
import { COLORS } from '../config.js';

export class Minimap {
  constructor(canvas) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.radiusM = 26; // metros visibles desde el centro
    this.acc = 0;
    this.resize();
  }

  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.c.width = Math.max(64, Math.round(r.width * dpr));
    this.c.height = Math.max(64, Math.round(r.height * dpr));
  }

  // kx, kz: posición de KOKI; heading: ángulo (0 = mira hacia +Z)
  draw(dt, kx, kz, heading, litter, drains, force = false) {
    this.acc += dt;
    if (!force && this.acc < 1 / 20) return;
    this.acc = 0;
    const { g, c } = this;
    const W = c.width;
    const H = c.height;
    const s = W / 2 / this.radiusM;
    const X = (x) => W / 2 + (x - kx) * s;
    const Y = (z) => H / 2 + (z - kz) * s;
    g.fillStyle = '#b9c9a9';
    g.fillRect(0, 0, W, H);
    const zA = Y(STREET.zStart + 10);
    const zB = Y(STREET.zEnd - 10);
    // Manzanas
    g.fillStyle = '#f4f2ec';
    g.fillRect(X(8.2), zA, 6 * s, zB - zA);
    g.fillRect(X(-14.2), zA, 6 * s, zB - zA);
    // Aceras y calzada
    g.fillStyle = '#e1ddd3';
    g.fillRect(X(-8), zA, 16 * s, zB - zA);
    g.fillStyle = '#8d9096';
    g.fillRect(X(-3), zA, 6 * s, zB - zA);
    g.fillStyle = '#ffffff';
    for (const cz of STREET.crosswalks) {
      for (let x = -2.6; x < 3; x += 0.9) g.fillRect(X(x), Y(cz - STREET.crosswalkHalf), 0.45 * s, STREET.crosswalkHalf * 2 * s);
    }
    // Residuos
    const dot = Math.max(3, W * 0.03);
    for (const l of litter) {
      if (l.taken) continue;
      g.beginPath();
      g.arc(X(l.x), Y(l.z), dot, 0, Math.PI * 2);
      g.fillStyle = COLORS.cfiaAmarillo;
      g.fill();
      g.lineWidth = Math.max(1.5, W * 0.012);
      g.strokeStyle = COLORS.cfiaNegro;
      g.stroke();
    }
    // Desagües
    for (const d of drains) {
      if (d.cleared) continue;
      const x = X(d.x);
      const y = Y(d.z);
      const r = dot * 1.7;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = COLORS.cfiaAmarillo;
      g.fill();
      g.lineWidth = Math.max(1.5, W * 0.012);
      g.strokeStyle = COLORS.cfiaNegro;
      g.stroke();
      g.fillStyle = COLORS.cfiaNegro;
      g.font = `bold ${Math.round(r * 1.5)}px Outfit, system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('!', x, y + 1);
    }
    // KOKI: flecha amarilla con borde negro
    const a = Math.atan2(Math.cos(heading), Math.sin(heading));
    const L = W * 0.09;
    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(a);
    g.beginPath();
    g.moveTo(L, 0);
    g.lineTo(-L * 0.7, L * 0.7);
    g.lineTo(-L * 0.35, 0);
    g.lineTo(-L * 0.7, -L * 0.7);
    g.closePath();
    g.fillStyle = COLORS.cfiaAmarillo;
    g.fill();
    g.lineWidth = Math.max(2, W * 0.014);
    g.strokeStyle = COLORS.cfiaNegro;
    g.stroke();
    g.restore();
  }
}
