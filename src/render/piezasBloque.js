// Dibujo de las PIEZAS de la carrera (race/piezas.js): herraduras, vallas que se rompen, tiras de turbo animadas y puertas de color por riesgo.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';
export const COLOR_RIESGO = { rojo: 0xe8402c, ambar: 0xf5a81c, verde: 0x3fb54e };
const NOMBRE = { puente: 'PUENTE', vado: 'VADO', paso: 'PASO', calle: 'CALLE', salto: '¡SALTO!' };
const VC = () => new THREE.MeshLambertMaterial({ vertexColors: true });
function herraduraGeo() { // arco de bloques dorado con las puntas abiertas, de pie
  const p = [], n = 9; for (let i = 0; i < n; i++) { const a = -0.62 + (Math.PI + 1.24) * i / (n - 1), x = Math.cos(a) * 0.62, y = 1.15 + Math.sin(a) * 0.72; p.push([0.34, 0.34, 0.24, i % 2 ? 0xffd23a : 0xffe680, x, y, 0, 0, 0, a]); }
  for (const s of [-1, 1]) p.push([0.42, 0.22, 0.28, 0xfff2b0, s * 0.52, 0.62, 0]); return hornear(p);
}
const VALLAS = { // [poste, travesaños, detalle]
  playa: [0x8a6a48, 0xd8b98a, 0x3aa6c8], desierto: [0x7a4526, 0xc98a52, 0xf0e0c0], montana: [0x5a3d24, 0x8a5f38, 0x6fae4a], llanura: [0xf4f0e6, 0xffffff, 0xe0483a], pantano: [0x4a3a26, 0x7a6038, 0x6a9a3a], invierno: [0x6a4a30, 0x9a7048, 0xffffff], ciudad: [0x3a3f4a, 0xf2d23c, 0xe0402c],
};
export function vallaGeo(decor, W) {
  const [a, b, c] = VALLAS[decor] || VALLAS.llanura, p = [], n = Math.round(W / 2.75);
  for (let i = 0; i <= n; i++) { const x = -W / 2 + W * i / n; p.push([0.26, 1.15, 0.26, a, x, 0.55, 0], [0.36, 0.14, 0.36, c, x, 1.18, 0]); }
  for (let i = 0; i < n; i++) { const x = -W / 2 + W * (i + 0.5) / n; for (const y of [0.45, 0.88]) p.push([W / n - 0.1, 0.2, 0.12, decor === 'ciudad' ? (i % 2 ? b : 0x22262e) : b, x, y, 0, 0, 0, (i % 2 ? 1 : -1) * 0.02]); }
  for (const s of [-1, 1]) p.push([0.4, 2.6, 0.4, a, s * (W / 2 + 0.5), 1.3, 0], [0.62, 0.42, 0.62, c, s * (W / 2 + 0.5), 2.7, 0], [0.06, 0.55, 0.9, c, s * (W / 2 + 0.5), 2.1, 0.55]); // mojones altos en los extremos: se ven venir
  return hornear(p);
}
function texFlechas() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, 40); g.lineTo(32, 8); g.lineTo(64, 40); g.lineTo(64, 62); g.lineTo(32, 30); g.lineTo(0, 62); g.closePath(); g.fill(); g.fillStyle = '#fff6c8'; g.beginPath(); g.moveTo(0, 40); g.lineTo(32, 8); g.lineTo(64, 40); g.lineTo(64, 46); g.lineTo(32, 14); g.lineTo(0, 46); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function texCartel(txt, col) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#' + new THREE.Color(col).getHexString(); g.fillRect(0, 0, 256, 64); g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 0, 256, 5); g.fillRect(0, 59, 256, 5);
  g.fillStyle = '#fff'; g.font = '900 38px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeText(txt, 128, 34); g.fillText(txt, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class PiezasFx {
  constructor(scene, stage, track, alt) {
    const P = this.P = track.piezas; this.alt = alt; this.g = new THREE.Group(); this.g.name = 'piezas'; scene.add(this.g); this.o = new THREE.Object3D(); this.vuelo = [];
    if (!P?.herraduras.length) return;
    this.alturaDe = q => q.y > 0.05 && q.base === undefined ? 0 : 0;
    // herraduras
    const hg = herraduraGeo(), hm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x9a6a00, emissiveIntensity: 0.75 }); this.her = new THREE.InstancedMesh(hg, hm, P.herraduras.length); this.her.frustumCulled = false; this.her.castShadow = true; this.g.add(this.her);
    this.base = new Float32Array(P.herraduras.length); P.herraduras.forEach((q, i) => { const b = (track.bandas || []).find(b => b.tipo === 'barranco' && Math.abs((q.x - b.cx) * b.nx + (q.z - b.cz) * b.nz) < b.ancho / 2 + 2); this.base[i] = (b && q.y > 0 ? 0 : Math.max(-0.4, alt(q.x, q.z))) + q.y; }); // sobre el tajo cuentan desde la orilla, no desde el fondo
    this.fase = new Float32Array(P.herraduras.length).fill(0); P.herraduras.forEach((q, i) => this.her2(i, 0)); this.her.instanceMatrix.needsUpdate = true;
    // vallas (cada rota se esconde y suelta tablas)
    if (P.vallas.length) { this.val = new THREE.InstancedMesh(vallaGeo(stage.decor, P.vallas[0].ancho), VC(), P.vallas.length); this.val.castShadow = this.val.receiveShadow = true; this.val.frustumCulled = false; this.g.add(this.val); this.rotas = new Uint8Array(P.vallas.length); P.vallas.forEach((v, i) => this.valla(i, 1)); this.val.instanceMatrix.needsUpdate = true; }
    this.tablas = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.2, 0.16), new THREE.MeshLambertMaterial({ color: (VALLAS[stage.decor] || VALLAS.llanura)[1] }), 40); this.tablas.frustumCulled = false; this.tab = Array.from({ length: 40 }, () => ({ t: 0 })); this.nTab = 0; this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < 40; i++) this.tablas.setMatrixAt(i, this.o.matrix); this.g.add(this.tablas);
    // tiras de turbo: una sola malla plegada al terreno, con flechas que corren
    if (P.tiras.length) {
      const pos = [], uv = [], idx = []; for (const t of P.tiras) { const s = Math.sin(t.h), c = Math.cos(t.h), nx = 4, nz = 6, b = pos.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = (i / nx - 0.5) * 6, v = (j / nz - 0.5) * 9, x = t.x + s * v + c * u, z = t.z + c * v - s * u; pos.push(x, alt(x, z) + 0.13, z); uv.push(i / nx * 2, j / nz * 3); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); this.tex = texFlechas(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.tex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.renderOrder = 1; this.g.add(m);
      const bg = hornear([[0.35, 0.35, 9.2, 0xfff0c0, -3.15, 0.18, 0], [0.35, 0.35, 9.2, 0xfff0c0, 3.15, 0.18, 0], ...[-4.4, 4.4].flatMap(z => [-3.15, 3.15].map(x => [0.5, 1.1, 0.5, 0xff7a1a, x, 0.55, z]))]), bi = new THREE.InstancedMesh(bg, VC(), P.tiras.length); P.tiras.forEach((t, i) => { this.o.position.set(t.x, alt(t.x, t.z), t.z); this.o.rotation.set(-Math.atan((alt(t.x + Math.sin(t.h) * 4, t.z + Math.cos(t.h) * 4) - alt(t.x - Math.sin(t.h) * 4, t.z - Math.cos(t.h) * 4)) / 8), 0, 0); this.o.rotation.order = 'YXZ'; this.o.rotation.y = t.h; this.o.scale.setScalar(1); this.o.updateMatrix(); bi.setMatrixAt(i, this.o.matrix); }); bi.castShadow = true; this.g.add(bi);
    }
    // puertas: dos postes altos y cartel con el nombre del cruce, del color de su riesgo
    const post = [], carteles = new Map(); for (const q of P.puertas) { const W = q.ancho / 2 + 1.6, s = Math.sin(q.h), c = Math.cos(q.h), y0 = alt(q.x, q.z), col = COLOR_RIESGO[q.riesgo]; for (const e of [-1, 1]) { const x = q.x + c * W * e, z = q.z - s * W * e, y = Math.min(alt(x, z), y0); for (let k = 0; k < 5; k++) post.push([0.55, 1.7, 0.55, k % 2 ? 0xffffff : col, x, y + 0.85 + k * 1.7, z, q.h]); post.push([0.9, 0.5, 0.9, 0x2a2a34, x, y + 0.2, z, q.h], [0.8, 0.8, 0.8, 0xffd84a, x, y + 9, z, q.h + 0.78]); }
      post.push([W * 2 + 0.5, 0.3, 0.3, 0x2a2a34, q.x, y0 + 8.3, q.z, q.h], [W * 2 + 0.5, 0.18, 0.2, 0x2a2a34, q.x, y0 + 6.35, q.z, q.h]); const k = q.tipo + q.riesgo; (carteles.get(k) || carteles.set(k, []).get(k)).push({ q, y: y0 + 7.3, w: Math.min(W * 2 - 0.2, 11) }); }
    if (post.length) { const m = new THREE.Mesh(hornear(post), VC()); m.castShadow = true; this.g.add(m); }
    for (const l of carteles.values()) { const pos = [], uv = [], idx = []; for (const { q, y, w } of l) for (const cara of [0, 1]) { const h = q.h + (cara ? 0 : Math.PI), s = Math.sin(h), c = Math.cos(h), b = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(q.x + c * u * w / 2 + s * 0.12, y + v * 0.85, q.z - s * u * w / 2 + c * 0.12); uv.push((u + 1) / 2, (v + 1) / 2); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const { q } = l[0]; this.g.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: texCartel(NOMBRE[q.tipo] || '', COLOR_RIESGO[q.riesgo]) }))); }
  }
  her2(i, t, pop = 0) { const q = this.P.herraduras[i], o = this.o; o.position.set(q.x, this.base[i] + 0.25 + Math.sin(t * 2.6 + i * 0.5) * 0.14 + pop * 3.2, q.z); o.rotation.set(0, t * 2.4 + i * 0.35 + pop * 9, 0); o.rotation.order = 'YXZ'; o.scale.setScalar(pop > 0 ? Math.max(0, 1.25 * (1 - pop)) : 1); o.updateMatrix(); this.her.setMatrixAt(i, o.matrix); }
  valla(i, e) { const v = this.P.vallas[i], o = this.o, s = Math.sin(v.h), c = Math.cos(v.h); o.position.set(v.x, this.alt(v.x, v.z) - 0.05, v.z); o.rotation.order = 'YXZ'; o.rotation.set(0, v.h, Math.atan((this.alt(v.x + c * 4, v.z - s * 4) - this.alt(v.x - c * 4, v.z + s * 4)) / 8)); o.scale.setScalar(e); o.updateMatrix(); this.val.setMatrixAt(i, o.matrix); }
  reiniciar() { if (!this.her) return; this.fase.fill(0); for (let i = 0; i < this.fase.length; i++) this.her2(i, 0); this.her.instanceMatrix.needsUpdate = true; if (this.val) { this.rotas.fill(0); this.P.vallas.forEach((v, i) => this.valla(i, 1)); this.val.instanceMatrix.needsUpdate = true; } }
  update(dt, t, piezas, jug) {
    if (!this.her) return; const T = piezas.tomadas, H = this.P.herraduras; let cambia = false;
    for (let i = 0; i < H.length; i++) { const q = H[i]; if (T[i]) { if (this.fase[i] < 1) { this.fase[i] = Math.min(1, this.fase[i] + dt * 3.2); this.her2(i, t, Math.max(0.001, this.fase[i])); cambia = true; } continue; } if (Math.abs(q.z - jug.z - 40) < 110 && Math.abs(q.x - jug.x) < 90) { this.her2(i, t); cambia = true; } } // solo giran las cercanas
    if (cambia) this.her.instanceMatrix.needsUpdate = true;
    if (this.tex) this.tex.offset.y = (this.tex.offset.y - dt * 1.6) % 1;
    if (this.val) this.P.vallas.forEach((v, i) => { if (v.rota && !this.rotas[i]) { this.rotas[i] = 1; this.valla(i, 0); this.val.instanceMatrix.needsUpdate = true; const y = this.alt(v.x, v.z); for (let k = 0; k < 9; k++) { const b = this.tab[this.nTab++ % 40], u = (k / 8 - 0.5) * v.ancho; Object.assign(b, { t: 1.6, x: v.x + Math.cos(v.h) * u, z: v.z - Math.sin(v.h) * u, y: y + 0.4 + (k % 3) * 0.3, y0: y, vx: (v.vx || 0) * (0.5 + Math.random() * 0.5) + (Math.random() - 0.5) * 6, vz: (v.vz || 0) * (0.5 + Math.random() * 0.5) + (Math.random() - 0.5) * 6, vy: 5 + Math.random() * 6, r: Math.random() * 6, w: (Math.random() - 0.5) * 16 }); } } });
    let viva = false; this.tab.forEach((b, i) => { if (b.t <= 0) return; viva = true; b.t -= dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; if (b.y < b.y0 + 0.1) { b.y = b.y0 + 0.1; b.vy *= -0.35; b.vx *= 0.6; b.vz *= 0.6; b.w *= 0.6; } b.r += b.w * dt; const o = this.o; o.position.set(b.x, b.y, b.z); o.rotation.set(b.r, b.r * 0.7, b.r * 0.4); o.scale.setScalar(b.t > 0 ? Math.min(1, b.t * 2) : 0); o.updateMatrix(); this.tablas.setMatrixAt(i, o.matrix); }); if (viva) this.tablas.instanceMatrix.needsUpdate = true;
  }
}
