// Directiva 2026-11-30: jinetes estilo juego (bloques, tipo Roblox). Cuerpo base común hecho de cajas
// y la identidad en lo que más se reconoce: pelo, gorro/sombrero, ropa (texturas dibujadas por código) y accesorios.
// Sistema local: mira a +Z, derecha del personaje = -X, origen en las caderas.
import * as THREE from 'three';
import { toonMat } from './toon.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---- utilidades -------------------------------------------------------------------------------
const _geo = new Map();
export const caja = (w, h, d) => { const k = `${w}|${h}|${d}`; let g = _geo.get(k); if (!g) { g = new THREE.BoxGeometry(w, h, d); g.userData.compartida = true; _geo.set(k, g); } return g; };
const cil = (r1, r2, h, s = 12) => { const k = `c${r1}|${r2}|${h}|${s}`; let g = _geo.get(k); if (!g) { g = new THREE.CylinderGeometry(r1, r2, h, s); g.userData.compartida = true; _geo.set(k, g); } return g; };
const esf = r => { const k = 'e' + r; let g = _geo.get(k); if (!g) { g = new THREE.IcosahedronGeometry(r, 1); g.userData.compartida = true; _geo.set(k, g); } return g; };
export const mesh = (geo, mat, p, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, typeof mat === 'number' ? toonMat(mat) : mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); p.add(m); return m; };
export const B = (p, w, h, d, c, x, y, z, rx, ry, rz) => mesh(caja(w, h, d), c, p, x, y, z, rx, ry, rz);
export const C = (p, r1, r2, h, c, x, y, z, rx, ry, rz, s) => mesh(cil(r1, r2, h, s), c, p, x, y, z, rx, ry, rz);
export const S = (p, r, c, x, y, z) => mesh(esf(r), c, p, x, y, z);
export const piv = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const hex = c => '#' + new THREE.Color(c).getHexString();
const mezclaHex = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
let _star;
export function estrella(p, r, c, x, y, z, ry = 0) {
  if (!_star) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? 0.45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * rr, Math.cos(a) * rr); } _star = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); _star.userData.compartida = true; }
  const m = mesh(_star, c, p, x, y, z, 0, ry); m.scale.set(r, r, r * 0.25); return m;
}
// Texturas de canvas cacheadas (por clave): se comparten entre corredores y no se liberan.
const _tex = new Map();
export function tex(clave, w, h, dibuja) {
  let t = _tex.get(clave);
  if (!t) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.userData.cacheada = true; _tex.set(clave, t);
  }
  return t;
}
const _matTex = new Map();
export const matTex = (clave, t) => { let m = _matTex.get(clave); if (!m) { m = new THREE.MeshToonMaterial({ map: t, gradientMap: toonMat(0).gradientMap }); _matTex.set(clave, m); } return m; };
const decal = (p, w, h, t, clave, x, y, z, ry = 0) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }), p, x, y, z, 0, ry);
function dibEstrella(g, cx, cy, r, color) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](cx + Math.sin(a) * rr, cy - Math.cos(a) * rr); } g.closePath(); g.fill(); }

// R5: fusiona las piezas de color liso que cuelgan de un mismo pivote en UNA malla con color por vértice
// (un draw call por pivote en vez de uno por caja). Las piezas con textura o con hijos se dejan aparte.
let _mvc;
export function fusionar(root) {
  const nodos = []; root.traverse(o => nodos.push(o));
  for (const n of nodos) {
    const hijos = n.children.filter(c => c.isMesh && !c.children.length && c.material?.isMeshToonMaterial && !c.material.map && !c.material.vertexColors);
    if (hijos.length < 2) continue;
    const gs = hijos.map(c => {
      c.updateMatrix();
      const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      g.clearGroups(); g.applyMatrix4(c.matrix);
      const col = c.material.color, a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) { a[i] = col.r; a[i + 1] = col.g; a[i + 2] = col.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
    });
    const mg = mergeGeometries(gs); gs.forEach(g => g.dispose()); if (!mg) continue;
    hijos.forEach(c => n.remove(c));
    const m = new THREE.Mesh(mg, _mvc ||= new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonMat(0).gradientMap }));
    m.castShadow = true; n.add(m);
  }
  return root;
}

// ---- medidas del cuerpo base ------------------------------------------------------------------
export const PIERNA = 0.84, TORSO = 0.78, CABEZA_H = 0.6;
const HW = 0.62, HD = 0.56; // cabeza: ancho y fondo

