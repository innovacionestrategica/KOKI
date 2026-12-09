// Texturas generadas en canvas: no hay archivos de imagen para la escena 3D.
import * as THREE from 'three';
import { COLORS } from '../config.js';

function cnv(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { repeat = null, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function speckle(g, w, h, n, colors, size = 2) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[i % colors.length];
    g.fillRect(Math.random() * w, Math.random() * h, size, size);
  }
}

// Balón de fútbol: Voronoi esférico de 12 centros de pentágono (vértices del icosaedro)
// y 20 de hexágono (centros de cara). Proyección equirectangular, igual que SphereGeometry.
export function soccerTexture(W = 512, H = 256) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const V = [
    [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
    [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
    [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1],
  ];
  const norm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const F = [];
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++)
      for (let c = b + 1; c < 12; c++) {
        const d = (p, q) => Math.hypot(V[p][0] - V[q][0], V[p][1] - V[q][1], V[p][2] - V[q][2]);
        if (Math.abs(d(a, b) - 2) < 1e-3 && Math.abs(d(a, c) - 2) < 1e-3 && Math.abs(d(b, c) - 2) < 1e-3)
          F.push(norm([V[a][0] + V[b][0] + V[c][0], V[a][1] + V[b][1] + V[c][1], V[a][2] + V[b][2] + V[c][2]]));
      }
  const P = V.map(norm);
  const centers = P.map((p) => ({ p, pent: true })).concat(F.map((p) => ({ p, pent: false })));
  const [c, g] = cnv(W, H);
  const img = g.createImageData(W, H);
  const blue = [0x1c, 0x4f, 0x9c];
  const seam = [0x9a, 0x9c, 0xa0];
  for (let py = 0; py < H; py++) {
    const th = ((py + 0.5) / H) * Math.PI;
    const st = Math.sin(th);
    const ct = Math.cos(th);
    for (let px = 0; px < W; px++) {
      const ph = ((px + 0.5) / W) * Math.PI * 2;
      const x = -Math.cos(ph) * st;
      const y = ct;
      const z = Math.sin(ph) * st;
      let b1 = -2;
      let b2 = -2;
      let pent = false;
      for (let i = 0; i < centers.length; i++) {
        const q = centers[i].p;
        // Sesgo leve: pentágonos un poco más pequeños que los hexágonos, como en un balón real.
        const d = x * q[0] + y * q[1] + z * q[2] - (centers[i].pent ? 0.012 : 0);
        if (d > b1) {
          b2 = b1;
          b1 = d;
          pent = centers[i].pent;
        } else if (d > b2) b2 = d;
      }
      const o = (py * W + px) * 4;
      let col = pent ? blue : [255, 255, 255];
      if (b1 - b2 < 0.011) col = seam;
      img.data[o] = col[0];
      img.data[o + 1] = col[1];
      img.data[o + 2] = col[2];
      img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c);
}

// Fachada con ventanas, puerta y cornisa. Una textura por color.
export function facadeTexture(color, seed = 0) {
  const [c, g] = cnv(256, 256);
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, 500, ['rgba(0,0,0,0.035)', 'rgba(255,255,255,0.06)'], 3);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 256, 14);
  g.fillRect(0, 118, 256, 8);
  g.fillStyle = 'rgba(35,31,32,0.18)';
  g.fillRect(0, 244, 256, 12);
  const win = (x, y, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(x - 5, y - 5, w + 10, h + 10);
    g.fillStyle = '#3d5466';
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(x + 4, y + 4, w * 0.35, h - 8);
    g.fillStyle = '#ffffff';
    g.fillRect(x + w / 2 - 2, y, 4, h);
    g.fillRect(x - 8, y + h + 4, w + 16, 6);
  };
  const top = seed % 2 ? 34 : 30;
  win(26, top, 44, 60);
  win(106, top, 44, 60);
  win(186, top, 44, 60);
  win(26, 150, 44, 60);
  win(186, 150, 44, 60);
  g.fillStyle = '#ffffff';
  g.fillRect(98, 140, 60, 104);
  g.fillStyle = seed % 3 === 0 ? '#6b4a2f' : seed % 3 === 1 ? '#066A32' : '#5c6f80';
  g.fillRect(104, 146, 48, 98);
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.fillRect(110, 152, 16, 40);
  g.fillRect(130, 152, 16, 40);
  return tex(c);
}

export function awningTexture(stripe) {
  const [c, g] = cnv(128, 32);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#ffffff' : stripe;
    g.fillRect(i * 16, 0, 16, 32);
  }
  return tex(c);
}

