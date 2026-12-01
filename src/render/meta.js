import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Monumento de meta por etapa (docs/specs/meta-gigante.md §G12). Materiales con fog:false para verse desde todo el mapa.
const mat = c => new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(0.45), fog: false }); // O22: con sombreado (antes plano)
const PROX = 200; // u: más allá, el monumento se dibuja como «impostor» a esta distancia (ver buildMeta)
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cil = (r1, r2, h, x, y, z, s = 8) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z);

const _tex = {};
function cartelTex(txt) { return (_tex['c' + txt] ??= Object.assign(crearCartelTex(txt), { userData: { cacheada: true } })); }
function banderaTex() { return (_tex.b ??= Object.assign(crearBanderaTex(), { userData: { cacheada: true } })); }
function crearCartelTex(txt) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = '#c0182a'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 52);
  return new THREE.CanvasTexture(c);
}
function crearBanderaTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 40;
  const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#c0182a'; g.fillRect(0, i * 6, 64, 6); }
  g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, 26, 24);
  return new THREE.CanvasTexture(c);
}

const MONUMENTOS = {
  playa: (A, ancho) => { const h = 70, w = ancho / 2 + 14; for (const s of [-1, 1]) A.push([box(8, h, 8, s * w, h / 2, 0), 0xe8e0d0]); A.push([box(2 * w + 8, 12, 8, 0, h, 0), 0xc0182a], [box(2 * w, 3, 9, 0, h - 8, 0), 0x1e3a8a]); return { y: h + 6, ancho: w, cartel: true }; },
  desierto: (A, ancho) => { const w = ancho / 2 + 20; A.push([box(16, 60, 16, -w, 30, 0), 0xb4623a], [box(16, 75, 16, w, 37, 0), 0xa9552f], [box(2 * w + 16, 16, 18, 0, 66, 0), 0xc4724a], [cil(0.8, 0.8, 70, 0, 100, 0, 6), 0xffffff]); return { y: 74, ancho: w, mastil: 135 }; },
  montana: (A) => { A.push([cil(6, 11, 90, 0, 45, 0), 0x6b4a2a], [box(30, 4, 30, 0, 92, 0), 0x8a6a3a], [cil(2, 2, 14, 0, 101, 0, 6), 0xffe080]); return { y: 100, ancho: 12, mastil: 120 }; },
  llanura: (A) => { A.push([cil(10, 12, 80, 0, 40, 0, 10), 0xd8c8a0], [cil(1, 12, 10, 0, 84, 0, 10), 0xb04a2a], [box(70, 3, 3, 0, 88, 0), 0xf0f0f0], [box(3, 70, 3, 0, 88, 0), 0xf0f0f0]); return { y: 100, ancho: 14, mastil: 110 }; },
  pantano: (A) => { A.push([cil(7, 9, 70, 0, 35, 0, 8), 0xf0eadc], [cil(10, 7, 8, 0, 74, 0, 8), 0xb04a2a], [cil(2, 2, 10, 0, 83, 0, 6), 0xffe080]); return { y: 90, ancho: 14, mastil: 110 }; },
  invierno: (A, ancho) => { const w = ancho / 2 + 16; for (const s of [-1, 1]) A.push([box(6, 60, 6, s * w, 30, 0), 0x8a6a4a]); A.push([box(2 * w + 6, 8, 6, 0, 62, 0), 0xc0182a], [cil(0.8, 0.8, 50, 0, 90, 0, 6), 0xffffff]); return { y: 70, ancho: w, mastil: 115 }; },
  ciudad: (A, ancho) => { const w = ancho / 2 + 22, h = 100; for (const s of [-1, 1]) A.push([box(14, h, 14, s * w, h / 2, 0), 0xe6e2d6], [cil(9, 9, 6, s * w, h + 3, 0, 8), 0xd0cbb8]); A.push([box(2 * w + 14, 22, 14, 0, h + 11, 0), 0xe6e2d6], [box(2 * w + 20, 4, 18, 0, h + 24, 0), 0xc9a43a]); return { y: h + 28, ancho: w, mastil: h + 70 }; },
};