// ---- ropa: color de piezas + dibujo del pecho/espalda (canvas 64x64) ----------------------------
// camisa, mangas, manos, pantalon, botas; frente/espalda: (g, w, h, d) => dibujo sobre el color de la camisa.
const ROPA = {
  // P2 (referencia SBR): conjunto azul claro con estrellas rosas, franja negra en ángulo en el pecho, camiseta morada en cuello y mangas,
  // antebrazos al aire con muñequeras negras.
  johnny: { camisa: 0x9cc4e4, mangas: 0x9cc4e4, manga2: 0xa080d0, antebrazo: 'piel', puno: 0x1a1a22, pantalon: 0x9cc4e4, botas: 0x3a3a48,
    patron: g => { for (const [x, y, r] of [[7, 7, 4], [24, 13, 3.5], [11, 24, 3.5], [27, 28, 3]]) dibEstrella(g, x, y, r, '#f08cc0'); },
    frente: g => { for (const [x, y, r] of [[10, 18, 5], [52, 12, 4], [46, 50, 5], [14, 52, 4], [34, 6, 3]]) dibEstrella(g, x, y, r, '#f08cc0'); g.fillStyle = '#a080d0'; g.fillRect(20, 0, 24, 6);
      g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(0, 26); g.lineTo(30, 40); g.lineTo(64, 22); g.lineTo(64, 28); g.lineTo(30, 46); g.lineTo(0, 32); g.fill(); },
    espalda: g => { for (const [x, y, r] of [[14, 14, 5], [44, 22, 5], [24, 44, 5], [52, 52, 4]]) dibEstrella(g, x, y, r, '#f08cc0'); g.fillStyle = '#a080d0'; g.fillRect(20, 0, 24, 5); } },
  // P2: peto azul grisáceo cubierto de tachuelas turquesa, capa/chal gris por los hombros, cuello alto gris, cinturón marrón; guantes negros sin dedos.
  gyro: { camisa: 0x6a7a9a, mangas: 0xb0aca4, manos: 0x1a1a1a, puno: 0x1a1a1a, pantalon: 0x4a5a7a, botas: 0x4a2a14,
    frente: g => { g.fillStyle = '#b0aca4'; g.fillRect(0, 0, 13, 64); g.fillRect(51, 0, 13, 64); g.fillRect(18, 0, 28, 7);
      for (const [x, y] of [[20, 14], [36, 12], [44, 24], [26, 26], [18, 38], [34, 36], [46, 42], [24, 48], [40, 50]]) { g.fillStyle = '#0e4a44'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#2aa898'; g.beginPath(); g.arc(x - 0.5, y - 0.5, 2.8, 0, 7); g.fill(); }
      g.fillStyle = '#7a4a24'; g.fillRect(0, 55, 64, 9); g.fillStyle = '#d4af37'; g.fillRect(28, 55, 8, 9); },
    espalda: g => { g.fillStyle = '#b0aca4'; g.fillRect(0, 0, 64, 52); g.fillStyle = '#7a4a24'; g.fillRect(0, 55, 64, 9); } },
  // P2: jersey de cuello alto turquesa con rombos, guantes largos marrones, pantalón beige con hebilla «DIO».
  diego: { camisa: 0x6ac0c8, mangas: 0x6ac0c8, antebrazo: 0xa06a2a, manos: 0xa06a2a, pantalon: 0xd8c8a0, botas: 0x3a2a1a,
    patronMangas: g => { g.strokeStyle = '#d8d080'; g.lineWidth = 1.5; for (let i = -32; i < 64; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 32); g.stroke(); g.beginPath(); g.moveTo(i + 32, 0); g.lineTo(i, 32); g.stroke(); } },
    frente: g => { g.strokeStyle = '#d8d080'; g.lineWidth = 2; for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 56, 56); g.stroke(); g.beginPath(); g.moveTo(i + 56, 0); g.lineTo(i, 56); g.stroke(); }
      g.fillStyle = '#58aab4'; g.fillRect(18, 0, 28, 8); g.fillStyle = '#c8b890'; g.fillRect(0, 56, 64, 8); g.fillStyle = '#e8e0c8'; g.fillRect(22, 56, 20, 8); g.fillStyle = '#5a4a2a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('DIO', 32, 63); },
    espalda: g => { g.strokeStyle = '#d8d080'; g.lineWidth = 2; for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 56, 56); g.stroke(); g.beginPath(); g.moveTo(i + 56, 0); g.lineTo(i, 56); g.stroke(); } g.fillStyle = '#c8b890'; g.fillRect(0, 56, 64, 8); } },
  // P2: abrigo largo rosa (solapas y faldón hasta las rodillas) sobre traje morado acolchado, cuello alto gris.
  valentine: { camisa: 0xa050b0, mangas: 0xe090c8, manga2: 0xc070b0, pantalon: 0xa050b0, botas: 0x5a2a60, faldon: 0xe090c8,
    frente: g => { g.fillStyle = '#8a3a98'; for (let i = 0; i < 6; i++) g.fillRect(20, 10 + i * 9, 24, 2); g.fillStyle = '#e090c8'; g.fillRect(0, 0, 21, 64); g.fillRect(43, 0, 21, 64);
      g.fillStyle = '#b060a0'; g.fillRect(20, 6, 2, 58); g.fillRect(42, 6, 2, 58); g.fillStyle = '#8a8a96'; g.fillRect(18, 0, 28, 8); g.fillStyle = '#6a2a7a'; g.fillRect(26, 40, 12, 3); },
    espalda: g => { g.fillStyle = '#e090c8'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c070b0'; g.fillRect(31, 20, 2, 44); g.fillStyle = '#8a8a96'; g.fillRect(18, 0, 28, 6); } },
  mountain_tim: { camisa: 0xd8c8a0, mangas: 0xd8c8a0, pantalon: 0x4a5a7a, botas: 0x5a3418,
    frente: g => { g.fillStyle = '#5a3418'; g.fillRect(0, 0, 18, 64); g.fillRect(46, 0, 18, 64); g.fillStyle = '#e0c080'; for (let i = 0; i < 9; i++) g.fillRect(i * 7, 58, 3, 6); g.fillStyle = '#b8a880'; for (let i = 0; i < 4; i++) g.fillRect(31, 10 + i * 12, 3, 3); },
    espalda: g => { g.fillStyle = '#5a3418'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#e0c080'; for (let i = 0; i < 9; i++) g.fillRect(i * 7, 58, 3, 6); } },
  sandman: { camisa: 0x9a5a34, mangas: 0x9a5a34, pantalon: 0xc89a5a, botas: 0x8a5a2a,
    frente: g => { g.fillStyle = '#8a5a2a'; g.fillRect(8, 20, 48, 36); g.fillStyle = '#3aa0a0'; for (let i = 0; i < 5; i++) g.fillRect(10 + i * 10, 22, 6, 6); g.fillStyle = '#f0e0c0'; for (let i = 0; i < 6; i++) g.fillRect(10 + i * 8, 50, 3, 14); },
    espalda: g => { g.fillStyle = '#8a5a2a'; g.fillRect(8, 20, 48, 36); } },
  hot_pants: { camisa: 0xd86aa8, mangas: 0xd86aa8, pantalon: 0xb04a88, botas: 0xf4f0f0,
    frente: g => { g.fillStyle = '#fff'; for (const [x, y] of [[18, 18], [46, 18], [32, 40]]) { g.fillRect(x - 7, y - 2, 14, 4); g.fillRect(x - 2, y - 7, 4, 14); } g.fillStyle = '#f4f0f0'; g.fillRect(0, 0, 64, 5); },
    espalda: g => { g.fillStyle = '#fff'; g.fillRect(22, 24, 20, 6); g.fillRect(29, 14, 6, 30); } },
  wekapipo: { camisa: 0x3a3a5a, mangas: 0x3a3a5a, pantalon: 0x2a2a3a, botas: 0x111111,
    frente: g => { g.fillStyle = '#d4af37'; g.fillRect(29, 0, 6, 64); for (let i = 0; i < 5; i++) g.fillRect(22, 6 + i * 11, 20, 3); g.fillStyle = '#9a9aa8'; g.fillRect(0, 54, 64, 10); },
    espalda: g => { g.fillStyle = '#9a9aa8'; g.fillRect(0, 54, 64, 10); } },
  magent: { camisa: 0x6a2a8a, mangas: 0x6a2a8a, pantalon: 0x4a1a6a, botas: 0x1a1a1a,
    frente: g => { g.fillStyle = '#f0f0f0'; g.fillRect(26, 0, 12, 64); g.fillStyle = '#3a1050'; g.beginPath(); g.moveTo(26, 0); g.lineTo(18, 30); g.lineTo(26, 36); g.fill(); g.beginPath(); g.moveTo(38, 0); g.lineTo(46, 30); g.lineTo(38, 36); g.fill(); g.fillStyle = '#20d0d0'; g.fillRect(46, 14, 8, 5); g.fillStyle = '#111'; g.fillRect(30, 4, 4, 30); },
    espalda: () => {} },
  pocoloco: { camisa: 0xf3d0a0, mangas: 0xf08a20, pantalon: 0x5a4a8a, botas: 0x5a3418,
    frente: g => { g.fillStyle = '#f08a20'; g.fillRect(0, 0, 22, 64); g.fillRect(42, 0, 22, 64); g.fillStyle = '#f2d43a'; for (let i = 0; i < 3; i++) { g.fillRect(16, 12 + i * 14, 4, 4); g.fillRect(44, 12 + i * 14, 4, 4); } g.fillStyle = '#20a050'; g.fillRect(0, 54, 64, 10); },
    espalda: g => { g.fillStyle = '#f08a20'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#20a050'; g.fillRect(0, 54, 64, 10); } },
  norisuke: { camisa: 0x204070, mangas: 0x204070, pantalon: 0x30303a, botas: 0x2a2018,
    frente: g => { g.fillStyle = '#f0f0f0'; g.beginPath(); g.moveTo(14, 0); g.lineTo(36, 40); g.lineTo(42, 40); g.lineTo(22, 0); g.fill(); g.beginPath(); g.moveTo(50, 0); g.lineTo(28, 40); g.lineTo(22, 40); g.lineTo(42, 0); g.fill(); g.fillStyle = '#9a9aa8'; g.fillRect(0, 44, 64, 10); },
    espalda: g => { g.fillStyle = '#f0f0f0'; g.beginPath(); g.arc(32, 24, 10, 0, 7); g.fill(); g.fillStyle = '#204070'; g.beginPath(); g.arc(32, 24, 5, 0, 7); g.fill(); g.fillStyle = '#9a9aa8'; g.fillRect(0, 44, 64, 10); } },
  // O17: jefes que no corren. Blackmore: impermeable largo azul pizarra cruzado con botones y cinturón.
  blackmore: { camisa: 0x34465e, mangas: 0x34465e, pantalon: 0x2a3446, botas: 0x111111,
    frente: g => { g.fillStyle = '#26344a'; g.beginPath(); g.moveTo(14, 0); g.lineTo(32, 26); g.lineTo(50, 0); g.fill(); g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 12); g.lineTo(40, 0); g.fill(); g.fillStyle = '#c0c8d0'; for (let i = 0; i < 3; i++) { g.fillRect(22, 30 + i * 9, 4, 4); g.fillRect(38, 30 + i * 9, 4, 4); } g.fillStyle = '#1a1a22'; g.fillRect(0, 50, 64, 7); g.fillStyle = '#c0c8d0'; g.fillRect(28, 50, 8, 7); },
    espalda: g => { g.fillStyle = '#26344a'; g.fillRect(0, 0, 64, 14); g.fillStyle = '#1a1a22'; g.fillRect(0, 50, 64, 7); } },
  // Ringo: camisa clara con chaleco marrón, cadena de reloj dorada.
  ringo: { camisa: 0xe8e0d0, mangas: 0xe8e0d0, pantalon: 0x3a3a48, botas: 0x4a2a14,
    frente: g => { g.fillStyle = '#6a3a1e'; g.fillRect(0, 0, 24, 64); g.fillRect(40, 0, 24, 64); g.fillStyle = '#2a1a10'; g.fillRect(26, 0, 12, 10); g.fillStyle = '#d4af37'; for (let i = 0; i < 4; i++) g.fillRect(19, 18 + i * 10, 3, 3); g.strokeStyle = '#d4af37'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 36); g.quadraticCurveTo(32, 46, 46, 40); g.stroke(); g.fillStyle = '#1a1a1a'; g.fillRect(0, 56, 64, 8); },
    espalda: g => { g.fillStyle = '#6a3a1e'; g.fillRect(0, 0, 64, 56); g.fillStyle = '#1a1a1a'; g.fillRect(0, 56, 64, 8); } },
};
// U1 (vestuario): `d.variante` = { camisa?, mangas?, pantalon?, botas? } (colores) sustituye esos colores de la ropa base;
// el dibujo del pecho/espalda se conserva. Las texturas se cachean por color de camisa.
const ropaDe = d => { const R = ROPA[d.id] || { camisa: d.look.ropa, mangas: d.look.ropa, pantalon: 0x4a4a5a, botas: 0x2a2018, frente: () => {}, espalda: () => {} }; return d.variante ? { ...R, ...Object.fromEntries(Object.entries(d.variante).filter(([k, v]) => ['camisa', 'mangas', 'pantalon', 'botas'].includes(k) && Number.isFinite(v))) } : R; };
function matsTorso(d, R) {
  const base = hex(R.camisa), lado = toonMat(R.camisa);
  const cara = (n, f) => matTex(d.id + n + R.camisa, tex('torso' + d.id + n + R.camisa, 64, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); f(g, w, h); }));
  // orden de caras de BoxGeometry: +X, -X, +Y, -Y, +Z (frente), -Z (espalda)
  return [lado, lado, lado, lado, cara('f', R.frente), cara('e', R.espalda)];
}

// ---- caras (canvas 64x64 en un plano delante de la cabeza) -----------------------------------
const CARA = {
  johnny: { ojos: 'grande', cejas: 'recta', boca: 'seria' },
  gyro: { ojos: 'pillo', cejas: 'suave', boca: 'go' },
  diego: { ojos: 'frio', cejas: 'dura', boca: 'labios', labios: '#3a6a2a' },
  valentine: { ojos: 'frio', cejas: 'recta', boca: 'labios', labios: '#c07080' },
  mountain_tim: { ojos: 'pillo', cejas: 'recta', boca: 'bigote' },
  sandman: { ojos: 'frio', cejas: 'dura', boca: 'seria', marcas: 'pintura' },
  hot_pants: { ojos: 'grande', cejas: 'suave', boca: 'labios', labios: '#c04a6a', pestanas: true },
  wekapipo: { ojos: 'frio', cejas: 'dura', boca: 'bigote', marcas: 'cicatriz' },
  magent: { ojos: 'gafas', cejas: 'dura', boca: 'mueca' },
  pocoloco: { ojos: 'feliz', cejas: 'suave', boca: 'risa' },
  norisuke: { ojos: 'cerrado', cejas: 'blanca', boca: 'barba' },
  blackmore: { ojos: 'frio', cejas: 'dura', boca: 'mueca' },
  ringo: { ojos: 'frio', cejas: 'recta', boca: 'seria' },
};
function caraTex(d) {
  const f = CARA[d.id] || { ojos: 'grande', cejas: 'suave', boca: 'seria' };
  return tex('cara' + d.id, 64, 64, g => {
    g.fillStyle = '#1a1010'; g.strokeStyle = '#1a1010'; g.lineCap = 'round';
    for (const x of [21, 43]) {
      const s = x < 32 ? 1 : -1;
      if (f.ojos === 'gafas') continue;
      if (f.ojos === 'cerrado' || f.ojos === 'feliz') { g.lineWidth = 3; g.beginPath(); f.ojos === 'feliz' ? g.arc(x, 30, 5, Math.PI, 0) : (g.moveTo(x - 6, 29), g.lineTo(x + 6, 29)); g.stroke(); }
      else {
        const h = f.ojos === 'grande' ? 7 : f.ojos === 'frio' ? 4 : 5;
        g.fillStyle = '#fff'; g.fillRect(x - 6, 28 - h / 2, 12, h + 1);
        g.fillStyle = d.id === 'johnny' || d.id === 'valentine' ? '#2a5aa8' : d.id === 'diego' ? '#3a8a4a' : '#3a2414'; g.fillRect(x - 3 + (f.ojos === 'pillo' ? s : 0), 28 - h / 2, 6, h + 1);
        g.fillStyle = '#1a1010'; g.fillRect(x - 7, 27 - h / 2, 14, 2);
        if (f.pestanas) { g.fillRect(x + 5 * -s, 24 - h / 2, 2 * -s, 3); }
      }
      g.lineWidth = 3; g.strokeStyle = f.cejas === 'blanca' ? '#f0f0f0' : '#1a1010'; g.beginPath();
      if (f.cejas === 'dura') { g.moveTo(x - 7 * s, 16); g.lineTo(x + 7 * s, 21); }
      else if (f.cejas === 'suave') { g.moveTo(x - 7, 20); g.quadraticCurveTo(x, 15, x + 7, 20); }
      else { g.moveTo(x - 7, 19); g.lineTo(x + 7, 19); }
      g.stroke(); g.strokeStyle = '#1a1010';
    }
    if (f.ojos === 'gafas') { g.fillStyle = '#20d0d0'; g.fillRect(10, 22, 44, 12); g.fillStyle = '#0a5a6a'; g.fillRect(12, 24, 17, 8); g.fillRect(35, 24, 17, 8); }
    if (f.marcas === 'pintura') { g.fillStyle = '#c0182a'; g.fillRect(10, 38, 10, 3); g.fillRect(44, 38, 10, 3); }
    if (f.marcas === 'cicatriz') { g.lineWidth = 2; g.beginPath(); g.moveTo(48, 14); g.lineTo(52, 40); g.stroke(); }
    g.lineWidth = 3;
    switch (f.boca) {
      case 'sonrisa': g.beginPath(); g.arc(32, 42, 7, 0.2, Math.PI - 0.2); g.stroke(); break;
      case 'go': g.fillStyle = '#1a1010'; g.fillRect(20, 44, 24, 10); g.fillStyle = '#e8c040'; g.fillRect(21, 45, 22, 8); g.fillStyle = '#1a1010'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('GO!GO!', 32, 52); break;
      case 'labios': g.fillStyle = f.labios; g.fillRect(25, 46, 14, 4); g.fillRect(27, 50, 10, 2); break;
      case 'bigote': g.fillStyle = '#1a1010'; g.fillRect(18, 42, 28, 5); g.fillRect(16, 45, 5, 5); g.fillRect(43, 45, 5, 5); g.fillRect(28, 51, 8, 2); break;
      case 'mueca': g.beginPath(); g.moveTo(24, 50); g.lineTo(40, 46); g.stroke(); break;
      case 'risa': g.fillStyle = '#1a1010'; g.beginPath(); g.arc(32, 42, 12, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.fillRect(21, 42, 22, 4); break;
      case 'barba': g.fillStyle = '#f0f0f0'; g.beginPath(); g.moveTo(10, 38); g.lineTo(54, 38); g.lineTo(32, 64); g.fill(); g.fillStyle = '#1a1010'; g.fillRect(27, 44, 10, 2); break;
      default: g.beginPath(); g.moveTo(26, 48); g.lineTo(38, 48); g.stroke();
    }
  });
}

// ---- pelo y sombreros (sobre la cabeza: centro en 0,0,0; mitades 0.31 x 0.30 x 0.28) -----------
// Piezas básicas de pelo
function pelo(p, c, { flequillo = true, largo = 0, lados = 0.2 } = {}) {
  B(p, HW + 0.06, 0.14, HD + 0.06, c, 0, 0.3, 0);                       // casquete
  B(p, HW + 0.06, 0.34 + largo, 0.1, c, 0, 0.17 - (0.34 + largo) / 2, -0.31); // nuca/melena
  [-1, 1].forEach(s => B(p, 0.06, lados + 0.1, HD * 0.7, c, s * 0.34, 0.25 - (lados + 0.1) / 2, -0.06)); // patillas
  if (flequillo) B(p, HW + 0.02, 0.1, 0.06, c, 0, 0.24, 0.3);
}
const SOMBRERO = {
  // P2 Johnny: gorro-pañuelo de punto azul claro con estrellas rosas que cubre la cabeza y cae por la nuca (herradura: PIEZA herradura);
  // mechones rubios delante de las orejas y por la nuca.
  gorro_estrellas: (d, p) => {
    const c = d.look.pelo, m = matTex('gorroJ', tex('gorroJ', 32, 32, g => { g.fillStyle = '#9cc4e4'; g.fillRect(0, 0, 32, 32); for (const [x, y, r] of [[7, 8, 4], [24, 6, 3.5], [16, 22, 4], [29, 26, 3]]) dibEstrella(g, x, y, r, '#f070b8'); }));
    [-1, 1].forEach(s => { B(p, 0.1, 0.5, 0.14, c, s * 0.33, -0.08, 0.14); B(p, 0.08, 0.3, 0.1, c, s * 0.3, -0.36, 0.2, 0, 0, s * 0.15); });
    B(p, HW + 0.04, 0.36, 0.1, c, 0, -0.06, -0.3); for (let i = 0; i < 4; i++) B(p, 0.08, 0.14, 0.04, c, -0.2 + i * 0.13, 0.17, 0.3, 0, 0, (i - 1.5) * 0.2);
    B(p, HW + 0.1, 0.3, HD + 0.1, m, 0, 0.38, 0); B(p, HW + 0.02, 0.1, HD, m, 0, 0.56, -0.02);
    B(p, HW + 0.08, 0.44, 0.12, m, 0, 0.14, -0.32); B(p, HW - 0.1, 0.22, 0.1, m, 0, -0.14, -0.36, 0.25); // cae por la nuca
  },
  // P2 Gyro: sombrero gris de ala ancha y copa baja con la pieza de latón con rejilla delante; pelo rubio largo y liso por delante de los hombros.
  gyro: (d, p) => {
    const gr = 0x8a8a8a, cu = 0xb07a4a, c = d.look.pelo;
    pelo(p, c, { largo: 0.5, lados: 0.5 });
    [-1, 1].forEach(s => { B(p, 0.14, 0.9, 0.16, c, s * 0.34, -0.3, 0.1); B(p, 0.12, 0.3, 0.14, c, s * 0.38, -0.82, 0.16, 0.2); }); // mechones largos delante
    C(p, 0.74, 0.74, 0.05, gr, 0, 0.32, 0, 0.06, 0, 0, 18); C(p, 0.74, 0.74, 0.02, 0x5a5a5a, 0, 0.295, 0, 0.06, 0, 0, 18);
    C(p, 0.37, 0.39, 0.26, gr, 0, 0.47, 0, 0, 0, 0, 14);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; B(p, 0.04, 0.04, 0.02, 0x3a3a3a, Math.sin(a) * 0.38, 0.5 + (i % 2) * 0.07, Math.cos(a) * 0.38, 0, a, 0); }
    [-1, 1].forEach(s => { B(p, 0.22, 0.17, 0.12, cu, s * 0.13, 0.5, 0.36); for (let i = 0; i < 3; i++) B(p, 0.16, 0.025, 0.02, 0x4a2a10, s * 0.13, 0.45 + i * 0.05, 0.425); });
    B(p, 0.06, 0.06, 0.1, cu, 0, 0.5, 0.38);
  },
  // P2 Diego: gorra de jockey turquesa con «DIO» grande en relieve y dos colgantes a los lados; pelo rubio liso hasta la mandíbula.
  casco_jockey: (d, p) => {
    const c = d.look.pelo, t = d.look.acento;
    pelo(p, c, { flequillo: false, largo: 0.12, lados: 0.42 });
    for (let i = 0; i < 4; i++) B(p, 0.1, 0.2 + (i % 2) * 0.08, 0.06, c, -0.22 + i * 0.14, 0.12 - (i % 2) * 0.04, 0.3, 0, 0, -0.25);
    B(p, HW + 0.08, 0.26, HD + 0.08, t, 0, 0.4, 0); B(p, HW - 0.08, 0.1, HD - 0.08, t, 0, 0.57, 0);
    B(p, HW - 0.02, 0.04, 0.22, mezclaHex(t, 0x000000, 0.25), 0, 0.28, 0.4, 0.12);
    decal(p, 0.56, 0.22, tex('dio', 64, 24, g => { g.font = 'bold 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#1a4a50'; g.strokeText('DIO', 32, 13); g.fillStyle = '#d8f8f8'; g.fillText('DIO', 32, 13); }), 'dio', 0, 0.44, HD / 2 + 0.045);
    [-1, 1].forEach(s => { B(p, 0.03, 0.26, 0.03, 0x2a2a2a, s * 0.37, 0.16, -0.02); B(p, 0.05, 0.14, 0.1, 0xc8c8b0, s * 0.38, -0.04, -0.02); B(p, 0.055, 0.04, 0.11, 0x2a2a2a, s * 0.38, -0.04, -0.02); });
  },
  // P2 Valentine: melena rubia con grandes rizos en espiral a los lados (bucles de caracol) y pelo largo por detrás.
  rizos_valentine: (d, p) => {
    const c = d.look.pelo, c2 = mezclaHex(c, 0x8a6a20, 0.35);
    B(p, HW + 0.1, 0.18, HD + 0.1, c, 0, 0.33, 0); B(p, HW * 0.75, 0.14, 0.1, c, -0.1, 0.24, 0.3, 0, 0, 0.18);
    B(p, HW + 0.12, 0.7, 0.14, c, 0, -0.08, -0.32); [-1, 1].forEach(s => B(p, 0.12, 0.56, HD * 0.8, c, s * 0.37, 0.04, -0.06));
    const rizo = (x, y, z, r, ry) => { const g = _geo.get('rizo') || (() => { const h = new THREE.TorusGeometry(1, 0.32, 6, 16, Math.PI * 1.7); h.userData.compartida = true; _geo.set('rizo', h); return h; })();
      const a = mesh(g, c, p, x, y, z, 0, ry, 0.5); a.scale.set(r, r, r * 0.8); const b = mesh(g, c2, p, x, y, z, 0, ry, 2.5); b.scale.set(r * 0.45, r * 0.45, r * 0.7); };
    [-1, 1].forEach(s => { rizo(s * 0.5, 0.06, 0.04, 0.13, 0); rizo(s * 0.52, -0.22, 0.0, 0.14, 0); rizo(s * 0.46, -0.48, -0.06, 0.12, 0); rizo(s * 0.3, -0.62, -0.2, 0.11, s * 0.6); });
    rizo(0, -0.5, -0.4, 0.12, Math.PI);
  },
  // Mountain Tim: sombrero de vaquero marrón con copa hundida y ala curvada hacia arriba en los lados.
  vaquero: (d, p) => {
    const c = 0x7a4a24;
    pelo(p, d.look.pelo, { flequillo: false, lados: 0.25 });
    B(p, 0.66, 0.05, 0.84, c, 0, 0.32, 0);
    [-1, 1].forEach(s => B(p, 0.24, 0.05, 0.84, c, s * 0.42, 0.39, 0, 0, 0, s * 0.55));
    B(p, 0.5, 0.3, 0.5, c, 0, 0.48, 0); B(p, 0.2, 0.06, 0.52, 0x5a3418, 0, 0.63, 0);
    B(p, 0.52, 0.07, 0.52, 0x2a1a0c, 0, 0.37, 0);
  },
  // Pocoloco: sombrero de ala muy ancha, copa alta con banda verde.
  vaquero_ancho: (d, p) => {
    pelo(p, d.look.pelo, { flequillo: false });
    C(p, 0.95, 0.95, 0.05, 0xe0b060, 0, 0.32, 0, 0, 0, 0, 16);
    C(p, 0.34, 0.38, 0.4, 0xe0b060, 0, 0.53, 0, 0, 0, 0, 12);
    C(p, 0.385, 0.385, 0.08, d.look.acento, 0, 0.38, 0, 0, 0, 0, 12);
  },
  // Sandman: cinta en la frente con pluma; melena negra larga por la espalda.
  // R2: melena en mechones (no un bloque), dos trenzas delante con cuentas, cinta con dibujo y dos plumas.
  pluma: (d, p) => {
    const c = d.look.pelo, c2 = mezclaHex(c, 0x5a3418, 0.35);
    B(p, HW + 0.06, 0.12, HD + 0.06, c, 0, 0.31, 0);
    B(p, HW + 0.02, 0.08, 0.06, c, 0, 0.24, 0.3);
    for (let i = 0; i < 6; i++) { const l = 0.62 + (i % 3) * 0.14; B(p, 0.11, l, 0.1, i % 2 ? c2 : c, (i - 2.5) * 0.11, 0.3 - l / 2, -0.32 - (i % 2) * 0.03, (i % 2 ? 0.08 : 0.03), 0, (i - 2.5) * 0.03); }
    [-1, 1].forEach(s => {
      B(p, 0.08, 0.36, HD * 0.8, c, s * 0.35, 0.12, -0.04);
      for (let i = 0; i < 4; i++) B(p, 0.1, 0.11, 0.1, i % 2 ? c2 : c, s * 0.33, -0.15 - i * 0.11, 0.18, 0, 0, i % 2 ? 0.4 : -0.4);
      B(p, 0.11, 0.07, 0.11, 0x3aa0a0, s * 0.33, -0.62, 0.18);
    });
    B(p, HW + 0.1, 0.08, HD + 0.1, d.look.acento, 0, 0.18, 0);
    for (let i = 0; i < 4; i++) B(p, 0.05, 0.05, 0.02, i % 2 ? 0xc0182a : 0xf0e8d0, -0.2 + i * 0.13, 0.18, HD / 2 + 0.06);
    [[0.2, -0.3], [0.28, -0.55]].forEach(([x, rz], i) => { B(p, 0.07, 0.42, 0.03, 0xf0e8d0, x, 0.44 - i * 0.03, -0.33, 0, 0, rz); B(p, 0.075, 0.12, 0.032, 0x1a1a1a, x + 0.18 * Math.sin(-rz), 0.62 - i * 0.06, -0.33, 0, 0, rz); });
  },
  // Hot Pants: casquete blanco con plumas rosas; pelo rubio corto.
  casco_plumas: (d, p) => {
    pelo(p, d.look.pelo, { largo: -0.05, lados: 0.3 });
    B(p, HW + 0.1, 0.24, HD + 0.1, 0xf4f4f8, 0, 0.4, 0);
    B(p, HW + 0.12, 0.06, HD + 0.12, 0xd86aa8, 0, 0.3, 0);
    for (let i = 0; i < 5; i++) B(p, 0.06, 0.36, 0.12, i % 2 ? 0xd86aa8 : 0xf4c0dc, 0, 0.62, (i - 2) * 0.12, (i - 2) * 0.25);
  },
  // Wekapipo: bombín negro.
  bombin: (d, p) => {
    pelo(p, d.look.pelo, { flequillo: false });
    C(p, 0.5, 0.5, 0.05, 0x1a1a1a, 0, 0.32, 0, 0, 0, 0, 14);
    S(p, 0.33, 0x1a1a1a, 0, 0.45, 0).scale.set(1, 0.85, 1);
    C(p, 0.335, 0.335, 0.06, 0x5a5a6a, 0, 0.38, 0, 0, 0, 0, 14);
  },
  // Magent: cresta negra.
  cresta: (d, p) => {
    B(p, 0.16, 0.04, HD + 0.02, d.look.pelo, 0, 0.31, 0);
    for (let i = 0; i < 6; i++) { const hh = 0.34 - Math.abs(i - 2) * 0.05; B(p, 0.1, hh, 0.12, d.look.pelo, 0, 0.3 + hh / 2, 0.28 - i * 0.12, -0.35 + i * 0.12); }
    [-1, 1].forEach(s => B(p, 0.05, 0.22, HD * 0.6, d.look.pelo, s * 0.335, 0.12, -0.05)); // patillas rapadas
  },
  // O17 Blackmore: sombrero de ala ancha caída azul pizarra sobre melena oscura hasta los hombros.
  ala_blackmore: (d, p) => {
    const c = 0x26344a;
    pelo(p, d.look.pelo, { flequillo: false, largo: 0.18, lados: 0.4 });
    C(p, 0.78, 0.78, 0.05, c, 0, 0.3, 0, 0, 0, 0, 14); [-1, 1].forEach(s => B(p, 0.06, 0.16, 0.9, c, s * 0.74, 0.22, 0));
    B(p, 0.6, 0.32, 0.58, c, 0, 0.47, 0); B(p, 0.62, 0.08, 0.6, 0x111118, 0, 0.36, 0);
  },
  // O17 Ringo: sombrero de copa baja con cinta dorada, melena morena y perilla.
  ringo: (d, p) => {
    const c = 0x2a1a10;
    pelo(p, d.look.pelo, { flequillo: false, largo: 0.22, lados: 0.45 });
    B(p, 0.98, 0.05, 0.9, c, 0, 0.31, 0); B(p, 0.56, 0.34, 0.54, c, 0, 0.49, 0); B(p, 0.58, 0.07, 0.56, 0xd4af37, 0, 0.36, 0);
    B(p, 0.12, 0.12, 0.04, d.look.pelo, 0, -0.27, HD / 2 + 0.02);
  },
  // Norisuke: sombrero de paja cónico (kasa) sobre pelo blanco.
  kasa: (d, p) => {
    pelo(p, d.look.pelo, { flequillo: false });
    C(p, 0.02, 0.8, 0.36, 0xd8c070, 0, 0.5, 0, 0, 0, 0, 16);
    C(p, 0.36, 0.36, 0.06, 0xf0f0f0, 0, 0.38, 0, 0, 0, 0, 12);
  },
};

// ---- accesorios de cuerpo (en el torso: origen en la cintura, pecho hasta y=TORSO, frente z=0.19) --
const PIEZA = {
  esferas_cinturon: (d, t) => { [-0.2, 0.2].forEach(x => S(t, 0.08, 0xc0c8d0, x, 0.04, 0.24)); },
  esferas_acero: (d, t) => { [-0.22, 0.22].forEach(x => S(t, 0.1, 0xc0c8d0, x, 0.06, 0.24)); },
  // Diego: fusta de jockey en la mano derecha (vara negra con lengüeta) y puños de los guantes.
  latigo: (d, t, J) => {
    const m = J?.manos[0]; if (!m) { C(t, 0.025, 0.025, 0.9, 0x3a2412, 0.36, 0.1, 0.16, 0.3, 0, 0, 5); return; }
    const f = piv(m, 0, 0.04, 0.02); f.rotation.x = -2.2;
    C(f, 0.025, 0.018, 0.9, 0x111111, 0, 0.45, 0, 0, 0, 0, 5); B(f, 0.05, 0.12, 0.1, 0x111111, 0, 0.92, 0.03); B(f, 0.06, 0.12, 0.06, 0x8a1a1a, 0, 0.02, 0);
    J.manos.forEach(mm => B(mm.parent, 0.28, 0.08, 0.31, ropaDe(d).manos ?? 0x1a1a1a, 0, -0.24, 0));
  },
  // Johnny: chaparreras de cuero con flecos sobre muslos y cañas.
  chaparreras: (d, t, J) => {
    J?.piernas.forEach(c => {
      const s = c.userData.lado, r = c.userData.rodilla, cu = 0x7a4420;
      B(c, 0.33, 0.42, 0.35, cu, 0, -0.22, 0); B(r, 0.32, 0.22, 0.34, cu, 0, -0.08, 0);
      for (let i = 0; i < 4; i++) { B(c, 0.06, 0.06, 0.05, 0xc89a5a, s * 0.18, -0.06 - i * 0.1, 0.12); B(c, 0.06, 0.06, 0.05, 0xc89a5a, s * 0.18, -0.06 - i * 0.1, -0.12); }
      B(c, 0.04, 0.36, 0.06, 0xd4af37, s * 0.17, -0.22, 0); // costura dorada
    });
  },
  // Johnny: herradura dorada en la vuelta blanca del gorro.
  herradura: (d, t, J) => {
    if (!J?.cabeza) return;
    const g = _geo.get('herr') || (() => { const h = new THREE.TorusGeometry(0.09, 0.03, 5, 12, Math.PI * 1.3); h.rotateZ(-Math.PI * 0.15 + Math.PI); h.userData.compartida = true; _geo.set('herr', h); return h; })();
    mesh(g, 0xd4af37, J.cabeza, 0, 0.34, HD / 2 + 0.08); B(J.cabeza, 0.05, 0.05, 0.02, 0x1a1a22, 0, 0.4, HD / 2 + 0.07); // herradura con su clavo
  },
  // Gyro: coleta trenzada que cae por la espalda, con lazo dorado.
  coleta: (d, t, J) => {
    if (!J?.cabeza) return; const c = d.look.pelo;
    B(J.cabeza, 0.14, 0.08, 0.1, 0xd4af37, 0, -0.08, -0.37);
    for (let i = 0; i < 7; i++) B(J.cabeza, 0.13 - i * 0.008, 0.13, 0.12, i % 2 ? mezclaHex(c, 0x000000, 0.15) : c, (i % 2 ? 0.02 : -0.02), -0.18 - i * 0.12, -0.38 - i * 0.015, 0, 0, i % 2 ? 0.5 : -0.5);
    B(J.cabeza, 0.1, 0.12, 0.1, c, 0, -1.04, -0.49);
  },
  lazo: (d, t) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 5, 12), toonMat(0xd8c090)); m.position.set(0.38, 0.1, -0.02); m.rotation.y = Math.PI / 2; t.add(m); },
  panuelo: (d, t) => { B(t, 0.3, 0.12, 0.06, 0xc0182a, 0, TORSO - 0.06, 0.2); mesh(cil(0.0, 0.12, 0.18, 4), 0xc0182a, t, 0, TORSO - 0.2, 0.21, 0, Math.PI / 4, Math.PI); },
  chaleco_flecos: (d, t) => { for (let i = 0; i < 8; i++) B(t, 0.04, 0.12, 0.04, 0xe0c080, (i - 3.5) * 0.085, -0.04, i > 1 && i < 6 ? -0.2 : 0.2); },
  collar: (d, t) => { for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.2; S(t, 0.04, i % 2 ? d.look.acento : 0xf0e8d0, Math.sin(a) * 0.22, TORSO - 0.08 - Math.cos(a) * 0.06, 0.19); } },
  peto_sandman: () => {},
  pelo_largo: () => {},
  spray: (d, t) => { C(t, 0.06, 0.06, 0.22, 0xf0f0f0, -0.36, 0.08, 0.12, 0, 0, 0, 8); },
  cruces_rosas: () => {},
  galones: (d, t) => { [-1, 1].forEach(s => { B(t, 0.26, 0.05, 0.34, 0xd4af37, s * 0.42, TORSO + 0.01, 0); for (let i = 0; i < 3; i++) B(t, 0.03, 0.1, 0.03, 0xd4af37, s * 0.44 + (i - 1) * 0.07 * s, TORSO - 0.06, 0.17); }); },
  traje_magent: (d, t) => { B(t, 0.18, 0.14, 0.04, d.look.acento, 0, TORSO - 0.05, 0.2); },
  chaleco_pocoloco: () => {},
  haori: (d, t) => { B(t, 0.7, 0.3, 0.4, d.look.ropa, 0, 0.02, 0); },
  gabardina: (d, t) => { const c = ropaDe(d).camisa; B(t, 0.72, 0.78, 0.42, c, 0, -0.36, 0); B(t, 0.06, 0.78, 0.02, 0x1a1a22, 0, -0.36, 0.215); },
  chaleco_reloj: (d, t) => { C(t, 0.07, 0.07, 0.03, 0xd4af37, 0.2, 0.3, 0.2, Math.PI / 2, 0, 0, 10); },
  chorrera: (d, t) => { for (let i = 0; i < 4; i++) B(t, 0.22 - i * 0.03, 0.08, 0.08, 0xffffff, 0, TORSO - 0.06 - i * 0.09, 0.22 + (i % 2) * 0.02, 0.3); B(t, 0.16, 0.08, 0.05, 0xc0182a, 0, TORSO - 0.02, 0.22); },
  hombreras: (d, t) => { [-1, 1].forEach(s => { B(t, 0.34, 0.12, 0.4, d.look.ropa, s * 0.44, TORSO + 0.02, 0); B(t, 0.36, 0.04, 0.42, 0xd4af37, s * 0.44, TORSO - 0.05, 0); for (let i = 0; i < 4; i++) B(t, 0.03, 0.12, 0.03, 0xd4af37, s * (0.3 + i * 0.08), TORSO - 0.12, 0.2); }); },
  bandera_capa: (d, t) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.0), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: tex('bandera', 64, 48, g => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#c0182a'; g.fillRect(0, i * 7, 64, 7); } g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, 28, 28); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(4 + (i % 3) * 8, 4 + Math.floor(i / 3) * 10, 3, 3); }) }));
    m.position.set(0, TORSO / 2 - 0.2, -0.3); m.rotation.x = 0.28; t.add(m);
    B(t, 0.9, 0.06, 0.08, 0xd4af37, 0, TORSO - 0.02, -0.22); // barra dorada de la capa en los hombros
  },
  botas_altas: () => {}, dientes_oro: () => {}, estrellas_gorro: () => {}, bigote: () => {}, gafas_sol: () => {}, sonrisa: () => {}, barba: () => {},
};

