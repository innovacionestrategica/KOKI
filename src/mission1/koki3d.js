// KokiFactory: KOKI en 3D. Si existe un modelo oficial (.glb), este es el único punto que se cambia.
// TODO CFIA: cargar assets/models/koki.glb con GLTFLoader y mapear sus clips (idle, walk, pickup, celebrate).
// Mientras tanto, KOKI procedural: balón con textura generada, ojos, guantes, piernas azules y tenis blancos con verde.
import * as THREE from 'three';
import { soccerTexture } from './textures.js';

export function createKoki() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const mStd = (color, rough = 0.55) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  const white = mStd(0xffffff, 0.5);
  const blue = mStd(0x1c4f9c, 0.6);
  const ink = mStd(0x231f20, 0.35);
  const green = mStd(0x16992b, 0.6);
  const ball = new THREE.MeshStandardMaterial({ map: soccerTexture(), roughness: 0.4, metalness: 0 });

  const R = 0.42;
  const hipY = 0.43;
  const ballY = hipY + R - 0.05;

  const head = new THREE.Group();
  head.position.y = ballY;
  body.add(head);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), ball);
  sphere.rotation.y = -Math.PI / 2;
  head.add(sphere);

  // Cara (frente = +Z)
  const eyeG = new THREE.SphereGeometry(1, 18, 14);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(eyeG, white);
    eye.scale.set(0.095, 0.125, 0.05);
    eye.position.set(0.12 * s, 0.07, 0.39);
    eye.rotation.y = 0.28 * s;
    head.add(eye);
    const pupil = new THREE.Mesh(eyeG, ink);
    pupil.scale.set(0.052, 0.06, 0.03);
    pupil.position.set(0.112 * s, 0.055, 0.425);
    pupil.rotation.y = 0.28 * s;
    head.add(pupil);
    const hi = new THREE.Mesh(eyeG, white);
    hi.scale.set(0.017, 0.017, 0.01);
    hi.position.set(0.1 * s + 0.012, 0.075, 0.448);
    head.add(hi);
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.013, 6, 12, Math.PI * 0.7), ink);
    brow.position.set(0.12 * s, 0.2, 0.36);
    brow.rotation.set(-0.35, 0, Math.PI * 0.15 + (s > 0 ? 0 : 0));
    head.add(brow);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 18, Math.PI), ink);
  mouth.rotation.set(-0.45, 0, Math.PI);
  mouth.position.set(0, -0.08, 0.38);
  head.add(mouth);

  // Brazos y guantes (pivote en el hombro)
  const arms = [];
  const armG = new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10);
  const gloveG = new THREE.SphereGeometry(0.105, 18, 14);
  const thumbG = new THREE.SphereGeometry(0.042, 12, 10);
  const cuffG = new THREE.TorusGeometry(0.068, 0.026, 8, 16);
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set((R - 0.03) * s, ballY - 0.02, 0);
    body.add(pivot);
    const inner = new THREE.Group();
    pivot.add(inner);
    const arm = new THREE.Mesh(armG, white);
    arm.position.y = -0.1;
    inner.add(arm);
    const cuff = new THREE.Mesh(cuffG, white);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.2;
    inner.add(cuff);
    const glove = new THREE.Mesh(gloveG, white);
    glove.scale.set(1, 0.92, 1.08);
    glove.position.y = -0.29;
    inner.add(glove);
    const thumb = new THREE.Mesh(thumbG, white);
    thumb.position.set(-0.05 * s, -0.25, 0.08);
    inner.add(thumb);
    arms.push({ pivot, inner, s });
  }

  // Piernas, medias y tenis (pivote en la cadera)
  const legs = [];
  const legG = new THREE.CylinderGeometry(0.05, 0.045, 0.3, 10);
  const sockG = new THREE.CylinderGeometry(0.056, 0.056, 0.06, 12);
  const shoeG = new THREE.CapsuleGeometry(0.075, 0.13, 4, 12);
  const soleG = new THREE.BoxGeometry(0.17, 0.035, 0.3);
  const stripeG = new THREE.BoxGeometry(0.02, 0.05, 0.12);
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.13 * s, hipY, 0);
    body.add(pivot);
    const leg = new THREE.Mesh(legG, blue);
    leg.position.y = -0.15;
    pivot.add(leg);
    const sock = new THREE.Mesh(sockG, white);
    sock.position.y = -0.29;
    pivot.add(sock);
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.355, 0.04);
    pivot.add(shoe);
    const upper = new THREE.Mesh(shoeG, white);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.12, 1, 0.75);
    shoe.add(upper);
    const sole = new THREE.Mesh(soleG, green);
    sole.position.y = -0.055;
    shoe.add(sole);
    const stripe = new THREE.Mesh(stripeG, green);
    stripe.position.set(0.082 * s, 0, 0.02);
    stripe.rotation.y = 0.3 * s;
    shoe.add(stripe);
    legs.push({ pivot, s });
  }

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = false;
    }
  });

  let phase = 0;
  let t = 0;
  let anim = 'idle';
  let animT = 0;

  function setAnim(name) {
    if (name !== anim) {
      anim = name;
      animT = 0;
    }
  }

  // speed: 0..1 (fracción de la velocidad máxima)
  function update(dt, speed, reduced) {
    t += dt;
    animT += dt;
    phase += dt * (5 + 7 * speed) * (speed > 0.04 ? 1 : 0);
    let legSwing = 0;
    let armSwing = 0;
    let armOut = 0.35;
    let bob = 0;
    let lean = 0;
    let crouch = 0;
    let sx = 1;
    let sy = 1;
    let spin = 0;
    let armRaise = 0;

    if (anim === 'walk' || (anim === 'idle' && speed > 0.04)) {
      legSwing = Math.sin(phase) * 0.75 * Math.min(1, speed * 1.4);
      armSwing = -Math.sin(phase) * 0.6 * Math.min(1, speed * 1.4);
      bob = Math.abs(Math.sin(phase)) * 0.06 * speed;
      lean = 0.1 * speed;
    } else if (anim === 'idle') {
      const b = Math.sin(t * 3);
      sx = 1 + 0.012 * b;
      sy = 1 - 0.012 * b;
      armSwing = 0.08 * Math.sin(t * 1.5);
    }
    if (anim === 'pick') {
      const p = Math.min(1, animT / 0.5);
      const k = Math.sin(p * Math.PI);
      crouch = 0.13 * k;
      sx = 1 + 0.06 * k;
      sy = 1 - 0.07 * k;
      armSwing = -1.35 * k;
      armOut = 0.15;
      lean = 0.25 * k;
      if (p >= 1) setAnim('idle');
    } else if (anim === 'hold') {
      crouch = 0.09;
      lean = 0.2;
      armSwing = -1.15 + 0.35 * Math.sin(t * 16);
      armOut = 0.12;
      sx = 1 + 0.02 * Math.sin(t * 16);
    } else if (anim === 'celebrate') {
      const p = (animT % 0.9) / 0.9;
      const k = Math.sin(p * Math.PI);
      bob = (reduced ? 0.25 : 0.9) * k;
      spin = reduced ? 0 : p * Math.PI * 2;
      armRaise = 2.5;
      sx = 1 - 0.05 * k;
      sy = 1 + 0.05 * k;
    }

    body.position.y = bob - crouch;
    body.rotation.x = lean;
    body.rotation.y = spin;
    head.scale.set(sx, sy, sx);
    for (const l of legs) l.pivot.rotation.x = legSwing * l.s * (anim === 'celebrate' ? 0 : 1);
    for (const a of arms) {
      a.pivot.rotation.z = (armOut + armRaise) * a.s;
      a.inner.rotation.x = anim === 'pick' || anim === 'hold' ? armSwing : armSwing * a.s;
    }
  }

  return { root, update, setAnim, get anim() { return anim; } };
}