export function buildMeta(stage, meta, tangente, ancho = 14) {
  const root = new THREE.Group(), A = [];
  const info = (MONUMENTOS[stage.decor] || MONUMENTOS.playa)(A, ancho);
  const porColor = new Map();
  for (const [g, c] of A) { const gg = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(gg.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') gg.deleteAttribute(k); (porColor.get(c) || porColor.set(c, []).get(c)).push(gg); }
  for (const [c, gs] of porColor) root.add(new THREE.Mesh(mergeGeometries(gs), mat(c)));
  if (info.cartel) { const t = new THREE.Mesh(new THREE.PlaneGeometry(info.ancho * 1.6, 8), new THREE.MeshBasicMaterial({ map: cartelTex('STEEL BALL RUN'), fog: false })); t.position.set(0, info.y - 12, 4.6); root.add(t); }
  // Banderas ondeantes
  const tex = banderaTex(), banderas = [];
  const n = 6, y0 = info.mastil ? info.mastil : info.y + 6;
  for (let i = 0; i < n; i++) {
    const x = info.mastil ? (i === 0 ? 0 : (i % 2 ? 1 : -1) * (info.ancho * (i + 1) / n)) : (i / (n - 1) - 0.5) * info.ancho * 2;
    const y = info.mastil && i ? info.y + 6 : y0;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(i === 0 && info.mastil ? 20 : 10, i === 0 && info.mastil ? 12 : 6), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }));
    p.position.set(x + 5, y - 3, 0); p.userData.ph = i; root.add(p); banderas.push(p);
  }
  // Baliza de luz
  const col = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 200, 10, 1, true), new THREE.MeshBasicMaterial({ color: stage.cielo ?? 0xffffff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  col.position.y = 100; root.add(col);
  root.position.set(meta.x, 0, meta.z); root.rotation.y = Math.atan2(tangente.x, tangente.z);
  // O22: de lejos, las colinas ya fundidas con la niebla (color del cielo) tapaban la base y el monumento parecía un palo flotando.
  // Más allá de PROX u se dibuja en el mismo rayo de visión pero a PROX u de la cámara y escalado (misma imagen en pantalla),
  // así solo lo tapa el terreno cercano que sí se ve. Se hace en onBeforeRender de cada malla (sin tocar game.js).
  const C = new THREE.Vector3(), O = new THREE.Vector3(), M = new THREE.Matrix4(), T = new THREE.Matrix4();
  const proxy = cam => { // matriz «acercar y escalar respecto a la cámara» (k = 1 cerca: sin cambios)
    C.setFromMatrixPosition(cam.matrixWorld); O.setFromMatrixPosition(root.matrixWorld);
    const dist = C.distanceTo(O), k = Math.min(1, PROX / Math.max(1, dist));
    col.material.opacity = 0.08 + 0.32 * Math.max(0, Math.min(1, (dist - 150) / 250)); // R1c: de cerca no parece un pilar macizo
    M.makeTranslation(C.x, C.y, C.z).multiply(T.makeScale(k, k, k)).multiply(T.makeTranslation(-C.x, -C.y, -C.z)).multiply(root.matrixWorld);
  };
  root.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false;
    o.onBeforeRender = (r, sc, cam) => { proxy(cam); o.matrixWorld.multiplyMatrices(M, o.matrix); }; });
  root.userData.update = t => banderas.forEach(b => { b.rotation.y = Math.sin(t * 3 + b.userData.ph) * 0.25; b.scale.x = 1 + Math.sin(t * 5 + b.userData.ph) * 0.06; });
  return root;
}

