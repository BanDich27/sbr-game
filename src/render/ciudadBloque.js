// O12 (estilo bloque, directiva 2026-11-30): piezas de Nueva York por código, horneadas a UNA geometría con color
// por vértice cada una (para InstancedMesh): edificio de ladrillo con ventanas, farola, barril y carro/carruaje ligeros.
// Sustituyen al carro GLB (2,6k tris por instancia): el carro de bloques tiene ~200.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const _c = new THREE.Color();
// piezas: [geo, color, x, y, z, rx?, ry?, rz?]. Devuelve geometría sin índices con 'color' y normales.
export function hornearPiezas(piezas) {
  const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const gs = piezas.map(([geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.clearGroups(); g.applyMatrix4(m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one));
    _c.set(col); const a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) _c.toArray(a, i);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  });
  const r = mergeGeometries(gs); gs.forEach(g => g.dispose()); r.userData.compartida = true; return r;
}
// Hornea un grupo ya construido (p. ej. caballoBloque) a una geometría con color por vértice.
export function hornearGrupo(root, matriz = new THREE.Matrix4()) {
  root.updateMatrixWorld(true); const gs = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
    g.clearGroups(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(matriz, o.matrixWorld));
    if (!g.attributes.color) { _c.copy(o.material.color || _c.set(0xffffff)); if (o.material.map) _c.set(0xd8d0c0); const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) _c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    gs.push(g);
  });
  const r = mergeGeometries(gs); gs.forEach(g => g.dispose()); r.userData.compartida = true; return r;
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 8) => new THREE.CylinderGeometry(a, b, h, s);
const _cache = {};
const una = (k, f) => _cache[k] ||= f();

// Carro de madera (obstáculo): eje largo sobre X, base en y=0, ~3.6 × 2.0 × 1.7.
export const carroGeo = () => una('carro', () => {
  const P = [[box(3.0, 0.2, 1.7), 0x7a3a2a, 0, 0.75, 0]];
  for (const s of [-1, 1]) { P.push([box(3.0, 0.5, 0.1), 0x8a4a30, 0, 1.08, s * 0.82], [box(0.1, 0.5, 1.7), 0x8a4a30, s * 1.45, 1.08, 0]); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { P.push([cyl(0.5, 0.5, 0.12, 10), 0x4a2a1a, x * 1.0, 0.5, z * 0.92, Math.PI / 2], [cyl(0.12, 0.12, 0.16, 6), 0x3a3a3a, x * 1.0, 0.5, z * 0.92, Math.PI / 2]); }
  P.push([box(0.9, 0.08, 0.08), 0x4a2a1a, 1.9, 0.75, 0.3], [box(0.9, 0.08, 0.08), 0x4a2a1a, 1.9, 0.75, -0.3]); // varas
  P.push([box(0.7, 0.5, 0.6), 0xd8c8a0, -0.6, 1.1, 0.2], [cyl(0.3, 0.3, 0.6, 8), 0x8a5a2a, 0.6, 1.15, -0.1]); // carga: saco y barril
  return hornearPiezas(P);
});
// Carruaje negro de Nueva York (móvil, mira a +Z) con el caballo de bloques al galope delante.
export function carruajeGeo(caballoBloque) {
  return una('carruaje', () => {
    const P = [[box(1.8, 1.4, 2.6), 0x1e1a1a, 0, 1.6, -1.2], [box(1.9, 0.12, 2.8), 0x8a1a1a, 0, 2.36, -1.2], [box(1.82, 0.5, 1.6), 0x2a2a3a, 0, 1.85, -1.2]];
    for (const s of [-1, 1]) { P.push([box(0.02, 0.5, 0.9), 0xd8c8a0, s * 0.92, 1.85, -1.2]); for (const z of [-2.2, -0.3]) P.push([cyl(0.55, 0.55, 0.12, 10), 0x2a1c14, s * 1.0, 0.55, z, 0, 0, Math.PI / 2]); }
    P.push([box(1.2, 0.5, 0.6), 0x1e1a1a, 0, 1.2, 0.2], [box(0.06, 0.06, 1.6), 0x2a1c14, 0.35, 1.0, 0.9], [box(0.06, 0.06, 1.6), 0x2a1c14, -0.35, 1.0, 0.9]);
    const geos = [hornearPiezas(P)];
    if (caballoBloque) geos.push(hornearGrupo(caballoBloque, new THREE.Matrix4().makeTranslation(0, 0, 2.4)));
    const r = geos.length > 1 ? mergeGeometries(geos) : geos[0]; r.userData.compartida = true; return r;
  });
}
// Edificio bajo de ladrillo (brownstone) 8 × 10 × 8 con ventanas, cornisa y escalinata; mira a ±X y ±Z por igual.
export const edificioGeo = (col = 0x9a4a32) => una('edif' + col, () => {
  const P = [[box(8, 10, 8), col, 0, 5, 0], [box(8.6, 0.6, 8.6), 0xd8d0c0, 0, 10.1, 0], [box(8.2, 0.8, 8.2), 0x5a5a62, 0, 0.4, 0]];
  for (const [ry, dx, dz] of [[0, 0, 4.02], [Math.PI, 0, -4.02], [Math.PI / 2, 4.02, 0], [-Math.PI / 2, -4.02, 0]])
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) {
      const u = (c - 1) * 2.4, x = dx + Math.cos(ry) * u, z = dz - Math.sin(ry) * u;
      P.push([box(1.1, 1.6, 0.1), f === 0 && c === 1 ? 0x3a2414 : 0xf0e0a0, x, f === 0 && c === 1 ? 1.6 : 2.4 + f * 2.8, z, 0, ry]);
    }
  P.push([box(1.2, 2.2, 1.2), 0x6a4a2a, 2, 11.8, 2], [cyl(0.7, 0.8, 1.2, 8), 0x6a4a2a, 2, 13.4, 2], [cyl(0.05, 0.05, 2.2, 4), 0x3a3a3a, -2.5, 11.4, -2.5]); // depósito de agua
  return hornearPiezas(P);
});
// Farola de gas: poste negro, farol amarillo. ~4.2 u.
export const farolaGeo = () => una('farola', () => hornearPiezas([
  [box(0.5, 0.3, 0.5), 0x1a1a1a, 0, 0.15, 0], [cyl(0.08, 0.1, 3.6, 6), 0x1a1a1a, 0, 1.9, 0],
  [box(0.5, 0.6, 0.5), 0xffe080, 0, 3.95, 0], [box(0.62, 0.1, 0.62), 0x1a1a1a, 0, 4.3, 0], [box(0.62, 0.08, 0.62), 0x1a1a1a, 0, 3.62, 0]]));