export function sidewalkTexture() {
  const [c, g] = cnv(256, 256);
  g.fillStyle = '#d9d4cb';
  g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, 1600, ['#cfc9bf', '#e3dfd7', '#c8c2b7'], 2);
  g.strokeStyle = '#b9b2a6';
  g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * 64, 0);
    g.lineTo(i * 64, 256);
    g.moveTo(0, i * 64);
    g.lineTo(256, i * 64);
    g.stroke();
  }
  return tex(c, { repeat: [5 / 3.2, 150 / 3.2] });
}

export function roadTexture() {
  const [c, g] = cnv(256, 1024);
  g.fillStyle = '#62656b';
  g.fillRect(0, 0, 256, 1024);
  speckle(g, 256, 1024, 5000, ['#5a5d63', '#6d7076', '#575a60'], 2);
  g.fillStyle = '#f2f2ee';
  for (let y = 0; y < 1024; y += 256) g.fillRect(124, y + 40, 8, 150);
  g.fillStyle = COLORS.cfiaAmarillo;
  g.fillRect(14, 0, 7, 1024);
  g.fillRect(235, 0, 7, 1024);
  return tex(c, { repeat: [1, 150 / 12] });
}

export function crosswalkTexture() {
  const [c, g] = cnv(256, 64);
  g.clearRect(0, 0, 256, 64);
  g.fillStyle = '#f4f4f0';
  for (let x = 6; x < 256; x += 32) g.fillRect(x, 0, 18, 64);
  return tex(c);
}

export function tactileTexture() {
  const [c, g] = cnv(32, 64);
  g.fillStyle = COLORS.cfiaAmarillo;
  g.fillRect(0, 0, 32, 64);
  g.fillStyle = 'rgba(35,31,32,0.18)';
  g.fillRect(9, 0, 3, 64);
  g.fillRect(20, 0, 3, 64);
  return tex(c, { repeat: [1, 150 / 0.6] });
}

export function grassTexture() {
  const [c, g] = cnv(128, 128);
  g.fillStyle = '#7fb35b';
  g.fillRect(0, 0, 128, 128);
  speckle(g, 128, 128, 900, ['#74a853', '#8cbf66', '#6c9f4c'], 3);
  return tex(c, { repeat: [60, 60] });
}

export function grateTexture() {
  const [c, g] = cnv(64, 128);
  g.fillStyle = '#3c3f44';
  g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#16181b';
  for (let y = 10; y < 120; y += 14) g.fillRect(8, y, 48, 7);
  g.strokeStyle = '#7d8187';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 60, 124);
  return tex(c);
}

export function recycleTexture() {
  const [c, g] = cnv(128, 128);
  g.fillStyle = '#16992B';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 9;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
    g.beginPath();
    g.arc(64, 66, 32, a + 0.25, a + 1.75);
    g.stroke();
    const ex = 64 + 32 * Math.cos(a + 1.75);
    const ey = 66 + 32 * Math.sin(a + 1.75);
    g.beginPath();
    g.moveTo(ex, ey);
    g.lineTo(ex + 12 * Math.cos(a + 1.75 - 2.2), ey + 12 * Math.sin(a + 1.75 - 2.2));
    g.stroke();
  }
  return tex(c);
}

// Globo amarillo con «!» negro (contraste 9:1).
export function alertTexture() {
  const [c, g] = cnv(128, 160);
  g.fillStyle = COLORS.cfiaAmarillo;
  g.strokeStyle = COLORS.cfiaNegro;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(64, 60, 50, Math.PI * 0.78, Math.PI * 0.22);
  g.lineTo(64, 150);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = COLORS.cfiaNegro;
  g.font = 'bold 76px Outfit, system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('!', 64, 64);
  return tex(c);
}

export function pinTexture() {
  const [c, g] = cnv(128, 160);
  g.fillStyle = COLORS.cfiaAmarillo;
  g.strokeStyle = COLORS.cfiaNegro;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(64, 58, 46, Math.PI * 0.8, Math.PI * 0.2);
  g.lineTo(64, 152);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = COLORS.cfiaNegro;
  g.beginPath();
  g.arc(64, 58, 17, 0, Math.PI * 2);
  g.fill();
  return tex(c);
}

export function sparkTexture() {
  const [c, g] = cnv(64, 64);
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,236,170,0.9)');
  grd.addColorStop(1, 'rgba(252,180,41,0)');
  g.fillStyle = grd;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 ? 9 : 31;
    g.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a));
  }
  g.closePath();
  g.fill();
  return tex(c);
}

export function skyTexture(top = '#7fc0ee', bottom = '#e3f2fb') {
  const [c, g] = cnv(4, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top);
  grd.addColorStop(1, bottom);
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 256);
  return tex(c);
}