// Celebración (G13): gradas con público, confeti y fuegos artificiales en pools fijos (sin mallas nuevas por frame).
export class Celebracion {
  constructor(scene, meta, tangente, reducir = () => false) {
    this.reducir = reducir; this.t = -1; this.grande = false; this.meta = meta;
    const ang = Math.atan2(tangente.x, tangente.z), sn = Math.sin(ang), cs = Math.cos(ang);
    // Público: 100 figuras (cápsula + cabeza fusionadas) a ambos lados del tramo final
    const fig = mergeGeometries([new THREE.CapsuleGeometry(0.35, 0.8, 2, 5).toNonIndexed().translate(0, 0.8, 0), new THREE.IcosahedronGeometry(0.3, 0).translate(0, 1.7, 0)]);
    this.publico = new THREE.InstancedMesh(fig, new THREE.MeshLambertMaterial({ color: 0xffffff }), 100);
    this.base = []; const col = new THREE.Color(), pal = [0xe04040, 0x3a6ad0, 0xf0c030, 0x3aa860, 0xe080c0, 0xf0f0f0];
    for (let i = 0; i < 100; i++) {
      const lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2) % 5, k = Math.floor(i / 10);
      const lx = lado * (12 + fila * 1.6), lz = -40 + k * 5 + (i % 3);
      this.base.push({ x: meta.x + cs * lx + sn * lz, y: fila * 0.9, z: meta.z - sn * lx + cs * lz, ph: Math.random() * 6 });
      this.publico.setColorAt(i, col.setHex(pal[i % pal.length]));
    }
    scene.add(this.publico); this.mat = new THREE.Matrix4(); this.pos = new THREE.Vector3(); this.upd(0);
    // Confeti (200 quads) y chispas de fuegos (6 estallidos x 24)
    const quad = new THREE.PlaneGeometry(0.5, 0.5);
    this.confeti = new THREE.InstancedMesh(quad, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 200);
    this.chispas = new THREE.InstancedMesh(quad, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 144);
    this.cf = Array.from({ length: 200 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0 }));
    this.ch = Array.from({ length: 144 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), t0: 0 }));
    const c2 = new THREE.Color();
    for (let i = 0; i < 200; i++) this.confeti.setColorAt(i, c2.setHex(pal[i % pal.length]));
    for (let i = 0; i < 144; i++) this.chispas.setColorAt(i, c2.setHSL((i / 24 | 0) / 6, 1, 0.6));
    this.confeti.visible = this.chispas.visible = false; this.confeti.frustumCulled = this.chispas.frustumCulled = false;
    scene.add(this.confeti, this.chispas); this.scene = scene;
  }
  upd(t) { // público saltando; con brazos arriba (más amplitud) durante la celebración
    const amp = this.t >= 0 ? 0.7 : 0.08;
    this.base.forEach((b, i) => { this.pos.set(b.x, b.y + Math.abs(Math.sin(t * 6 + b.ph)) * amp, b.z); this.mat.makeTranslation(this.pos.x, this.pos.y, this.pos.z); this.publico.setMatrixAt(i, this.mat); });
    this.publico.instanceMatrix.needsUpdate = true;
  }
  celebrar(grande = true) {
    this.t = 0; this.grande = grande; const M = this.meta, n = grande ? 200 : 60;
    this.cf.forEach((c, i) => { c.p.set(M.x + (Math.random() - 0.5) * 40, 25 + Math.random() * 20, M.z + (Math.random() - 0.5) * 40); c.v.set((Math.random() - 0.5) * 4, -3 - Math.random() * 3, (Math.random() - 0.5) * 4); c.r = Math.random() * 6; c.on = i < n; });
    this.ch.forEach((c, i) => { const b = i / 24 | 0, a = Math.random() * 6.28, e = Math.random() * 3.14, s = 18 + Math.random() * 8; c.t0 = 0.2 + b * 0.3; c.p.set(M.x + (b % 2 ? 18 : -18), 110 + (b % 3) * 12, M.z); c.v.set(Math.cos(a) * Math.sin(e) * s, Math.cos(e) * s, Math.sin(a) * Math.sin(e) * s); });
    this.confeti.visible = true; this.chispas.visible = grande && !this.reducir();
  }
  update(dt, now = 0) {
    if (this.t >= 0 || now - (this._ult ?? -1) > 0.05) { this._ult = now; this.upd(now); } // en reposo, el público se actualiza a ~20 Hz
    if (this.t < 0) return;
    this.t += dt; const m = this.mat, q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1);
    if (this.t > 3.2) { this.t = -1; this.confeti.visible = this.chispas.visible = false; return; }
    this.cf.forEach((c, i) => { if (c.on) { c.p.addScaledVector(c.v, dt); c.r += dt * 5; } sc.setScalar(c.on ? 1 : 0); e.set(c.r, c.r * 0.7, 0); m.compose(c.p, q.setFromEuler(e), sc); this.confeti.setMatrixAt(i, m); });
    this.confeti.instanceMatrix.needsUpdate = true;
    if (this.chispas.visible) {
      this.ch.forEach((c, i) => { const k = this.t - c.t0, on = k > 0 && k < 2; if (on) { c.p.addScaledVector(c.v, dt); c.v.y -= 14 * dt; c.v.multiplyScalar(1 - dt * 0.8); } sc.setScalar(on ? Math.max(0.1, 1.6 - k * 0.8) : 0); m.compose(c.p, q.identity(), sc); this.chispas.setMatrixAt(i, m); });
      this.chispas.instanceMatrix.needsUpdate = true;
    }
  }
  dispose() { for (const o of [this.publico, this.confeti, this.chispas]) { this.scene.remove(o); if (o.geometry !== this._gd) { o.geometry.dispose(); if (o !== this.publico) this._gd = o.geometry; } o.material.dispose(); } }
}