// Barril con aros.
export const barrilGeo = () => una('barril', () => hornearPiezas([
  [cyl(0.42, 0.42, 1.1, 8), 0x8a5a2a, 0, 0.55, 0], [cyl(0.45, 0.45, 0.08, 8), 0x3a3a3a, 0, 0.25, 0], [cyl(0.45, 0.45, 0.08, 8), 0x3a3a3a, 0, 0.85, 0]]));
// O24: rascacielos del fondo con fachada (pilares, franjas de ventanas por planta, cornisas y remate) en vez de cajas lisas.
// Base 10 × 10, alto `alto`; cuatro fachadas iguales. ~200 cajas horneadas en una geometría.
// Caja con las 4 paredes en un grupo y techo+base en otro: 2 llamadas de dibujo por edificio en vez de 6.
const cajaDosCaras = () => { const g = new THREE.BoxGeometry(1, 1, 1), a = g.index.array, q = [0, 1, 4, 5, 2, 3].flatMap(k => [...a.slice(k * 6, k * 6 + 6)]); g.setIndex(q); g.clearGroups(); g.addGroup(0, 24, 0); g.addGroup(24, 12, 1); return g; };
export const rascacieloGeo = (alto = 24, col = 0x8a8a96) => una(`rasc${alto}|${col}`, () => {
  const c = new THREE.Color(col), osc = c.clone().multiplyScalar(0.72).getHex(), cla = c.clone().lerp(new THREE.Color(0xffffff), 0.3).getHex();
  const P = [[box(10, alto, 10), col, 0, alto / 2, 0], [box(10.6, 1.4, 10.6), osc, 0, 0.7, 0], [box(10.8, 0.6, 10.8), cla, 0, alto + 0.3, 0],
    [box(8, 2.4, 8), col, 0, alto + 1.8, 0], [box(8.4, 0.4, 8.4), cla, 0, alto + 3.1, 0], [cyl(0.08, 0.08, 4, 4), 0x3a3a3a, 2.5, alto + 5, 2.5]];
  const plantas = Math.floor((alto - 3) / 3.2);
  for (const [ry, dx, dz] of [[0, 0, 5.02], [Math.PI, 0, -5.02], [Math.PI / 2, 5.02, 0], [-Math.PI / 2, -5.02, 0]]) {
    const ux = Math.cos(ry), uz = -Math.sin(ry), at = (u, y, w, h, color) => P.push([box(w, h, 0.12), color, dx + ux * u, y, dz + uz * u, 0, ry]);
    at(0, 1.6, 2.4, 3.2, 0x2a2420); // portal
    for (let f = 0; f < plantas; f++) {
      const y = 4.6 + f * 3.2; for (let k = -1.5; k <= 1.5; k++) at(k * 2.3, y, 1.5, 1.9, (f * 4 + k * 3 + ry * 7) % 5 < 1.2 ? 0xf0d890 : 0x3a4a5a);
      if (f % 3 === 2) at(0, y + 1.6, 10.2, 0.3, cla); // cornisa cada 3 plantas
    }
    for (const u of [-4.7, 4.7]) at(u, alto / 2, 0.6, alto, osc); // pilares de esquina
  }
  return hornearPiezas(P);
});

