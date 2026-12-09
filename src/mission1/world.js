// Construcción de la calle de barrio de la misión 1: calzada, aceras, fachadas, árboles, mobiliario,
// iglesia al fondo, edificios altos y el bus blanco y verde. Piezas repetidas con InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STREET, LITTER, DRAINS, FACADES } from '../data/mission1.js';
import * as TX from './textures.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pinta una geometría con un color por vértice (para fusionar piezas en una sola malla).
export function paint(geo, color) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

const lam = (opts) => new THREE.MeshLambertMaterial(opts);

export function buildWorld(scene) {
  const R = rng(20261208);
  const L = 150;
  const zMid = (STREET.zStart + STREET.zEnd) / 2 - 3;
  const obstacles = []; // {x, z, r} círculos o {x, z, hx, hz} rectángulos
  const busy = []; // puntos que el mobiliario no debe tapar
  for (const l of LITTER) busy.push([l.x, l.z, 1.6]);
  for (const d of DRAINS) busy.push([d.x, d.z, 2.6]);
  for (const cz of STREET.crosswalks) busy.push([0, cz, 0], [3.7, cz, 3.2], [-3.7, cz, 3.2], [7.4, cz, 3.2], [-7.4, cz, 3.2]);
  busy.push([5.2, 2, 2.5]);
  const isFree = (x, z, r = 1) => busy.every(([bx, bz, br]) => (br === 0 ? true : Math.hypot(bx - x, bz - z) > br + r));

  // Suelo, calzada, aceras, cordones
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), lam({ map: TX.grassTexture() }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, -0.02, -80);
  grass.receiveShadow = true;
  scene.add(grass);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, L), lam({ map: TX.roadTexture() }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, zMid);
  road.receiveShadow = true;
  scene.add(road);

  const cwTex = TX.crosswalkTexture();
  for (const cz of STREET.crosswalks) {
    const cw = new THREE.Mesh(new THREE.PlaneGeometry(6, STREET.crosswalkHalf * 2), lam({ map: cwTex, transparent: true }));
    cw.rotation.x = -Math.PI / 2;
    cw.position.set(0, 0.012, cz);
    cw.receiveShadow = true;
    scene.add(cw);
  }

  const swMat = lam({ map: TX.sidewalkTexture() });
  const curbMat = lam({ color: 0xcfcdc6 });
  const tactMat = lam({ map: TX.tactileTexture() });
  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(5, 0.18, L), swMat);
    sw.position.set(5.5 * s, 0.09, zMid);
    sw.receiveShadow = true;
    scene.add(sw);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, L), curbMat);
    curb.position.set(3.05 * s, 0.1, zMid);
    curb.receiveShadow = true;
    scene.add(curb);
    const tact = new THREE.Mesh(new THREE.PlaneGeometry(0.4, L), tactMat);
    tact.rotation.x = -Math.PI / 2;
    tact.position.set(6.3 * s, 0.183, zMid);
    tact.receiveShadow = true;
    scene.add(tact);
  }
  // Rampas de los pasos peatonales (franja sobre la acera)
  for (const cz of STREET.crosswalks) {
    for (const s of [-1, 1]) {
      const ramp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, STREET.crosswalkHalf * 2), lam({ color: 0xbfb8ad }));
      ramp.rotation.x = -Math.PI / 2;
      ramp.position.set(3.75 * s, 0.184, cz);
      scene.add(ramp);
    }
  }

  // Fachadas: una InstancedMesh por color, con su textura
  const byColor = FACADES.map(() => []);
  for (const s of [-1, 1]) {
    let z = STREET.zStart + 4;
    let i = s > 0 ? 0 : 3;
    while (z > STREET.zEnd - 8) {
      const w = 6 + R() * 4;
      const h = 4.8 + R() * 4.2;
      byColor[i % FACADES.length].push({ x: (8 + 3) * s, z: z - w / 2, w, h, s });
      z -= w + (R() < 0.3 ? 0.4 : 0);
      i += 1 + Math.floor(R() * 2);
    }
  }
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const awnings = [];
  byColor.forEach((list, ci) => {
    if (!list.length) return;
    const mat = lam({ map: TX.facadeTexture(FACADES[ci], ci) });
    const im = new THREE.InstancedMesh(boxG, mat, list.length);
    list.forEach((b, k) => {
      m4.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q.identity(), new THREE.Vector3(6, b.h, b.w));
      im.setMatrixAt(k, m4);
      if (R() < 0.75) awnings.push(b);
    });
    im.receiveShadow = true;
    scene.add(im);
  });
  // Techos planos claros
  const roofs = new THREE.InstancedMesh(boxG, lam({ color: 0xe9e4da }), byColor.flat().length);
  byColor.flat().forEach((b, k) => {
    m4.compose(new THREE.Vector3(b.x, b.h + 0.12, b.z), q.identity(), new THREE.Vector3(6.3, 0.25, b.w + 0.2));
    roofs.setMatrixAt(k, m4);
  });
  scene.add(roofs);

  // Toldos a rayas (amarillo CFIA, verde campaña, rojo CFIA como detalle)
  const stripes = ['#FCB429', '#009244', '#B21F24', '#0162A9'];
  const awnGroups = stripes.map(() => []);
  awnings.forEach((b, k) => awnGroups[k % stripes.length].push(b));
  awnGroups.forEach((list, si) => {
    if (!list.length) return;
    const im = new THREE.InstancedMesh(boxG, lam({ map: TX.awningTexture(stripes[si]) }), list.length);
    list.forEach((b, k) => {
      const e = new THREE.Euler(0, 0, -0.38 * b.s);
      m4.compose(new THREE.Vector3((8 - 0.62) * b.s, 3.05, b.z), q.setFromEuler(e), new THREE.Vector3(1.4, 0.07, Math.min(b.w * 0.62, 5)));
      im.setMatrixAt(k, m4);
    });
    scene.add(im);
  });

  // Árboles junto al cordón
  const trees = [];
  for (const s of [-1, 1]) {
    for (let z = STREET.zStart - (s > 0 ? 2 : 8); z > STREET.zEnd; z -= 12 + R() * 4) {
      const x = 3.75 * s;
      if (isFree(x, z, 1)) {
        trees.push({ x, z, h: 2 + R() * 0.8, r: 1.3 + R() * 0.5 });
        obstacles.push({ x, z, r: 0.35 });
        busy.push([x, z, 1.2]);
      }
    }
  }
  const trunkM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.18, 1, 8), lam({ color: 0x7a5233 }), trees.length);
  const leafG = new THREE.IcosahedronGeometry(1, 1);
  const leafM = new THREE.InstancedMesh(leafG, lam({ color: 0xffffff, flatShading: true }), trees.length * 2);
  const leafCols = [0x3f9a47, 0x4caf50, 0x2f8a3e, 0x5bb55a];
  trees.forEach((t, k) => {
    m4.compose(new THREE.Vector3(t.x, t.h / 2 + 0.18, t.z), q.identity(), new THREE.Vector3(1, t.h, 1));
    trunkM.setMatrixAt(k, m4);
    m4.compose(new THREE.Vector3(t.x, t.h + 0.18 + t.r * 0.55, t.z), q.identity(), new THREE.Vector3(t.r, t.r * 0.9, t.r));
    leafM.setMatrixAt(k * 2, m4);
    leafM.setColorAt(k * 2, new THREE.Color(leafCols[k % 4]));
    m4.compose(new THREE.Vector3(t.x + 0.4, t.h + 0.18 + t.r * 1.1, t.z - 0.3), q.identity(), new THREE.Vector3(t.r * 0.7, t.r * 0.65, t.r * 0.7));
    leafM.setMatrixAt(k * 2 + 1, m4);
    leafM.setColorAt(k * 2 + 1, new THREE.Color(leafCols[(k + 1) % 4]));
  });
  scene.add(trunkM, leafM);

  // Postes de luz
  const posts = [];
  for (const s of [-1, 1]) {
    for (let z = STREET.zStart - (s > 0 ? 9 : 15); z > STREET.zEnd; z -= 22) {
      const x = 3.5 * s;
      if (isFree(x, z, 0.6)) {
        posts.push({ x, z, s });
        obstacles.push({ x, z, r: 0.2 });
        busy.push([x, z, 0.8]);
      }
    }
  }
  const postG = mergeGeometries([
    paint(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8).translate(0, 2.2, 0), 0x4a4d52),
    paint(new THREE.BoxGeometry(0.9, 0.08, 0.1).translate(-0.4, 4.35, 0), 0x4a4d52),
    paint(new THREE.BoxGeometry(0.34, 0.12, 0.2).translate(-0.8, 4.28, 0), 0xf4f4ee),
  ]);
  const postM = new THREE.InstancedMesh(postG, lam({ vertexColors: true }), posts.length);
  posts.forEach((p, k) => {
    m4.compose(new THREE.Vector3(p.x, 0.18, p.z), q.setFromEuler(new THREE.Euler(0, p.s > 0 ? 0 : Math.PI, 0)), new THREE.Vector3(1, 1, 1));
    postM.setMatrixAt(k, m4);
  });
  scene.add(postM);

  // Bancas de madera contra las fachadas
  const benches = [];
  for (const s of [-1, 1]) {
    for (let z = STREET.zStart - (s > 0 ? 14 : 6); z > STREET.zEnd; z -= 24 + R() * 6) {
      const x = 7.35 * s;
      if (isFree(x, z, 1.2)) {
        benches.push({ x, z, s });
        obstacles.push({ x, z, hx: 0.35, hz: 1.0 });
        busy.push([x, z, 1.4]);
      }
    }
  }
  const wood = 0xa86b3c;
  const benchParts = [];
  for (let i = 0; i < 3; i++) benchParts.push(paint(new THREE.BoxGeometry(0.16, 0.05, 1.8).translate(-0.12 + i * 0.17, 0.45, 0), wood));
  for (let i = 0; i < 2; i++) benchParts.push(paint(new THREE.BoxGeometry(0.05, 0.14, 1.8).translate(0.27, 0.62 + i * 0.18, 0), wood));
  for (const zz of [-0.75, 0.75]) {
    benchParts.push(paint(new THREE.BoxGeometry(0.5, 0.42, 0.06).translate(0.02, 0.21, zz), 0x3c3f44));
    benchParts.push(paint(new THREE.BoxGeometry(0.05, 0.4, 0.06).translate(0.27, 0.62, zz), 0x3c3f44));
  }
  const benchM = new THREE.InstancedMesh(mergeGeometries(benchParts), lam({ vertexColors: true }), benches.length);
  benches.forEach((b, k) => {
    m4.compose(new THREE.Vector3(b.x, 0.18, b.z), q.setFromEuler(new THREE.Euler(0, b.s > 0 ? 0 : Math.PI, 0)), new THREE.Vector3(1, 1, 1));
    benchM.setMatrixAt(k, m4);
  });
  benchM.castShadow = false;
  scene.add(benchM);

  // Jardineras con flores amarillas y blancas
  const planters = [];
  for (const s of [-1, 1]) {
    for (let z = STREET.zStart - (s > 0 ? 20 : 26); z > STREET.zEnd; z -= 18 + R() * 10) {
      const x = 7.5 * s;
      if (isFree(x, z, 1)) {
        planters.push({ x, z });
        obstacles.push({ x, z, hx: 0.35, hz: 0.85 });
        busy.push([x, z, 1.2]);
      }
    }
  }
  const potM = new THREE.InstancedMesh(boxG, lam({ color: 0xd8cfc0 }), planters.length);
  const bushM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0x3f9a47, flatShading: true }), planters.length);
  const flowerM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 5), lam({ color: 0xffffff }), planters.length * 10);
  planters.forEach((p, k) => {
    m4.compose(new THREE.Vector3(p.x, 0.45, p.z), q.identity(), new THREE.Vector3(0.6, 0.55, 1.6));
    potM.setMatrixAt(k, m4);
    m4.compose(new THREE.Vector3(p.x, 0.85, p.z), q.identity(), new THREE.Vector3(0.36, 0.28, 0.8));
    bushM.setMatrixAt(k, m4);
    for (let f = 0; f < 10; f++) {
      m4.compose(new THREE.Vector3(p.x + (R() - 0.5) * 0.5, 1.0 + R() * 0.12, p.z + (R() - 0.5) * 1.4), q.identity(), new THREE.Vector3(1, 1, 1));
      flowerM.setMatrixAt(k * 10 + f, m4);
      flowerM.setColorAt(k * 10 + f, new THREE.Color(f % 3 ? 0xfcb429 : 0xffffff));
    }
  });
  scene.add(potM, bushM, flowerM);

  // Basureros verdes de reciclaje
  const binTex = TX.recycleTexture();
  const binBodyMat = lam({ color: 0x16992b });
  const binFaceMat = lam({ map: binTex });
  const binLidMat = lam({ color: 0x0e7a22 });
  for (const [x, z] of [[7.3, -3], [-7.3, -46], [7.3, -92], [-7.3, -116]]) {
    if (!isFree(x, z, 0.5)) continue;
    const g = new THREE.Group();
    const bodyMats = [binBodyMat, binBodyMat, binBodyMat, binBodyMat, binBodyMat, binBodyMat];
    bodyMats[x > 0 ? 1 : 0] = binFaceMat;
    const bin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.7), bodyMats);
    bin.position.y = 0.5;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.78), binLidMat);
    lid.position.y = 1.05;
    g.add(bin, lid);
    g.position.set(x, 0.18, z);
    scene.add(g);
    obstacles.push({ x, z, r: 0.5 });
  }

  // Iglesia blanca al fondo de la calle
  const church = new THREE.Group();
  const white = lam({ color: 0xf7f5ef });
  const roofMat = lam({ color: 0x9a3b2e });
  const nave = new THREE.Mesh(new THREE.BoxGeometry(10, 7, 9), white);
  nave.position.set(0, 3.5, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 9.4, 3, 1), roofMat);
  roof.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  roof.scale.set(1, 1, 0.45);
  roof.position.set(0, 8.2, 0);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 15, 3.2), white);
  tower.position.set(0, 7.5, 5.2);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4, 4), roofMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.set(0, 17, 5.2);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), lam({ color: 0x6b4a2f }));
  door.position.set(0, 1.3, 6.85);
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), lam({ color: 0x3d5466 }));
  win.position.set(0, 11, 6.81);
  church.add(nave, roof, tower, cap, door, win);
  church.position.set(0, 0, STREET.zEnd - 20);
  scene.add(church);

  // Edificios altos detrás y colinas verdes
  const towers = [];
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1;
    towers.push({ x: s * (21 + R() * 14), z: -20 - i * 11 - R() * 6, w: 7 + R() * 5, h: 14 + R() * 18 });
  }
  const towerM = new THREE.InstancedMesh(boxG, lam({ map: TX.facadeTexture('#a9bccb', 1) }), towers.length);
  towers.forEach((t, k) => {
    m4.compose(new THREE.Vector3(t.x, t.h / 2, t.z), q.identity(), new THREE.Vector3(t.w, t.h, t.w));
    towerM.setMatrixAt(k, m4);
  });
  scene.add(towerM);
  const hillMat = lam({ color: 0x5f9e53, flatShading: true });
  for (const [x, z, r] of [[-60, -230, 70], [40, -250, 85], [110, -210, 60]]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
    hill.scale.y = 0.45;
    hill.position.set(x, -2, z);
    scene.add(hill);
  }

  // Bus blanco y verde en el carril derecho
  const bus = new THREE.Group();
  const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.6, 10), lam({ color: 0xf7f7f4 }));
  busBody.position.y = 1.75;
  const busStripe = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.35, 10.02), lam({ color: 0x009244 }));
  busStripe.position.y = 1.0;
  const busWin = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.9, 9.2), lam({ color: 0x2f4152 }));
  busWin.position.set(0, 2.3, -0.2);
  const busFront = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.06), lam({ color: 0x2f4152 }));
  busFront.position.set(0, 2.25, -5.02);
  bus.add(busBody, busStripe, busWin, busFront);
  const wheelG = new THREE.CylinderGeometry(0.48, 0.48, 0.3, 14);
  const wheelM = lam({ color: 0x231f20 });
  for (const [x, z] of [[-1.15, -3.3], [1.15, -3.3], [-1.15, 3.3], [1.15, 3.3]]) {
    const wh = new THREE.Mesh(wheelG, wheelM);
    wh.rotation.z = Math.PI / 2;
    wh.position.set(x, 0.48, z);
    bus.add(wh);
  }
  bus.position.set(1.5, 0, -45);
  scene.add(bus);
  const busState = { z: -45, speed: 7, stopped: false };

  return { obstacles, bus, busState };
}