// ---- jinete completo ---------------------------------------------------------------------------
// Devuelve { modelo, rig (huesos compatibles con animarGLB: UpperArmL/R, LowerArmL/R, Chest, Head), manos, piernas (a pie), cabeza }.
const prep = (o) => ({ hueso: o, q0: o.quaternion.clone(), pq: new THREE.Quaternion() });
export function jineteBloque(d, montado, alto = true) {
  const R = ropaDe(d), piel = d.look.piel, m = new THREE.Group();
  // P2: estampados repetidos en pantalón/mangas (estrellas de Johnny, rombos de Diego) y piezas propias de brazos y abrigo
  const pat = (k, col, f) => f ? matTex(k + d.id + col, tex(k + d.id + col, 32, 32, g => { g.fillStyle = hex(col); g.fillRect(0, 0, 32, 32); f(g); })) : col;
  const matPant = pat('pp', R.pantalon, R.patron), matMang = pat('pm', R.mangas, R.patronMangas || R.patron);
  // Piernas: muslo + espinilla (con bota) y rodilla
  const piernas = [-1, 1].map(s => {
    const cadera = piv(m, s * 0.165, 0, 0);
    B(cadera, 0.3, 0.44, 0.32, matPant, 0, -0.22, 0);
    if (R.faldon) B(cadera, 0.36, 0.46, 0.38, R.faldon, 0, -0.2, 0); // abrigo largo hasta la rodilla
    const rodilla = piv(cadera, 0, -0.42, 0);
    B(rodilla, 0.29, 0.2, 0.31, matPant, 0, -0.08, 0);
    B(rodilla, 0.31, 0.26, 0.33, R.botas, 0, -0.29, 0); B(rodilla, 0.31, 0.08, 0.14, R.botas, 0, -0.38, 0.2);
    if (montado) { cadera.rotation.set(-1.4, 0, s * 0.42); rodilla.rotation.x = 1.45; }
    cadera.userData.rodilla = rodilla; cadera.userData.lado = s;
    return cadera;
  });
  // Torso (pivota en la cintura) con texturas de ropa delante y detrás
  const pecho = piv(m, 0, 0, 0);
  mesh(caja(0.66, TORSO, 0.38), matsTorso(d, R), pecho, 0, TORSO / 2, 0);
  if (R.faldon) { B(pecho, 0.7, 0.5, 0.06, R.faldon, 0, -0.18, -0.2); B(pecho, 0.3, 0.12, 0.42, 0x8a8a96, 0, TORSO + 0.02, 0); } // faldón trasero y cuello alto
  // Brazos: hombro -> codo -> mano
  const brazos = {}, manos = [];
  [['R', -1], ['L', 1]].forEach(([n, s]) => {
    const hombro = piv(pecho, s * 0.46, TORSO - 0.08, 0);
    B(hombro, 0.26, 0.38, 0.3, matMang, 0, -0.12, 0); if (R.manga2) B(hombro, 0.28, 0.09, 0.32, R.manga2, 0, -0.26, 0);
    const codo = piv(hombro, 0, -0.32, 0);
    B(codo, 0.25, 0.3, 0.29, R.antebrazo === 'piel' ? piel : R.antebrazo ?? matMang, 0, -0.12, 0); if (R.puno) B(codo, 0.27, 0.09, 0.31, R.puno, 0, -0.22, 0);
    B(codo, 0.24, 0.14, 0.27, R.manos ?? piel, 0, -0.33, 0);
    const mano = new THREE.Object3D(); mano.position.y = -0.36; codo.add(mano); manos[n === 'R' ? 0 : 1] = mano;
    if (montado) { hombro.rotation.set(-0.85, 0, -s * 0.12); codo.rotation.x = -0.75; } else hombro.rotation.z = s * 0.05;
    brazos[n] = { hombro, codo };
  });
  // Cabeza (pivota en el cuello)
  const cuello = piv(pecho, 0, TORSO, 0);
  B(cuello, 0.24, 0.08, 0.24, piel, 0, 0.03, 0);
  const cabeza = piv(cuello, 0, 0.36, 0);
  B(cabeza, HW, CABEZA_H, HD, piel, 0, 0, 0);
  if (alto) decal(cabeza, HW * 0.96, CABEZA_H * 0.96, caraTex(d), 'cara' + d.id, 0, -0.02, HD / 2 + 0.005);
  else B(cabeza, 0.4, 0.06, 0.01, 0x1a1010, 0, 0.02, HD / 2 + 0.005);
  SOMBRERO[d.look.sombrero]?.(d, cabeza);
  const ext = { piernas, manos, cabeza };
  for (const a of d.look.accesorios) PIEZA[a]?.(d, pecho, ext);
  // Dorsal en la espalda
  decal(pecho, 0.34, 0.17, tex('dorsal' + d.dorsal, 64, 32, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#111'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.dorsal, 32, 17); }), 'dorsal', 0, 0.32, -0.195, Math.PI);
  fusionar(m); m.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const rig = { UpperArmR: prep(brazos.R.hombro), LowerArmR: prep(brazos.R.codo), UpperArmL: prep(brazos.L.hombro), LowerArmL: prep(brazos.L.codo), Chest: prep(pecho), Head: prep(cuello) };
  // piernas para correr a pie: misma interfaz que zancada() (hueso, q0, pq)
  return { modelo: m, rig, manos, cabeza, piernas: piernas.map(prep) };
}

// ---- R4: humanoide de bloques para figuras de Stand (un color, ojos brillantes, pose fija) ------------
// Origen en el suelo, mira a +Z. Devuelve el grupo con userData { cabeza, pecho, manoD, manoI } (pivotes: centro de la cabeza,
// cintura y mano). `alto` = altura total aproximada. Las piezas que se añadan después no se fusionan.
export function humanoideBloque(col, { col2 = col, ojos = 0xffffff, pose = 'reposo', alto = 3, ancho = 1 } = {}) {
  const g = new THREE.Group(), m = piv(g, 0, PIERNA, 0);
  const muslos = [], rodillas = [], hombros = [], codos = [];
  [-1, 1].forEach(s => { const c = piv(m, s * 0.17 * ancho, 0, 0); B(c, 0.3 * ancho, 0.44, 0.32, col2, 0, -0.22, 0); const r = piv(c, 0, -0.42, 0); B(r, 0.29 * ancho, 0.42, 0.31, col, 0, -0.21, 0); muslos.push(c); rodillas.push(r); });
  const pecho = piv(m, 0, 0, 0); B(pecho, 0.7 * ancho, TORSO, 0.4, col, 0, TORSO / 2, 0); B(pecho, 0.6 * ancho, 0.16, 0.36, col2, 0, 0.06, 0);
  const manos = [-1, 1].map(s => {
    const h = piv(pecho, s * 0.48 * ancho, TORSO - 0.08, 0); B(h, 0.26 * ancho, 0.38, 0.3, col2, 0, -0.12, 0);
    const c = piv(h, 0, -0.32, 0); B(c, 0.25 * ancho, 0.42, 0.29, col, 0, -0.18, 0);
    const mano = piv(c, 0, -0.42, 0); B(mano, 0.27 * ancho, 0.14, 0.3, col2, 0, 0.04, 0);
    if (pose === 'cruzados') { h.rotation.set(-0.35, -s * 0.95, 0); c.rotation.x = -1.65; }
    else if (pose === 'guardia') { h.rotation.set(-0.9, -s * 0.3, 0); c.rotation.x = -1.1; }
    else if (pose === 'apunta' && s < 0) { h.rotation.set(-1.45, 0.1, 0); }
    else if (pose === 'jarras' && s < 0) { h.rotation.set(0.15, 0, s * 0.55); c.rotation.z = -s * 1.55; } // mano en la cadera (D4C)
    else h.rotation.z = s * 0.12;
    hombros.push(h); codos.push(c); return mano;
  });
  const cabeza = piv(pecho, 0, TORSO + 0.38, 0); B(cabeza, HW, CABEZA_H, HD, col, 0, 0, 0);
  [-1, 1].forEach(s => B(cabeza, 0.14, 0.08, 0.02, ojos, s * 0.14, 0.04, HD / 2 + 0.01));
  fusionar(g); g.scale.setScalar(alto / (PIERNA + TORSO + 0.38 + CABEZA_H / 2));
  g.userData = { cabeza, pecho, manoD: manos[0], manoI: manos[1], hombros, codos, muslos, rodillas };
  return g;
}

// R4: colores para el impostor lejano (camisa, pantalón y color dominante del gorro/pelo).
const COLOR_SOMBRERO = { gorro_estrellas: 0x9cc4e4, gyro: 0x8a8a8a, casco_jockey: null, rizos_valentine: null, vaquero: 0x7a4a24, vaquero_ancho: 0xe0b060, pluma: null, casco_plumas: 0xf4f4f8, bombin: 0x1a1a1a, cresta: null, kasa: 0xd8c070 };
export function coloresImpostor(d) {
  const R = ropaDe(d), k = d.look.sombrero;
  const sombrero = k === 'casco_jockey' ? d.look.acento : COLOR_SOMBRERO[k] ?? d.look.pelo;
  return { camisa: R.camisa, pantalon: R.pantalon, sombrero, piel: d.look.piel };
}