// M3c: manzanas edificadas de la Nueva York abierta (relieve.manzanas = [{x0,z0,x1,z1}], que son muro en la física).
// Cada manzana = 2 × 2 edificios de fachada con textura de ventanas (12 tris cada uno), alturas 16, 40 o 72 u según el tramo (M1j, MC-E7) y 3 colores:
// InstancedMesh por variante (altura × color). El tejado lleva color liso con cornisa oscura.
const ALTOS = [40, 72, 16], FACHADAS = [0x9a4a32, 0x8a8a96, 0xa89478];
function fachadaTex(col, rx, ry) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), base = new THREE.Color(col);
  g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#' + base.clone().multiplyScalar(0.72).getHexString(); g.fillRect(0, 0, 4, 64); g.fillRect(60, 0, 4, 64); g.fillRect(0, 0, 64, 3); // pilares y cornisa por planta
  for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { g.fillStyle = (f * 3 + k * 5 + col) % 7 < 2 ? '#f0d890' : '#34404e'; g.fillRect(7 + k * 14, 8 + f * 14, 8, 9); g.fillStyle = '#d8d0c0'; g.fillRect(6 + k * 14, 17 + f * 14, 10, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
export function buildManzanas(manzanas, semilla = 7, largo = 0) {
  const grupo = new THREE.Group(); if (!manzanas?.length) return grupo;
  let s = semilla; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const huecos = new Map(); // clave variante → [x, z, w, d]
  for (const m of manzanas) {
    const w = (m.x1 - m.x0) / 2, d = (m.z1 - m.z0) / 2;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const t = largo ? (m.z0 + m.z1) / 2 / largo : 1, r = rnd(); // MC-E7: la ciudad crece hacia la meta: casas de 4 plantas en las primeras filas, mezcla en medio, torres al final
      const v = (t < 0.3 ? 2 : t < 0.6 ? (r < 0.5 ? 2 : 0) : Math.floor(r * 2)) + '|' + Math.floor(rnd() * FACHADAS.length);
      (huecos.get(v) || huecos.set(v, []).get(v)).push([m.x0 + w * (a + 0.5), m.z0 + d * (b + 0.5), w - 1.2, d - 1.2]);
    }
  }
  const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), e = new THREE.Vector3();
  for (const [v, l] of huecos) {
    const [ia, ic] = v.split('|').map(Number), alto = ALTOS[ia], col = FACHADAS[ic], ancho = l[0][2];
    const lado = new THREE.MeshLambertMaterial({ color: 0xffffff, map: fachadaTex(col, Math.max(1, Math.round(ancho / 16)), alto / 16) });
    if (!lado.map) lado.color.setHex(col);
    const techo = new THREE.MeshLambertMaterial({ color: new THREE.Color(col).multiplyScalar(0.55) });
    const im = new THREE.InstancedMesh(cajaDosCaras(), [lado, techo], l.length);
    l.forEach(([x, z, w, d], i) => { mt.compose(p.set(x, alto / 2, z), q, e.set(w, alto, d)); im.setMatrixAt(i, mt); });
    im.computeBoundingSphere(); im.userData.manzanas = true; grupo.add(im);
  }
  grupo.userData.edificios = manzanas.length * 4;
  return grupo;
}
