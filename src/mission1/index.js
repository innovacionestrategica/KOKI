// Misión 1 — Calle limpia. Escena 3D en tercera persona (Three.js), HUD en HTML encima.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MISSION1 as C } from '../config.js';
import { STREET, LITTER, DRAINS } from '../data/mission1.js';
import { T } from '../i18n.js';
import { icon } from '../icons.js';
import { sfx, rain, duckMusic } from '../audio.js';
import { buildWorld, paint } from './world.js';
import { createKoki } from './koki3d.js';
import { Minimap } from './minimap.js';
import { Joystick } from './joystick.js';
import * as TX from './textures.js';

const TAU = Math.PI * 2;
const fwd = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });
const rightV = (yaw) => ({ x: Math.cos(yaw), z: -Math.sin(yaw) });
const angDiff = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
const KR = 0.38; // radio de colisión de KOKI

function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function litterGeometry(type) {
  if (type === 'bottle') {
    return mergeGeometries([
      paint(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 12).rotateZ(Math.PI / 2), 0xcfe8f7),
      paint(new THREE.CylinderGeometry(0.035, 0.075, 0.08, 12).rotateZ(Math.PI / 2).translate(-0.19, 0, 0), 0xcfe8f7),
      paint(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 10).rotateZ(Math.PI / 2).translate(-0.25, 0, 0), 0x0162a9),
      paint(new THREE.CylinderGeometry(0.079, 0.079, 0.11, 12).rotateZ(Math.PI / 2).translate(0.03, 0, 0), 0x5aa9e6),
    ]).translate(0, 0.078, 0);
  }
  if (type === 'can') {
    return mergeGeometries([
      paint(new THREE.CylinderGeometry(0.07, 0.07, 0.19, 14).rotateZ(Math.PI / 2), 0xb21f24),
      paint(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 14).rotateZ(Math.PI / 2).translate(0.105, 0, 0), 0xc0c2c4),
      paint(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 14).rotateZ(Math.PI / 2).translate(-0.105, 0, 0), 0xc0c2c4),
      paint(new THREE.BoxGeometry(0.06, 0.142, 0.142).translate(0, 0, 0), 0xffffff),
    ]).translate(0, 0.072, 0);
  }
  if (type === 'paper') {
    const g = new THREE.IcosahedronGeometry(0.15, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const k = 0.75 + 0.45 * hash3(Math.round(x * 1000), Math.round(y * 1000), Math.round(z * 1000));
      p.setXYZ(i, x * k, y * k * 0.85, z * k);
    }
    g.computeVertexNormals();
    return paint(g, 0xf6f6f2).translate(0, 0.12, 0);
  }
  // bolsa de basura negra
  const g = new THREE.SphereGeometry(0.3, 12, 9);
  g.scale(1, 0.85, 1);
  return mergeGeometries([
    paint(g, 0x2c2a2b),
    paint(new THREE.ConeGeometry(0.08, 0.16, 8).translate(0, 0.3, 0), 0x2c2a2b),
    paint(new THREE.TorusGeometry(0.05, 0.02, 6, 10).rotateX(Math.PI / 2).translate(0, 0.25, 0), 0xfcb429),
  ]).translate(0, 0.25, 0);
}

function debrisGeometry() {
  const parts = [];
  const cols = [0x8a5a2b, 0xa8752f, 0x5f8a3a, 0x6b4a2f, 0xc28e43];
  for (let i = 0; i < 16; i++) {
    const b = new THREE.BoxGeometry(0.2, 0.025, 0.11);
    b.rotateY(hash3(i, 2, 3) * TAU);
    b.rotateX((hash3(i, 5, 1) - 0.5) * 0.5);
    b.translate((hash3(i, 1, 7) - 0.5) * 0.45, 0.03 + hash3(i, 9, 9) * 0.06, (hash3(i, 4, 4) - 0.5) * 0.9);
    parts.push(paint(b, cols[i % cols.length]));
  }
  const paper = new THREE.IcosahedronGeometry(0.09, 0);
  parts.push(paint(paper.translate(0.1, 0.08, 0.2), 0xf6f6f2));
  parts.push(paint(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 10).rotateZ(Math.PI / 2).translate(-0.08, 0.06, -0.25), 0xcfe8f7));
  return mergeGeometries(parts);
}

function bracketGeometry() {
  const parts = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      parts.push(new THREE.BoxGeometry(0.28, 0.04, 0.07).translate(sx * (0.47 - 0.14), 0, sz * 0.72));
      parts.push(new THREE.BoxGeometry(0.07, 0.04, 0.28).translate(sx * 0.47, 0, sz * (0.72 - 0.14)));
    }
  return mergeGeometries(parts);
}

