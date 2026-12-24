// GRADAS: tribunas con tejadillo, público animado por GPU, torre de jueces, banderas al viento y globos en salida, meta y líneas de sprint.
// Todo instanciado: tribunas (1 dibujo por estilo), gente (1 por zona), banderas (1), globos (1). La gente salta y hace la ola en el shader.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hornear } from './escenarioBloque.js';
import { enRuta } from '../race/piezas.js';
import { SPRINT_T } from '../race/sprints.js';
const E = { // madera, hierro/remate, telas (2), nieve
  playa: { m: 0xb98a5a, m2: 0x8a6238, r: 0xf4ead2, t: [0x1f78d0, 0xfff3d6], b: 0xffc52e }, desierto: { m: 0xa8683c, m2: 0x74431f, r: 0xf0d8a8, t: [0xc8322a, 0xffe9c0], b: 0xf0a030 },
  montana: { m: 0x8a6642, m2: 0x5a3c22, r: 0xe8e0d0, t: [0x2a7a52, 0xfff3d6], b: 0xffc52e }, llanura: { m: 0xb07a48, m2: 0x7a4a26, r: 0xfff6e2, t: [0xd23a30, 0xfff3d6], b: 0x2b6fd4 },
  pantano: { m: 0x7a6242, m2: 0x4e3a24, r: 0xe0d8b8, t: [0x1f8a86, 0xf6efd0], b: 0xe8a830 }, invierno: { m: 0x7e5c3e, m2: 0x4e3422, r: 0xf2f6fa, t: [0x2c62b8, 0xf6fafe], b: 0xd23a30, nieve: true },
  ciudad: { m: 0x6a4a34, m2: 0x3a2c2a, r: 0xd8b048, t: [0xb8202c, 0xf8efdc], b: 0x24408e },
};
export const ESTILOS = E;
export const FILAS = 7, LARGO = 12, FONDO = 1.05, ALTO = 0.72, ALTO_META = 0.95;
const mez = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
// Tribuna: origen en el borde de la pista, mirando a −X (la gente mira hacia −X); crece hacia +X. `alto` = subida por fila.
export function tribunaGeo(e, alto = ALTO, techo = true) {
  const p = [], H = FILAS * alto, D = FILAS * FONDO, y0 = 1.3, L = LARGO;
  p.push([0.18, 1.5, L, e.m2, 0.1, 0.55, 0], [0.16, 0.16, L, e.r, 0.05, 2.25, 0], [0.12, 0.12, L, e.r, 0.05, 1.8, 0]); for (let i = 0; i <= 6; i++) p.push([0.16, 1.1, 0.16, e.r, 0.05, 1.8, -L / 2 + 0.08 + i * (L - 0.16) / 6]); // baranda
  for (let i = 0; i < 6; i++) { const z = -L / 2 + 1 + i * 2; p.push([0.1, 0.95, 1.98, e.t[i % 2], -0.02, 0.86, z]); for (let q = 0; q < 2; q++) p.push({ g: new THREE.CylinderGeometry(0.5, 0.5, 0.09, 10, 1, false, 0, Math.PI), c: e.t[i % 2], p: [-0.03, 0.4, z - 0.5 + q], r: [0, 0, -Math.PI / 2] }); p.push([0.12, 0.1, 2, e.b, -0.04, 1.33, z]); } // tela con festones
  for (let f = 0; f < FILAS; f++) { const x = 0.7 + f * FONDO, y = y0 + f * alto; p.push([FONDO, 0.16, L, f % 2 ? e.m : mez(e.m, 0x000000, 0.1), x, y - 0.08, 0], [0.1, alto, L, mez(e.m2, 0x000000, 0.12), x - FONDO / 2, y - alto / 2, 0]); }
  for (const z of [-L / 2 + 0.1, L / 2 - 0.1]) { p.push([D, 0.2, 0.2, e.m2, 0.7 + D / 2 - FONDO / 2, y0 + H / 2 - 0.5, z, 0, 0, Math.atan2(H, D)]); for (let f = 1; f < FILAS; f += 2) { const h = y0 + f * alto; p.push([0.24, h, 0.24, e.m2, 0.6 + f * FONDO, h / 2 - 0.1, z]); } p.push([D * 0.95, 0.14, 0.14, e.m2, D / 2 + 0.3, H * 0.34, z, 0, 0, 0.5]); }
  p.push([0.2, H + y0 + 1.4, L, mez(e.m2, 0x000000, 0.18), D + 0.35, (H + y0 + 1.4) / 2, 0]); for (let i = 0; i < 7; i++) p.push([0.12, H + y0 + 1.4, 0.14, e.m, D + 0.22, (H + y0 + 1.4) / 2, -L / 2 + 0.9 + i * 1.7]); // fondo de tablas
  if (techo) { const T = H + y0 + 3.2, w = D * 0.86, inc = 0.13; for (const z of [-L / 2 + 0.15, 0, L / 2 - 0.15]) { p.push([0.26, T, 0.26, e.r, D + 0.3, T / 2, z], [0.2, T - H * 0.42 - y0, 0.2, e.r, D * 0.42, (T + H * 0.42 + y0) / 2 - 0.2, z]); p.push([1.6, 0.16, 0.16, e.r, D * 0.42 + 0.6, T - 0.9, z, 0, 0, 0.75]); }
    for (let i = 0; i < 12; i++) { const z = -L / 2 + 0.5 + i, c = e.t[i % 2]; p.push([w, 0.14, 1.002, e.nieve ? mez(c, 0xffffff, 0.25) : c, D + 0.4 - w / 2, T - 0.05 + w * inc / 2, z, 0, 0, -inc]); p.push({ g: new THREE.CylinderGeometry(0.5, 0.5, 0.1, 10, 1, false, 0, Math.PI), c, p: [D + 0.42 - w, T + w * inc - 0.06, z], r: [0, 0, -Math.PI / 2] }); if (e.nieve) p.push([w * 0.8, 0.26, 1.002, 0xf6fafe, D + 0.8 - w / 2, T + 0.12 + w * inc / 2, z, 0, 0, -inc]); }
    p.push([0.2, 0.3, L + 0.1, e.b, D + 0.42 - w, T + w * inc + 0.12, 0], [0.24, 0.24, L + 0.1, e.r, D + 0.42, T, 0]); }
  return hornear(p);
}
// Valla con gente de pie detrás (calles de Nueva York y líneas de sprint).
const vallaPublico = e => { const p = [], L = LARGO; p.push([0.14, 0.14, L, e.r, 0, 1.25, 0], [0.1, 0.8, L - 0.3, e.t[1], 0, 0.72, 0]); for (let i = 0; i < 6; i++) p.push([0.11, 0.8, 1, e.t[0], 0, 0.72, -L / 2 + 1 + i * 2]); for (let i = 0; i <= 4; i++) p.push([0.2, 1.4, 0.2, e.m2, 0, 0.65, -L / 2 + 0.1 + i * (L - 0.2) / 4]); return hornear(p); };
// Torre de jueces: caseta de madera en alto con reloj, campana y escalera.
function torreGeo(e) {
  const p = [], H = 7; for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) p.push([0.36, H, 0.36, e.m2, x, H / 2, z]); for (const s of [-1, 1]) { p.push([4.6, 0.18, 0.18, e.m2, 0, H * 0.4, s * 1.8, 0, 0, 0.9], [4.6, 0.18, 0.18, e.m2, 0, H * 0.4, s * 1.8, 0, 0, -0.9]); p.push([0.18, 0.18, 4.6, e.m2, s * 1.8, H * 0.4, 0, 0, 0.9, 0]); }
  p.push([5, 0.3, 5, e.m, 0, H, 0], [4.4, 1.1, 0.14, e.t[0], 0, H + 0.75, -2.3], [4.4, 1.1, 0.14, e.t[0], 0, H + 0.75, 2.3], [0.14, 1.1, 4.4, e.t[0], -2.3, H + 0.75, 0], [0.14, 1.1, 4.4, e.t[0], 2.3, H + 0.75, 0], [4.8, 0.14, 4.8, e.r, 0, H + 1.36, 0]);
  for (const x of [-2.2, 2.2]) for (const z of [-2.2, 2.2]) p.push([0.26, 3.4, 0.26, e.r, x, H + 1.8, z]); p.push([5.6, 0.3, 5.6, e.r, 0, H + 3.6, 0]); p.push({ g: new THREE.ConeGeometry(4, 2.4, 4), c: e.t[0], p: [0, H + 4.95, 0], r: [0, Math.PI / 4, 0] }); if (e.nieve) p.push({ g: new THREE.ConeGeometry(3, 1.8, 4), c: 0xf6fafe, p: [0, H + 5.4, 0], r: [0, Math.PI / 4, 0] });
  for (const s of [-1, 1]) { p.push({ g: new THREE.CylinderGeometry(1.15, 1.15, 0.2, 20), c: e.b, p: [0, H + 4.3, s * 2.55], r: [Math.PI / 2, 0, 0] }, { g: new THREE.CylinderGeometry(0.98, 0.98, 0.24, 20), c: 0xfffdf2, p: [0, H + 4.3, s * 2.56], r: [Math.PI / 2, 0, 0] }); p.push([0.12, 0.8, 0.06, 0x1a1a22, 0, H + 4.62, s * 2.72], [0.6, 0.12, 0.06, 0x1a1a22, 0.26, H + 4.3, s * 2.72]); } // relojes
  for (let i = 0; i < 9; i++) p.push([1, 0.12, 0.12, e.m, 0, 0.5 + i * 0.75, -2.1]); for (const s of [-0.5, 0.5]) p.push([0.12, H, 0.12, e.m, s, H / 2, -2.1]); return hornear(p);
}
// ---- Gente -------------------------------------------------------------------------------------------------------
const PARTE = { ropa: 0, piel: 1, gorro: 2, pantalon: 3, tela: 4, pelo: 5 };
function personaGeo() {
  const g = [], pon = (w, h, d, x, y, z, parte, brazo = 0) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z), n = b.attributes.position.count, a = new Float32Array(n * 2); b.deleteAttribute('uv'); for (let i = 0; i < n; i++) { a[i * 2] = parte; a[i * 2 + 1] = brazo; } b.setAttribute('aParte', new THREE.BufferAttribute(a, 2)); g.push(b); };
  pon(0.3, 0.55, 0.5, 0, 0.27, 0, PARTE.pantalon); pon(0.34, 0.72, 0.6, 0, 0.9, 0, PARTE.ropa); pon(0.42, 0.42, 0.44, 0, 1.5, 0, PARTE.piel); pon(0.3, 0.2, 0.48, 0.09, 1.7, 0, PARTE.pelo); for (const s of [-1, 1]) { const b = new THREE.PlaneGeometry(0.08, 0.08).rotateY(-Math.PI / 2).toNonIndexed().translate(-0.216, 1.54, 0.1 * s), a = new Float32Array(12); b.deleteAttribute('uv'); for (let i = 0; i < 6; i++) a[i * 2] = PARTE.pantalon; b.setAttribute('aParte', new THREE.BufferAttribute(a, 2)); g.push(b); }
  pon(0.72, 0.07, 0.72, 0, 1.76, 0, PARTE.gorro); pon(0.42, 0.26, 0.42, 0, 1.9, 0, PARTE.gorro); pon(0.18, 0.62, 0.17, 0, -0.26, 0, PARTE.ropa, 1); pon(0.18, 0.18, 0.17, 0, -0.62, 0, PARTE.piel, 1); pon(0.18, 0.62, 0.17, 0, -0.26, 0, PARTE.ropa, -1); pon(0.18, 0.18, 0.17, 0, -0.62, 0, PARTE.piel, -1);
  pon(0.05, 1.1, 0.05, 0, -1.0, 0, PARTE.pantalon, 2); pon(0.03, 0.5, 0.8, 0, -1.35, 0.4, PARTE.tela, 2); return mergeGeometries(g);
}
let matGente = null; export const uGente = { uT: { value: 0 }, uEmo: { value: 0.25 }, uFoco: { value: new THREE.Vector2() } };
function materialGente() {
  if (matGente) return matGente; matGente = new THREE.MeshLambertMaterial({ color: 0xffffff });
  matGente.onBeforeCompile = s => { Object.assign(s.uniforms, uGente);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aParte; attribute vec4 aRasgo; attribute vec3 aRopa, aPiel, aGorro; uniform float uT, uEmo; uniform vec2 uFoco; varying vec3 vCol;`).replace('#include <begin_vertex>', `vec3 transformed = position; { vec4 w0 = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float cerca = 1.0 - smoothstep(12.0, 55.0, distance(w0.xz, uFoco)), em = clamp(uEmo + cerca * 0.75, 0.0, 1.0) * (0.55 + 0.45 * aRasgo.y), ola = max(0.0, sin(w0.z * 0.16 - uT * 2.6)), f = aRasgo.x * 6.283;
  float salto = abs(sin(uT * (5.0 + aRasgo.y * 2.0) + f)) * 0.42 * em + pow(ola, 6.0) * 0.4; float lado = sign(aParte.y); int pt = int(aParte.x + 0.5);
  if (abs(aParte.y) > 0.5) { float sube = max(em, pow(ola, 4.0)), a = mix(0.35, 2.7 + 0.35 * sin(uT * 9.0 + f + lado), smoothstep(0.25, 0.75, sube)); if (abs(aParte.y) > 1.5) { a = 2.95 + 0.3 * sin(uT * 7.0 + f); lado = 1.0; transformed *= step(0.82, aRasgo.w); } float c = cos(a), s = sin(a); transformed = vec3(transformed.x - s * 0.12, transformed.y * c, transformed.y * -s * lado * 0.55 + transformed.z); transformed += vec3(0.0, 1.18, lado * 0.38); }
  if (pt == 2) { transformed.y -= 1.7; transformed *= step(0.38, aRasgo.z); transformed.xz *= aRasgo.z > 0.7 ? 1.0 : 0.72; transformed.y += 1.7; }
  transformed.y = transformed.y * (0.9 + 0.2 * aRasgo.w) + salto; transformed.z += sin(uT * 2.2 + f) * 0.05 * transformed.y;
  vCol = pt == 0 ? aRopa : pt == 1 ? aPiel : pt == 2 ? aGorro : pt == 3 ? aRopa * 0.32 : pt == 4 ? vec3(1.0, 0.86, 0.3) : aGorro * 0.6; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vCol;'); };
  matGente.userData.compartida = true; return matGente;
}
const ROPA = [0xc8322a, 0x2b6fd4, 0xf2c230, 0x2e8a52, 0xd8609a, 0xf08a28, 0x6a3a9a, 0xf4f0e6, 0x7a4a2a, 0x3a9aa8, 0x2a2e40, 0xe8dcc0], PIEL = [0xf3c9a0, 0xe8b98c, 0x9a5a34, 0xf5d6b8, 0xc08a60, 0x70442a], GORRO = [0x6a4424, 0x2a2420, 0xb08a58, 0xe8dcc0, 0x4a3020, 0x8a2a24, 0x303a58];
let _persona; export function gente(sitios, seed = 7) { // sitios: [{x,y,z,rumbo}]
  const n = sitios.length, g = (_persona ||= personaGeo()).clone(); let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, c = new THREE.Color(), A = (k, w) => { const a = new Float32Array(n * w); g.setAttribute(k, new THREE.InstancedBufferAttribute(a, w)); return a; }, ra = A('aRasgo', 4), ro = A('aRopa', 3), pi = A('aPiel', 3), go = A('aGorro', 3), m = new THREE.InstancedMesh(g, materialGente(), n), o = new THREE.Object3D();
  sitios.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.y = (q.rumbo || 0) + (r() - 0.5) * 0.5; o.updateMatrix(); m.setMatrixAt(i, o.matrix); ra.set([r(), r(), r(), r()], i * 4); c.set(ROPA[r() * ROPA.length | 0]).toArray(ro, i * 3); c.set(PIEL[r() * PIEL.length | 0]).toArray(pi, i * 3); c.set(GORRO[r() * GORRO.length | 0]).toArray(go, i * 3); });
  m.userData.superficie = true; /* sin sombra propia: son muchos */ m.name = 'publico'; m.computeBoundingSphere(); m.boundingSphere.radius += 3; return m;
}
// ---- Banderas al viento ---------------------------------------------------------------------------------------------
function banderas(l) { // l: [{x,y,z,c1,c2,rumbo,esc}] · tela a dos franjas con pico
  const g = new THREE.PlaneGeometry(2.6, 1.5, 8, 3).translate(1.3, 0, 0), n = l.length, a1 = new Float32Array(n * 3), a2 = new Float32Array(n * 3), c = new THREE.Color(); g.setAttribute('aA', new THREE.InstancedBufferAttribute(a1, 3)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(a2, 3));
  const mt = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); mt.onBeforeCompile = s => { s.uniforms.uT = uGente.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aA, aB; uniform float uT; varying vec3 vA, vB; varying vec2 vQ;').replace('#include <begin_vertex>', 'vec3 transformed = position; { vec4 w0 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float k = position.x / 2.6, f = uT * 6.0 + w0.x * 0.7 + w0.z * 0.4; transformed.z += sin(k * 6.0 - f) * 0.24 * k; transformed.y += sin(k * 4.0 - f * 0.8) * 0.1 * k - k * k * 0.18; vA = aA; vB = aB; vQ = vec2(k, position.y / 1.5 + 0.5); }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vA, vB; varying vec2 vQ;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vQ.x > 1.0 - 0.28 * (1.0 - abs(vQ.y - 0.5) * 2.0)) discard; diffuseColor.rgb *= abs(vQ.y - 0.5) < 0.17 ? vB : vA;'); };
  const m = new THREE.InstancedMesh(g, mt, n), o = new THREE.Object3D(); l.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.y = q.rumbo || 0; o.scale.setScalar(q.esc || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.set(q.c1).toArray(a1, i * 3); c.set(q.c2).toArray(a2, i * 3); }); m.name = 'banderas'; m.userData.superficie = true; m.frustumCulled = false; return m;
}
// ---- Globos aerostáticos ---------------------------------------------------------------------------------------------
function globoGeo(a, b) {
  const g = new THREE.SphereGeometry(6, 24, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - 0.5 * Math.pow(-y / 6, 1.6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.35); } } const gg = g.toNonIndexed(); gg.deleteAttribute('uv'); gg.computeVertexNormals(); const q = gg.attributes.position, col = new Float32Array(q.count * 3), c = new THREE.Color();
  for (let i = 0; i < q.count; i += 3) { const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3, s = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 6)); c.set(Math.abs(y - 0.6) < 0.8 ? 0xffc93c : s % 2 ? a : b); for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3); } gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cesta = hornear([[2, 1.5, 2, 0x8a5a30, 0, -11.6, 0], [2.3, 0.25, 2.3, 0x5a3418, 0, -10.8, 0], ...[[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].map(([x, z]) => [0.08, 3, 0.08, 0x5a3418, x, -9.4, z])]); const m = mergeGeometries([gg, cesta]); m.userData.compartida = true; return m;
}
export class Gradas {
  constructor(scene, stage, track, alt, { ligero = false } = {}) {
    const e = E[stage.decor] || E.llanura, G = this.g = new THREE.Group(), VC = new THREE.MeshLambertMaterial({ vertexColors: true }), dens = ligero ? 0.55 : 0.86, M = track.meta, ciudad = stage.decor === 'ciudad'; G.name = 'gradas'; this.t = 0; this.emo = 0.2; this.globos = []; this.sitios = { ini: { x: 0, z: 6 }, fin: { x: M.x, z: M.z - 20 } }; this.solidos = []; const flags = [], rnd = (() => { let s = 31 + stage.id * 17; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const o = new THREE.Object3D(), inst = (geo, l) => { if (!l.length) return; const m = new THREE.InstancedMesh(geo, VC, l.length); l.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.rumbo || 0, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); return m; };
    // sitios de una tribuna: s = lado (+1 derecha en X, −1 izquierda)
    const llena = (q, s, alto, out) => { for (let f = 0; f < FILAS; f++) for (let k = 0; k < 14; k++) { if (rnd() > dens || k === 7) continue; out.push({ x: q.x + s * (0.75 + f * FONDO), y: q.y + 1.3 + f * alto, z: q.z - LARGO / 2 + 0.6 + k * 0.83 + (f % 2) * 0.35, rumbo: s > 0 ? 0 : Math.PI }); } };
    const pie = (q, s, out, filas = 2) => { for (let f = 0; f < filas; f++) for (let k = 0; k < 14; k++) if (rnd() < dens) out.push({ x: q.x + s * (0.75 + f * 0.8), y: q.y + f * 0.06, z: q.z - LARGO / 2 + 0.5 + k * 0.84 + f * 0.4, rumbo: s > 0 ? 0 : Math.PI }); };
    const lado = (l, s) => ({ x: l.x, y: l.y, z: l.z, rumbo: s > 0 ? 0 : Math.PI });
    // Salida: cinco tribunas por lado, ya en terreno llano
    const x0 = 37, dSal = [], pI = [], pD = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const z = -24 + i * (LARGO + 0.6), x = s * x0, y = Math.min(alt(x, z), alt(x + s * 7, z)) - 0.05; dSal.push(lado({ x, y, z }, s)); llena({ x, y, z }, s, ALTO, s < 0 ? pI : pD); for (const k of [-3.2, 3.2]) this.solidos.push({ tipo: 'roca_grande', x: x + s * 4.6, z: z + k, r: 4, bajo: false, oculto: true }); for (const dz of [-5.6, 0, 5.6]) flags.push({ x: x + s * 7.7, y: y + 10.8, z: z + dz, c1: e.t[0], c2: e.b, rumbo: 0.4, esc: 0.9 }); }
    this.mSal = inst(tribunaGeo(e, ALTO), dSal); if (pI.length) G.add(gente(pI, 11), gente(pD, 23));
    const yT = alt(-31, 24), torres = [{ x: -31, y: yT, z: 24 }]; this.solidos.push({ tipo: 'roca_grande', x: -31, z: 24, r: 3, bajo: false, oculto: true });
    // Meta: tribunas empinadas pegadas a las paredes del embudo; en la ciudad, vallas con gente de pie en las aceras
    const emb = stage.embudo?.ancho || 60, xm = emb / 2, dM = [], mI = [], mD = [], dv = [];
    if (!ciudad) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = M.z - 62 + i * (LARGO + 0.4), x = M.x + s * (xm - 1.6), y = alt(M.x + s * (xm - 3), z) + 0.55; if (z > M.z + 3) continue; if (Math.abs(z - M.z) < 7.5) continue; dM.push(lado({ x, y, z }, s)); llena({ x, y, z }, s, ALTO_META, s < 0 ? mI : mD); for (const dz of [-5.6, 0, 5.6]) flags.push({ x: x + s * 7.7, y: y + 13, z: z + dz, c1: e.t[0], c2: e.b, rumbo: 0.4, esc: 1 }); }
    else for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = M.z - 104 + i * (LARGO + 0.3), x = M.x + s * (xm - 2.6), y = alt(x, z); if (Math.abs(z - M.z) < 6) continue; dv.push({ x, y, z }); pie({ x, y, z }, s, s < 0 ? mI : mD, 3); }
    this.mFin = inst(tribunaGeo(e, ALTO_META), dM); if (mI.length) G.add(gente(mI, 31), gente(mD, 43));
    if (!ciudad) torres.push({ x: M.x + xm - 5, y: alt(M.x + xm - 5, M.z + 9), z: M.z + 9 });
    // Líneas de sprint: corrillos detrás de vallas, fuera de las rutas
    if (track.sinCamino && !ciudad) for (const [k, T] of SPRINT_T.entries()) { const z = T * stage.largo, sp = []; let n = 0; for (let x = -150; x <= 150 && n < (ligero ? 3 : 5); x += 23) { const xx = x + rnd() * 8; if (enRuta(track, xx, z + 7, 13) || track.relieve?.muro(xx, z + 7) || track.relieve?.muro(xx + 4, z + 7) || Math.abs(alt(xx + 3, z + 7) - alt(xx - 3, z + 7)) > 1.2 || track.rios?.some(r => dSeg(r, xx, z + 7) < r.ancho / 2 + 6)) continue; const y = alt(xx, z + 7) - 0.05, s = xx > 0 ? 1 : -1; dv.push({ x: xx, y, z: z + 7 }); pie({ x: xx, y, z: z + 7 }, s, sp, 2); this.solidos.push({ tipo: 'roca_grande', x: xx + s, z: z + 4, r: 1.6, bajo: false, oculto: true }, { tipo: 'roca_grande', x: xx + s, z: z + 10, r: 1.6, bajo: false, oculto: true }); n++; } if (sp.length) G.add(gente(sp, 53 + k)); }
    inst(vallaPublico(e), dv); inst(torreGeo(e), torres); for (const t of torres) { flags.push({ x: t.x, y: t.y + 14.6, z: t.z, c1: e.b, c2: e.t[1], rumbo: 0.4, esc: 1.5 }); }
    if (flags.length) { const l = flags.length, mast = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6).translate(0, -0.8, 0), new THREE.MeshLambertMaterial({ color: e.r }), l); flags.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(0, 0, 0); o.scale.setScalar(q.esc); o.updateMatrix(); mast.setMatrixAt(i, o.matrix); }); mast.userData.superficie = true; G.add(banderas(flags), mast); }
    // Globos sobre la salida y la meta (de lejos sirven para orientarse)
    const gl = [[-62, 46, 60, 1], [70, 58, 95, 1.2], [-105, 74, 150, 1.35], [M.x - 78, 62, M.z - 40, 1.25], [M.x + 86, 78, M.z - 10, 1.5], [M.x - 30, 96, M.z + 70, 1.3]]; [[e.t[0], e.t[1]], [e.b, 0xfff6e2]].forEach(([a, b], k) => { const l = gl.filter((_, i) => i % 2 === k), m = new THREE.InstancedMesh(globoGeo(a, b), VC, l.length); m.frustumCulled = false; m.userData.superficie = true; m.name = 'globos'; this.globos.push({ m, l }); G.add(m); });
    this.o = o; scene.add(G); this.mueveGlobos(); this.zonas = [[0, 46, -34, 38], [M.x, xm + 11, M.z - 76, M.z + 8]]; this.lejos = G.children.filter(m => m.boundingSphere && m.name !== 'globos');
  }
  // Quita árboles, rocas y demás decorado que caiga encima de las gradas o las tape (y su obstáculo invisible).
  despejar(raices, track) {
    const m = new THREE.Matrix4(), v = new THREE.Vector3(), dentro = (x, z) => this.zonas.some(([cx, r, a, b]) => Math.abs(x - cx) < r && z > a && z < b); for (const raiz of raices) { raiz?.updateMatrixWorld(true); raiz?.traverse(o => { if (!o.isInstancedMesh) return; o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.max.y - o.geometry.boundingBox.min.y < 1.2) return; let n = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (dentro(v.x, v.z)) { m.makeScale(0, 0, 0).setPosition(0, -60, 0); o.setMatrixAt(i, m); n++; } } if (n) o.instanceMatrix.needsUpdate = true; }); }
    if (track.decorGrande) track.decorGrande = track.decorGrande.filter(q => !dentro(q.x, q.z));
  }
  mueveGlobos() { const o = this.o; for (const { m, l } of this.globos) { l.forEach(([x, y, z, s], i) => { const t = this.t * 0.35 + i * 2 + x; o.position.set(x + Math.sin(t * 0.7) * 4, y + Math.sin(t) * 1.8, z + Math.cos(t * 0.5) * 3); o.rotation.set(Math.sin(t) * 0.03, t * 0.08, Math.cos(t * 0.8) * 0.03); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } }
  // Distancia del jugador al público más cercano de salida o meta (para el griterío) y animación
  update(dt, x, z, { cuenta = false, fin = false } = {}) { this.t += dt; uGente.uT.value = this.t; uGente.uFoco.value.set(x, z); const obj = fin ? 1 : cuenta ? 0.45 : 0.22; this.emo += (obj - this.emo) * Math.min(1, dt * 3); uGente.uEmo.value = this.emo; this.mueveGlobos(); for (const m of this.lejos) m.visible = Math.abs(m.boundingSphere.center.z - z) - m.boundingSphere.radius < 480; /* la meta no se dibuja desde la salida */ const S = this.sitios, d = Math.min(Math.hypot(x - S.ini.x, z - S.ini.z), Math.hypot(x - S.fin.x, z - S.fin.z)); return Math.max(0, 1 - Math.max(0, d - 25) / 90) * (fin ? 1 : 0.65); }
}
// Coso de la Arena: anillo de tribunas llenas mirando al centro, valla, banderas y globos.
export class GradasArena {
  constructor(scene, stage, radio, { ligero = false } = {}) {
    const e = E[stage.decor] || E.llanura, G = this.g = new THREE.Group(), VC = new THREE.MeshLambertMaterial({ vertexColors: true }), R0 = radio + 3.5, n = Math.round(6.283 * (R0 + 0.6) / (LARGO + 0.5)), o = this.o = new THREE.Object3D(), flags = [], sitios = []; let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; this.t = 0; this.emo = 0.4; this.globos = [];
    const im = new THREE.InstancedMesh(tribunaGeo(e, ALTO_META), VC, n); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = Math.cos(a) * R0, z = Math.sin(a) * R0, g = -a, c = Math.cos(g), q = Math.sin(g); o.position.set(x, 0, z); o.rotation.set(0, g, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); for (let f = 0; f < FILAS; f++) for (let k = 0; k < 14; k++) { if (r() > (ligero ? 0.45 : 0.8) || k === 7) continue; const lx = 0.75 + f * FONDO, lz = -LARGO / 2 + 0.6 + k * 0.83 + (f % 2) * 0.35; sitios.push({ x: x + lx * c + lz * q, y: 1.3 + f * ALTO_META, z: z - lx * q + lz * c, rumbo: g }); } flags.push({ x: Math.cos(a) * (R0 + 7.6), y: 13.4, z: Math.sin(a) * (R0 + 7.6), c1: i % 2 ? e.t[0] : e.b, c2: e.t[1], rumbo: 0.4, esc: 1.1 }); }
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im, gente(sitios, 91), banderas(flags)); [[e.t[0], e.t[1]], [e.b, 0xfff6e2]].forEach(([a, b], k) => { const l = k ? [[70, 60, 60, 1.2], [-40, 78, 110, 1.3]] : [[-80, 52, 30, 1.1], [30, 88, -90, 1.4], [-20, 60, -110, 1.2]], m = new THREE.InstancedMesh(globoGeo(a, b), VC, l.length); m.frustumCulled = false; m.userData.superficie = true; this.globos.push({ m, l }); G.add(m); }); scene.add(G); this.mueveGlobos();
  }
  animar(v = 1) { this.emo = Math.max(this.emo, v); }
  update(dt, x, z, { fin = false } = {}) { this.t += dt; uGente.uT.value = this.t; uGente.uFoco.value.set(x, z); this.emo += ((fin ? 1 : 0.3) - this.emo) * Math.min(1, dt * 0.9); uGente.uEmo.value = this.emo; this.mueveGlobos(); return 0.45 + this.emo * 0.5; }
}
GradasArena.prototype.mueveGlobos = Gradas.prototype.mueveGlobos;
const dSeg = (r, x, z) => { const dx = r.bx - r.ax, dz = r.bz - r.az, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - r.ax) * dx + (z - r.az) * dz) / l)); return Math.hypot(x - r.ax - dx * u, z - r.az - dz * u); };