export class Mission1 {
  constructor(ctx) {
    this.ctx = ctx;
    this.renderer = ctx.renderer;
    this.paused = false;
    this.finished = false;
    this.destroyed = false;
    this.elapsed = 0;
    this.points = 0;
    this.collected = 0;
    this.drainsCleared = 0;
    this.keys = {};
    this.holdDrain = false;
    this.moveLock = 0;
    this.picking = 0;
    this.tipsShown = {};
    this.tipTimer = 0;
    this.lastCrossTip = -99;
    this.fpsAcc = 0;
    this.fpsFrames = 0;
    this.lowQuality = false;
    this.qualityChecked = false;
    this.finaleT = 0;
    this.time = 0;
    this.tickAcc = 0;
  }

  // ---------- Construcción ----------
  start() {
    this._buildScene();
    this._buildHud();
    this._bind();
    this.onResize();
    this.last = performance.now();
    this.renderer.setAnimationLoop((t) => this._frame(t));
    this._tip(T.tipMove, 4.5);
    this.tipsShown.move = true;
  }

  _buildScene() {
    const scene = new THREE.Scene();
    this.scene = scene;
    this.skyDay = TX.skyTexture('#7fc0ee', '#e3f2fb');
    this.skyRain = TX.skyTexture('#8b9aa8', '#c9d3db');
    scene.background = this.skyDay;
    scene.fog = new THREE.Fog(0xdcecf6, 55, 175);
    this.hemi = new THREE.HemisphereLight(0xdff0ff, 0x6f8f5a, 1.9);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff4e0, 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -4;
    sc.right = 4;
    sc.top = 4;
    sc.bottom = -4;
    sc.near = 1;
    sc.far = 30;
    this.sun.shadow.bias = -0.0015;
    scene.add(this.sun, this.sun.target);

    const w = buildWorld(scene);
    this.obstacles = w.obstacles;
    this.bus = w.bus;
    this.busState = w.busState;

    // KOKI
    this.koki = createKoki();
    scene.add(this.koki.root);
    this.kx = 5.2;
    this.kz = 3;
    this.ky = 0.18;
    this.vel = new THREE.Vector2(0, 0);
    this.heading = Math.PI; // mirando hacia -Z
    this.camYaw = 0;
    this.camYawTarget = 0;
    this.inputYaw = 0;
    this.backTime = 0;

    // Residuos
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const geos = {};
    this.litter = LITTER.map((l, i) => {
      geos[l.type] = geos[l.type] || litterGeometry(l.type);
      const m = new THREE.Mesh(geos[l.type], mat);
      m.position.set(l.x, 0.18, l.z);
      m.rotation.y = hash3(i, 3, 8) * TAU;
      scene.add(m);
      return { ...l, mesh: m, taken: false, anim: null };
    });

    // Desagües
    const grateMat = new THREE.MeshLambertMaterial({ map: TX.grateTexture() });
    const debrisMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const bracketMat = new THREE.MeshBasicMaterial({ color: 0xfcb429 });
    const alertMat = new THREE.SpriteMaterial({ map: TX.alertTexture() });
    const dGeo = debrisGeometry();
    const bGeo = bracketGeometry();
    this.drains = DRAINS.map((d) => {
      const g = new THREE.Group();
      g.position.set(d.x, 0.18, d.z);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 1.1), grateMat);
      grate.position.y = 0.006;
      grate.receiveShadow = true;
      const debris = new THREE.Mesh(dGeo, debrisMat);
      const brackets = new THREE.Mesh(bGeo, bracketMat);
      brackets.position.y = 0.04;
      const marker = new THREE.Sprite(alertMat);
      marker.scale.set(0.55, 0.69, 1);
      marker.position.y = 1.55;
      g.add(grate, debris, brackets, marker);
      scene.add(g);
      return { ...d, group: g, debris, brackets, marker, cleared: false, progress: 0, flowT: 0 };
    });

    // Pin de objetivo y aro en el suelo
    this.pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.pinTexture() }));
    this.pin.scale.set(0.62, 0.78, 1);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 36), new THREE.MeshBasicMaterial({ color: 0xfcb429, transparent: true, opacity: 0.9, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2;
    scene.add(this.pin, this.ring);

    // Destellos sobre el residuo más cercano
    const sparkGeo = new THREE.BufferGeometry();
    this.sparkPos = new Float32Array(10 * 3);
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(this.sparkPos, 3));
    this.sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: TX.sparkTexture(), size: 0.3, transparent: true, depthWrite: false }));
    this.sparks.frustumCulled = false;
    scene.add(this.sparks);

    // Hojas que salen del desagüe
    const burstGeo = new THREE.BufferGeometry();
    this.burstN = 26;
    this.burstPos = new Float32Array(this.burstN * 3);
    this.burstVel = new Float32Array(this.burstN * 3);
    burstGeo.setAttribute('position', new THREE.BufferAttribute(this.burstPos, 3));
    this.burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0x9a6a2f, size: 0.13 }));
    this.burst.visible = false;
    this.burst.frustumCulled = false;
    this.burstT = 0;
    scene.add(this.burst);

    // Agua que corre hacia los desagües limpios
    this.waterN = 36 * DRAINS.length;
    const wGeo = new THREE.BufferGeometry();
    this.waterPos = new Float32Array(this.waterN * 3);
    this.waterSeed = new Float32Array(this.waterN);
    for (let i = 0; i < this.waterN; i++) this.waterSeed[i] = Math.random();
    wGeo.setAttribute('position', new THREE.BufferAttribute(this.waterPos, 3));
    this.water = new THREE.Points(wGeo, new THREE.PointsMaterial({ color: 0x5aa9e6, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
    this.water.frustumCulled = false;
    this.water.visible = false;
    scene.add(this.water);

    // Lluvia final
    this.rainN = 700;
    const rGeo = new THREE.BufferGeometry();
    this.rainPos = new Float32Array(this.rainN * 6);
    rGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    this.rain = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: 0xdceeff, transparent: true, opacity: 0.6 }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    scene.add(this.rain);

    this.camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 260);
    this.camPos = new THREE.Vector3(this.kx, 2.5, this.kz + 4.6);
    this.camera.position.copy(this.camPos);
    this.lookAt = new THREE.Vector3(this.kx, 1, this.kz - 3);
  }

  _buildHud() {
    const h = document.createElement('div');
    h.className = 'hud';
    h.innerHTML = `
      <div class="joy-zone" aria-hidden="true"></div>
      <div class="joy" aria-hidden="true"><svg class="arrows" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M42 18l8-8 8 8M42 82l8 8 8-8M18 42l-8 8 8 8M82 42l8 8-8 8"/></svg><div class="knob"></div></div>
      <div class="hud-tl"><span class="badge"><b>${T.badgeTop}</b><i>${T.badgeBottom}</i></span>
        <div class="mm-wrap"><div class="minimap"><canvas></canvas></div><div class="mm-ring"></div><span class="mm-n">N</span></div></div>
      <div class="mission-card"><span class="tag">${T.mission.toUpperCase()}</span><span class="ic">${icon.checklist}</span><p>${T.m1Card}</p></div>
      <div class="hud-tr"><div class="counter" role="status"><span class="bag">${icon.bag}</span><span class="lbl"><small>${T.litterLabel}</small><b class="cnt">0/${C.totalLitter}</b><em class="dcnt">${T.drainsLabel} 0/${C.totalDrains}</em></span></div>
        <button class="icon-btn pause" aria-label="${T.paused}">${icon.pause}</button></div>
      <div class="act">
        <button class="abtn drain off" aria-label="${T.freeDrain}"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="0 100"/></svg><svg class="i" viewBox="0 0 24 24">${icon.grate.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>${T.freeDrain}</span></button>
        <button class="abtn pick off" aria-label="${T.pickUp}"><svg class="i" viewBox="0 0 24 24">${icon.hand.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>${T.pickUp}</span></button>
      </div>
      <div class="tip" aria-live="polite"></div>`;
    this.ctx.root.appendChild(h);
    this.hud = h;
    const $ = (s) => h.querySelector(s);
    this.el = {
      zone: $('.joy-zone'), joy: $('.joy'), knob: $('.knob'), card: $('.mission-card'), tl: $('.hud-tl'), tr: $('.hud-tr'),
      cnt: $('.cnt'), dcnt: $('.dcnt'), counter: $('.counter'), pause: $('.pause'), pick: $('.pick'), drain: $('.drain'),
      ringC: $('.drain .ring circle'), tip: $('.tip'), mm: $('.minimap canvas'),
    };
    this.minimap = new Minimap(this.el.mm);
    this.joy = new Joystick(this.el.zone, this.el.joy, this.el.knob, h);
    this.joy.onStart = () => this.ctx.unlockAudio();
    if (this.ctx.debug) {
      const d = document.createElement('div');
      d.className = 'debug';
      d.innerHTML = '<span class="fps">-- fps</span><button type="button">Completar</button>';
      d.querySelector('button').addEventListener('click', () => this._debugComplete());
      h.appendChild(d);
      this.el.fps = d.querySelector('.fps');
    }
  }

  _bind() {
    const { pick, drain, pause } = this.el;
    this.h = {
      pickDown: (e) => {
        e.preventDefault();
        this.ctx.unlockAudio();
        pick.classList.add('press');
        this._tryPick();
      },
      pickUp: () => pick.classList.remove('press'),
      drainDown: (e) => {
        e.preventDefault();
        this.ctx.unlockAudio();
        try {
          drain.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignorar */
        }
        drain.classList.add('press');
        this.holdDrain = true;
      },
      drainUp: () => {
        drain.classList.remove('press');
        this.holdDrain = false;
      },
      pause: () => this.ctx.requestPause(),
      key: (e) => this._key(e, true),
      keyUp: (e) => this._key(e, false),
      resize: () => this.onResize(),
      ctxLost: (e) => {
        e.preventDefault();
        this.ctx.requestPause();
      },
    };
    pick.addEventListener('pointerdown', this.h.pickDown);
    pick.addEventListener('pointerup', this.h.pickUp);
    pick.addEventListener('pointerleave', this.h.pickUp);
    drain.addEventListener('pointerdown', this.h.drainDown);
    drain.addEventListener('pointerup', this.h.drainUp);
    drain.addEventListener('pointercancel', this.h.drainUp);
    drain.addEventListener('lostpointercapture', this.h.drainUp);
    pause.addEventListener('click', this.h.pause);
    window.addEventListener('keydown', this.h.key);
    window.addEventListener('keyup', this.h.keyUp);
    window.addEventListener('resize', this.h.resize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.h.ctxLost);
  }

  _key(e, down) {
    const k = e.key.toLowerCase();
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    if (map[k]) {
      this.keys[map[k]] = down;
      e.preventDefault();
      return;
    }
    if (!down) {
      if (k === 'f') this.holdDrain = false;
      return;
    }
    if (e.repeat) return;
    if (k === 'e' || k === ' ') {
      e.preventDefault();
      this._tryPick();
    } else if (k === 'f') this.holdDrain = true;
    else if (k === 'escape' || k === 'p') this.ctx.requestPause();
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    const hfov = 2 * Math.atan(Math.tan((54 * Math.PI) / 360) * (16 / 9));
    let vfov = (2 * Math.atan(Math.tan(hfov / 2) / aspect) * 180) / Math.PI;
    this.camera.fov = Math.max(46, Math.min(66, vfov));
    this.camera.updateProjectionMatrix();
    this.minimap.resize();
    const safe = this.ctx.getSafe();
    this.joy.layout(safe);
    // Tarjeta de misión: centrada en el espacio libre entre el logo y el contador
    const card = this.el.card;
    const tl = this.el.tl.getBoundingClientRect();
    const tr = this.el.tr.getBoundingClientRect();
    const gapL = tl.right + 14;
    const gapR = tr.left - 14;
    const avail = Math.max(160, gapR - gapL);
    card.style.maxWidth = `${avail}px`;
    const cw = Math.min(card.scrollWidth, avail);
    card.style.left = `${gapL + (avail - cw) / 2 + cw / 2}px`;
    if (this.paused) this._render();
  }

  // ---------- Bucle ----------
  _frame(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (!this.paused) {
      this.tickAcc += dt;
      const step = 1 / 60;
      let n = 0;
      while (this.tickAcc >= step && n < 6) {
        this._update(step);
        this.tickAcc -= step;
        n++;
      }
      this._visual(dt);
    }
    this._render();
    this._quality(dt);
  }

  _render() {
    this.renderer.render(this.scene, this.camera);
  }

  _quality(dt) {
    this.fpsAcc += dt;
    this.fpsFrames++;
    if (this.fpsAcc >= 1) {
      const fps = this.fpsFrames / this.fpsAcc;
      if (this.el.fps) this.el.fps.textContent = `${Math.round(fps)} fps${this.lowQuality ? ' · bajo consumo' : ''}`;
      this.fpsHist = (this.fpsHist || []).concat(fps).slice(-3);
      if (!this.lowQuality && this.fpsHist.length === 3 && this.fpsHist.every((f) => f < 45) && this.elapsed > 3) {
        this.lowQuality = true;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
        this.sun.castShadow = false;
        this.onResize();
      }
      this.fpsAcc = 0;
      this.fpsFrames = 0;
    }
  }

  _walkable(x, z) {
    if (z > STREET.zStart || z < STREET.zEnd) return false;
    const ax = Math.abs(x);
    if (ax > 7.75) return false;
    if (ax >= 3.28) return true;
    for (const cz of STREET.crosswalks) if (Math.abs(z - cz) <= STREET.crosswalkHalf - 0.35) return true;
    return false;
  }

  _update(dt) {
    this.time += dt;
    if (!this.finished) this.elapsed += dt;
    // Entrada
    let ix = this.joy.x + (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    let iy = this.joy.y + (this.keys.up ? 1 : 0) - (this.keys.down ? 1 : 0);
    const im = Math.hypot(ix, iy);
    if (im > 1) {
      ix /= im;
      iy /= im;
    }
    if (this.moveLock > 0) {
      this.moveLock -= dt;
      ix = 0;
      iy = 0;
    }
    if (this.finished || this.holdDrainActive) {
      ix = 0;
      iy = 0;
    }
    const noInput = Math.hypot(ix, iy) < 0.01 && !this.joy.active;
    if (noInput) this.inputYaw = this.camYawTarget;
    const f = fwd(this.inputYaw);
    const r = rightV(this.inputYaw);
    const tx = (r.x * ix + f.x * iy) * C.walkSpeed;
    const tz = (r.z * ix + f.z * iy) * C.walkSpeed;
    const a = Math.min(1, dt * 10);
    this.vel.x += (tx - this.vel.x) * a;
    this.vel.y += (tz - this.vel.y) * a;
    const speed = this.vel.length();

    // Movimiento con colisiones
    const ox = this.kx;
    const oz = this.kz;
    const nx = this.kx + this.vel.x * dt;
    const nz = this.kz + this.vel.y * dt;
    if (this._walkable(nx, nz)) {
      this.kx = nx;
      this.kz = nz;
    } else {
      if (this._walkable(nx, this.kz)) this.kx = nx;
      else if (this._walkable(this.kx, nz)) this.kz = nz;
      const ax = Math.abs(nx);
      if (ax < 3.3 && ax > 2.4 && this.time - this.lastCrossTip > 9) {
        this.lastCrossTip = this.time;
        this._tip(T.tipCross, 3.5);
      }
    }
    for (const o of this.obstacles) {
      if (o.r !== undefined) {
        const dx = this.kx - o.x;
        const dz = this.kz - o.z;
        const d = Math.hypot(dx, dz);
        const min = o.r + KR;
        if (d < min && d > 1e-4) {
          this.kx = o.x + (dx / d) * min;
          this.kz = o.z + (dz / d) * min;
        }
      } else {
        const hx = o.hx + KR;
        const hz = o.hz + KR;
        const dx = this.kx - o.x;
        const dz = this.kz - o.z;
        if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
          const px = hx - Math.abs(dx);
          const pz = hz - Math.abs(dz);
          if (px < pz) this.kx = o.x + Math.sign(dx || 1) * hx;
          else this.kz = o.z + Math.sign(dz || 1) * hz;
        }
      }
    }
    if (!this._walkable(this.kx, this.kz)) {
      this.kx = ox;
      this.kz = oz;
    }
    if (!this.tipsShown.moved && Math.hypot(this.kx - 5.2, this.kz - 3) > 3) {
      this.tipsShown.moved = true;
      this._tip(T.tipNext, 3.5);
    }

    // Altura del suelo (acera 18 cm, calzada 0)
    const ax = Math.abs(this.kx);
    const gy = ax >= 3.2 ? 0.18 : ax <= 2.95 ? 0 : ((ax - 2.95) / 0.25) * 0.18;
    this.ky += (gy - this.ky) * Math.min(1, dt * 14);

    // Orientación
    if (speed > 0.25) this.heading += angDiff(this.heading, Math.atan2(this.vel.x, this.vel.y)) * Math.min(1, dt * 12);

    // Cámara: gira 180° si KOKI camina un rato hacia la cámara
    const cf = fwd(this.camYawTarget);
    if (speed > 1.5 && (this.vel.x * cf.x + this.vel.y * cf.z) / speed < -0.6) this.backTime += dt;
    else this.backTime = Math.max(0, this.backTime - dt * 2);
    if (this.backTime > 0.8) {
      this.camYawTarget = (this.camYawTarget + Math.PI) % TAU;
      this.backTime = 0;
    }
    this.camYaw += angDiff(this.camYaw, this.camYawTarget) * Math.min(1, dt * 2.4);

    // Interacciones
    this.nearLitter = null;
    let best = C.pickupRange;
    for (const l of this.litter) {
      if (l.taken) continue;
      const d = Math.hypot(l.x - this.kx, l.z - this.kz);
      if (d < best) {
        best = d;
        this.nearLitter = l;
      }
    }
    this.nearDrain = null;
    best = C.drainRange;
    for (const d of this.drains) {
      if (d.cleared) continue;
      const dd = Math.hypot(d.x - this.kx, d.z - this.kz);
      if (dd < best) {
        best = dd;
        this.nearDrain = d;
      }
    }
    if (this.nearLitter && !this.tipsShown.pick) {
      this.tipsShown.pick = true;
      this._tip(T.tipPick, 4);
    }
    if (this.nearDrain && !this.tipsShown.drain) {
      this.tipsShown.drain = true;
      this._tip(T.tipDrain, 4.5);
    }

    // Mantener presionado para liberar el desagüe
    this.holdDrainActive = false;
    if (this.holdDrain && this.nearDrain && !this.finished) {
      const d = this.nearDrain;
      this.holdDrainActive = true;
      d.progress += dt / C.drainHoldSeconds;
      this.koki.setAnim('hold');
      this.heading += angDiff(this.heading, Math.atan2(d.x - this.kx, d.z - this.kz)) * Math.min(1, dt * 10);
      this.drainTick = (this.drainTick || 0) + dt;
      if (this.drainTick > 0.28) {
        this.drainTick = 0;
        sfx.drainTick();
      }
      if (d.progress >= 1) this._clearDrain(d);
    } else {
      if (this.koki.anim === 'hold') this.koki.setAnim('idle');
      for (const d of this.drains) d.progress = Math.max(0, d.progress - dt * 1.6);
    }

    // Bus: se detiene si KOKI está en la calzada delante de él
    const bs = this.busState;
    const front = bs.z - 5;
    const onRoad = Math.abs(this.kx) < 3.1;
    const blocking = onRoad && front > this.kz - 1.2 && front - this.kz < 13;
    const target = blocking ? 0 : 7;
    bs.speed += (target - bs.speed) * Math.min(1, dt * (blocking ? 5 : 1.2));
    if (blocking && !this.tipsShown.bus && bs.speed < 3) {
      this.tipsShown.bus = true;
      this._tip(T.tipBus, 3.5);
    }
    bs.z -= bs.speed * dt;
    if (bs.z < STREET.zEnd - 40) bs.z = STREET.zStart + 30;

    if (this.picking > 0) this.picking -= dt;
    if (this.tipTimer > 0) {
      this.tipTimer -= dt;
      if (this.tipTimer <= 0) this.el.tip.classList.remove('on');
    }

    if (this.finished) {
      this.finaleT += dt;
      if (this.finaleT > 5 && !this.reported) {
        this.reported = true;
        this._report();
      }
    }
    this.speed = speed / C.walkSpeed;
  }

  _visual(dt) {
    const reduced = this.ctx.reduced();
    const k = this.koki;
    k.root.position.set(this.kx, this.ky, this.kz);
    k.root.rotation.y = this.heading;
    k.update(dt, this.speed || 0, reduced);
    this.bus.position.z = this.busState.z;

    // Cámara
    const f = fwd(this.camYaw);
    const dist = 4.5;
    const camT = new THREE.Vector3(this.kx - f.x * dist, this.ky + 2.35, this.kz - f.z * dist);
    this.camPos.lerp(camT, Math.min(1, dt * 5));
    this.camera.position.copy(this.camPos);
    const lookT = new THREE.Vector3(this.kx + f.x * 2.6, this.ky + 0.95, this.kz + f.z * 2.6);
    this.lookAt.lerp(lookT, Math.min(1, dt * 6));
    this.camera.lookAt(this.lookAt);

    // Sombra que sigue a KOKI
    this.sun.position.set(this.kx + 5, 12, this.kz + 4);
    this.sun.target.position.set(this.kx, 0, this.kz);

    // Residuos: animación de recoger y balanceo del más cercano
    for (const l of this.litter) {
      if (l.anim) {
        l.anim.t += dt;
        const p = Math.min(1, l.anim.t / 0.45);
        const tx = this.kx;
        const tz = this.kz;
        l.mesh.position.set(l.anim.fx + (tx - l.anim.fx) * p, l.anim.fy + (this.ky + 1.1 - l.anim.fy) * p + Math.sin(p * Math.PI) * 0.9, l.anim.fz + (tz - l.anim.fz) * p);
        const s = 1 - p * 0.9;
        l.mesh.scale.set(s, s, s);
        l.mesh.rotation.y += dt * 12;
        if (p >= 1) {
          l.mesh.visible = false;
          l.anim = null;
        }
      }
    }
    const nl = this.nearLitter;
    const t = this.time;
    if (nl && !reduced) {
      nl.mesh.position.y = 0.18 + 0.04 + Math.sin(t * 6) * 0.04;
    }
    for (const l of this.litter) if (!l.taken && l !== nl) l.mesh.position.y = 0.18;
    // Destellos
    const sp = this.sparkPos;
    const target = nl || this._nearestObjective();
    this.sparks.visible = !!nl;
    if (nl) {
      for (let i = 0; i < 10; i++) {
        const a = t * 1.6 + (i * TAU) / 10;
        const r = 0.32 + 0.06 * Math.sin(t * 3 + i);
        sp[i * 3] = nl.x + Math.cos(a) * r;
        sp[i * 3 + 1] = 0.3 + ((i * 0.13 + t * 0.6) % 0.6);
        sp[i * 3 + 2] = nl.z + Math.sin(a) * r;
      }
      this.sparks.geometry.attributes.position.needsUpdate = true;
    }
    // Pin del siguiente objetivo
    if (target && !this.finished) {
      const isDrain = target.cleared !== undefined;
      this.pin.visible = true;
      this.ring.visible = true;
      const bob = reduced ? 0 : Math.sin(t * 3) * 0.12;
      this.pin.position.set(target.x, (isDrain ? 2.5 : 1.75) + bob, target.z);
      this.ring.position.set(target.x, 0.2, target.z);
      const rs = 1 + (reduced ? 0 : 0.12 * Math.sin(t * 4));
      this.ring.scale.set(rs, rs, rs);
    } else {
      this.pin.visible = false;
      this.ring.visible = false;
    }
    // Desagües: corchetes que laten, globo «!» que flota
    for (const d of this.drains) {
      if (d.cleared) continue;
      const s = 1 + (reduced ? 0 : 0.06 * Math.sin(t * 5));
      d.brackets.scale.set(s, 1, s);
      d.marker.position.y = 1.55 + (reduced ? 0 : Math.sin(t * 2.6 + d.z) * 0.1);
    }
    // Ráfaga de hojas
    if (this.burst.visible) {
      this.burstT += dt;
      const bp = this.burstPos;
      const bv = this.burstVel;
      for (let i = 0; i < this.burstN; i++) {
        bv[i * 3 + 1] -= 9 * dt;
        bp[i * 3] += bv[i * 3] * dt;
        bp[i * 3 + 1] = Math.max(0.2, bp[i * 3 + 1] + bv[i * 3 + 1] * dt);
        bp[i * 3 + 2] += bv[i * 3 + 2] * dt;
      }
      this.burst.geometry.attributes.position.needsUpdate = true;
      if (this.burstT > 1.4) this.burst.visible = false;
    }
    // Agua hacia los desagües
    let anyWater = false;
    const wp = this.waterPos;
    const per = 36;
    this.drains.forEach((d, di) => {
      const on = d.cleared && (d.flowT > 0 || this.finished);
      if (d.flowT > 0) d.flowT -= dt;
      for (let i = 0; i < per; i++) {
        const idx = (di * per + i) * 3;
        if (!on) {
          wp[idx + 1] = -10;
          continue;
        }
        anyWater = true;
        const seed = this.waterSeed[di * per + i];
        const side = seed < 0.5 ? -1 : 1;
        const p = (t * 0.7 + seed * 7) % 1;
        const dist = (1 - p) * (2 + seed * 5);
        wp[idx] = d.x - Math.sign(d.x) * (0.05 + seed * 0.25);
        wp[idx + 1] = 0.2 + 0.03 * Math.sin(t * 8 + i);
        wp[idx + 2] = d.z + side * dist;
      }
    });
    this.water.visible = anyWater;
    if (anyWater) this.water.geometry.attributes.position.needsUpdate = true;
    // Lluvia
    if (this.rain.visible) {
      const rp = this.rainPos;
      for (let i = 0; i < this.rainN; i++) {
        const o = i * 6;
        rp[o + 1] -= 16 * dt;
        if (rp[o + 1] < 0) {
          rp[o] = this.kx + (Math.random() - 0.5) * 30;
          rp[o + 1] += 12;
          rp[o + 2] = this.kz + (Math.random() - 0.5) * 30 - 6;
        }
        rp[o + 3] = rp[o] + 0.06;
        rp[o + 4] = rp[o + 1] + 0.5;
        rp[o + 5] = rp[o + 2];
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
    }

    // Botones contextuales y anillo de progreso
    this._setBtn(this.el.pick, !!this.nearLitter && !this.finished);
    this._setBtn(this.el.drain, !!this.nearDrain && !this.finished);
    const prog = this.nearDrain ? this.nearDrain.progress : 0;
    this.el.ringC.setAttribute('stroke-dasharray', `${Math.round(prog * 100)} 100`);

    this.minimap.draw(dt, this.kx, this.kz, this.heading, this.litter, this.drains);
  }

  _setBtn(el, on) {
    if (el._on === on) return;
    el._on = on;
    el.classList.toggle('off', !on);
    el.classList.toggle('ready', on);
  }

  _nearestObjective() {
    let best = null;
    let bd = Infinity;
    for (const l of this.litter) {
      if (l.taken) continue;
      const d = Math.hypot(l.x - this.kx, l.z - this.kz);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    if (best) return best;
    for (const d of this.drains) {
      if (d.cleared) continue;
      const dd = Math.hypot(d.x - this.kx, d.z - this.kz);
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    }
    return best;
  }

  // ---------- Acciones ----------
  _tryPick() {
    if (this.paused || this.finished || this.picking > 0) return;
    const l = this.nearLitter;
    if (!l) return;
    l.taken = true;
    l.anim = { t: 0, fx: l.mesh.position.x, fy: l.mesh.position.y, fz: l.mesh.position.z };
    this.picking = 0.45;
    this.moveLock = 0.3;
    this.heading = Math.atan2(l.x - this.kx, l.z - this.kz);
    this.koki.setAnim('pick');
    sfx.pickup();
    this.collected++;
    this.points += C.pointsLitter;
    this.el.cnt.textContent = `${this.collected}/${C.totalLitter}`;
    this._pop(this.el.counter);
    this._float(`+${C.pointsLitter}`, l.x, 0.6, l.z);
    this._checkDone();
  }

  _clearDrain(d) {
    d.cleared = true;
    d.progress = 0;
    d.debris.visible = false;
    d.brackets.visible = false;
    d.marker.visible = false;
    d.flowT = 3.5;
    this.koki.setAnim('idle');
    this.holdDrain = false;
    this.el.drain.classList.remove('press');
    sfx.drain();
    this.drainsCleared++;
    this.points += C.pointsDrain;
    this.el.dcnt.textContent = `${T.drainsLabel} ${this.drainsCleared}/${C.totalDrains}`;
    this._pop(this.el.counter);
    this._float(`+${C.pointsDrain}`, d.x, 0.8, d.z);
    // ráfaga de hojas
    for (let i = 0; i < this.burstN; i++) {
      this.burstPos[i * 3] = d.x + (Math.random() - 0.5) * 0.4;
      this.burstPos[i * 3 + 1] = 0.3;
      this.burstPos[i * 3 + 2] = d.z + (Math.random() - 0.5) * 0.8;
      this.burstVel[i * 3] = (Math.random() - 0.5) * 3;
      this.burstVel[i * 3 + 1] = 2.5 + Math.random() * 3;
      this.burstVel[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    this.burstT = 0;
    this.burst.visible = true;
    this._checkDone();
  }

  _checkDone() {
    if (this.collected >= C.totalLitter && this.drainsCleared >= C.totalDrains && !this.finished) this._finale();
  }

  _finale() {
    this.finished = true;
    this.finaleT = 0;
    this.holdDrain = false;
    this.koki.setAnim('celebrate');
    this.scene.background = this.skyRain;
    this.scene.fog.color.set(0xc9d3db);
    this.hemi.intensity = 1.4;
    this.sun.intensity = 1.4;
    const rp = this.rainPos;
    for (let i = 0; i < this.rainN; i++) {
      rp[i * 6] = this.kx + (Math.random() - 0.5) * 30;
      rp[i * 6 + 1] = Math.random() * 12;
      rp[i * 6 + 2] = this.kz + (Math.random() - 0.5) * 30 - 6;
    }
    this.rain.visible = true;
    rain(true);
    duckMusic(true);
    sfx.win();
    this._tip(T.tipDone, 5);
    this.el.pick.style.visibility = 'hidden';
    this.el.drain.style.visibility = 'hidden';
  }

  _report() {
    rain(false);
    duckMusic(false);
    const time = this.elapsed;
    const bonus = Math.max(0, Math.round(C.bonusBaseSeconds - time));
    const points = this.points + bonus;
    const stars = 1 + (time < C.starTwo ? 1 : 0) + (time < C.starThree ? 1 : 0);
    this.ctx.onComplete({ mission: 1, points, stars, time, bonus });
  }

  _debugComplete() {
    for (const l of this.litter) {
      if (!l.taken) {
        l.taken = true;
        l.mesh.visible = false;
        this.collected++;
        this.points += C.pointsLitter;
      }
    }
    for (const d of this.drains) if (!d.cleared) this._clearDrain(d);
    this.el.cnt.textContent = `${this.collected}/${C.totalLitter}`;
    this._checkDone();
  }

  // ---------- HUD ----------
  _tip(text, secs = 3.5) {
    const el = this.el.tip;
    el.textContent = text;
    el.classList.add('on');
    this.tipTimer = secs;
  }

  _pop(el) {
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  _float(text, x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = text;
    d.style.left = `${((v.x + 1) / 2) * W}px`;
    d.style.top = `${((1 - v.y) / 2) * H}px`;
    this.hud.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  // ---------- Ciclo de vida ----------
  pause() {
    if (this.paused) return;
    this.paused = true;
    this.holdDrain = false;
    this.keys = {};
    this.joy.reset();
    if (this.finished) rain(false);
    this.renderer.setAnimationLoop(null);
  }

  resume() {
    if (!this.paused || this.destroyed) return;
    this.paused = false;
    this.last = performance.now();
    if (this.finished && !this.reported) rain(true);
    this.renderer.setAnimationLoop((t) => this._frame(t));
  }

  getState() {
    return { mission: 1, points: this.points, collected: this.collected, drains: this.drainsCleared, elapsed: Math.round(this.elapsed) };
  }

  destroy() {
    this.destroyed = true;
    this.renderer.setAnimationLoop(null);
    rain(false);
    duckMusic(false);
    const { pick, drain, pause } = this.el;
    pick.removeEventListener('pointerdown', this.h.pickDown);
    pick.removeEventListener('pointerup', this.h.pickUp);
    pick.removeEventListener('pointerleave', this.h.pickUp);
    drain.removeEventListener('pointerdown', this.h.drainDown);
    drain.removeEventListener('pointerup', this.h.drainUp);
    drain.removeEventListener('pointercancel', this.h.drainUp);
    drain.removeEventListener('lostpointercapture', this.h.drainUp);
    pause.removeEventListener('click', this.h.pause);
    window.removeEventListener('keydown', this.h.key);
    window.removeEventListener('keyup', this.h.keyUp);
    window.removeEventListener('resize', this.h.resize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.h.ctxLost);
    this.joy.destroy();
    this.hud.remove();
    // Liberar memoria de la GPU
    const seen = new Set();
    this.scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) {
        seen.add(o.geometry);
        o.geometry.dispose();
      }
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        if (seen.has(m)) continue;
        seen.add(m);
        for (const key of ['map']) if (m[key] && !seen.has(m[key])) {
          seen.add(m[key]);
          m[key].dispose();
        }
        m.dispose();
      }
    });
    this.skyDay.dispose();
    this.skyRain.dispose();
    this.renderer.renderLists.dispose();
  }
}
