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
  // P3 (referencias SBR). Mountain Tim: camisa gris abierta, chal y mangas de leopardo, cinto de balas rojizo, pantalón gris.
  mountain_tim: { camisa: 0x8a8a80, mangas: 0xd8a040, antebrazo: 0x8a8a80, manos: 0x4a3aa0, pantalon: 0x5a5a62, botas: 0x5a3418,
    patronMangas: g => { g.fillStyle = '#3a2410'; for (const [x, y] of [[5, 5], [18, 9], [28, 3], [10, 19], [24, 22], [4, 28], [16, 29]]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } },
    frente: g => { g.fillStyle = '#e0b08a'; g.beginPath(); g.moveTo(22, 0); g.lineTo(32, 30); g.lineTo(42, 0); g.fill(); g.fillStyle = '#d8a040'; g.fillRect(0, 0, 18, 12); g.fillRect(46, 0, 18, 12); g.fillStyle = '#3a2410'; for (const x of [4, 12, 50, 58]) g.fillRect(x, 4, 3, 3);
      g.fillStyle = '#c0c0c8'; g.fillRect(24, 14, 2, 14); g.fillRect(38, 14, 2, 14); g.fillStyle = '#8a3a20'; g.fillRect(0, 54, 64, 10); g.fillStyle = '#e0c080'; for (let i = 0; i < 9; i++) g.fillRect(2 + i * 7, 55, 3, 8); },
    espalda: g => { g.fillStyle = '#d8a040'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#3a2410'; for (const x of [6, 20, 34, 48]) g.fillRect(x, 5, 4, 4); g.fillStyle = '#8a3a20'; g.fillRect(0, 54, 64, 10); } },
  // Sandman: torso desnudo, corsé rojo con tachuelas en la cintura, brazaletes dorados, collar en zigzag negro/amarillo.
  sandman: { camisa: 0xc07850, mangas: 0xc07850, manga2: 0xe8b040, antebrazo: 'piel', puno: 0xe8b040, pantalon: 0xd8c0a0, botas: 0x8a5a2a,
    frente: g => { g.fillStyle = '#a0603c'; g.fillRect(31, 10, 2, 22); g.fillRect(14, 22, 14, 2); g.fillRect(36, 22, 14, 2); g.fillStyle = '#1a1010'; g.fillRect(14, 0, 36, 5); g.fillStyle = '#e8c040'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(15 + i * 6, 5); g.lineTo(18 + i * 6, 0); g.lineTo(21 + i * 6, 5); g.fill(); }
      g.fillStyle = '#8a2020'; g.fillRect(6, 34, 52, 30); g.fillStyle = '#e8c040'; for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) g.fillRect(10 + i * 9, 38 + f * 9, 3, 3); },
    espalda: g => { g.fillStyle = '#8a2020'; g.fillRect(6, 34, 52, 30); g.fillStyle = '#1a1010'; g.fillRect(14, 0, 36, 4); } },
  // Hot Pants: túnica magenta con lazos amarillos, mangas de punto gris rayado, guantes negros.
  hot_pants: { camisa: 0xc0408a, mangas: 0x9a9a9a, manos: 0x1a1a1a, puno: 0x1a1a1a, pantalon: 0x8a3070, botas: 0x6a5a40,
    patronMangas: g => { g.fillStyle = '#6a6a6a'; for (let y = 0; y < 32; y += 6) g.fillRect(0, y, 32, 2); },
    frente: g => { g.fillStyle = '#9a9a9a'; g.fillRect(10, 0, 44, 10); g.fillStyle = '#6a6a6a'; for (let x = 12; x < 54; x += 6) g.fillRect(x, 0, 2, 10);
      const lazo = (x, y) => { g.fillStyle = '#e8c030'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y - 5); g.lineTo(x - 7, y + 5); g.fill(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y - 5); g.lineTo(x + 7, y + 5); g.fill(); g.fillStyle = '#a07010'; g.fillRect(x - 2, y - 2, 4, 4); };
      lazo(18, 22); lazo(46, 20); lazo(32, 40); lazo(14, 52); lazo(50, 52); g.fillStyle = '#d0a020'; g.fillRect(0, 58, 64, 6); },
    espalda: g => { g.fillStyle = '#9a9a9a'; g.fillRect(8, 0, 48, 12); g.fillStyle = '#d0a020'; g.fillRect(0, 58, 64, 6); } },
  // Wekapipo: abrigo largo amarillo mostaza con lunares rojos y turquesa, cuello alto naranja con corbata naranja.
  wekapipo: { camisa: 0xe0d070, mangas: 0xe0d070, pantalon: 0x6a5a3a, botas: 0x3a2a1a, faldon: 0xe0d070, cuello: 0xe06020,
    patron: g => { for (const [x, y, c] of [[6, 6, '#c03030'], [20, 12, '#30a0b0'], [10, 24, '#30a0b0'], [26, 26, '#c03030']]) { g.fillStyle = c; g.fillRect(x, y, 3, 3); } },
    frente: g => { for (const [x, y, c] of [[8, 14, '#c03030'], [52, 10, '#30a0b0'], [12, 40, '#30a0b0'], [54, 36, '#c03030'], [10, 56, '#c03030'], [50, 54, '#30a0b0']]) { g.fillStyle = c; g.fillRect(x, y, 4, 4); }
      g.fillStyle = '#e06020'; g.fillRect(26, 0, 12, 6); g.beginPath(); g.moveTo(27, 6); g.lineTo(37, 6); g.lineTo(35, 44); g.lineTo(32, 48); g.lineTo(29, 44); g.fill(); g.fillStyle = '#b0a050'; g.fillRect(21, 0, 2, 64); g.fillRect(41, 0, 2, 64);
      g.fillStyle = '#8a5a2a'; g.fillRect(0, 54, 64, 7); g.fillStyle = '#30b0b8'; g.fillRect(28, 53, 8, 9); },
    espalda: g => { for (const [x, y, c] of [[14, 14, '#c03030'], [44, 22, '#30a0b0'], [24, 44, '#30a0b0'], [50, 50, '#c03030']]) { g.fillStyle = c; g.fillRect(x, y, 4, 4); } g.fillStyle = '#8a5a2a'; g.fillRect(0, 54, 64, 7); } },
  // Magent: abrigo granate acolchado en bloques con gran cuello rosa.
  magent: { camisa: 0x6a2040, mangas: 0x6a2040, manga2: 0x5a1834, pantalon: 0x4a1830, botas: 0x1a1a1a, faldon: 0x6a2040, cuello: 0xe0a0c0,
    patronMangas: g => { g.fillStyle = '#4a1430'; g.fillRect(0, 10, 32, 2); g.fillRect(0, 21, 32, 2); g.fillRect(15, 0, 2, 32); },
    frente: g => { g.fillStyle = '#4a1430'; for (let y = 12; y < 64; y += 10) g.fillRect(0, y, 64, 2); for (let x = 10; x < 64; x += 14) g.fillRect(x, 10, 2, 54); g.fillStyle = '#d0d0d8'; g.fillRect(26, 0, 12, 12); },
    espalda: g => { g.fillStyle = '#4a1430'; for (let y = 12; y < 64; y += 10) g.fillRect(0, y, 64, 2); for (let x = 10; x < 64; x += 14) g.fillRect(x, 10, 2, 54); } },
  // Pocoloco: peto dorado con anilla grande en el pecho y tiras colgando; brazos al aire.
  pocoloco: { camisa: 0xe0b030, mangas: 0xe0b030, antebrazo: 'piel', pantalon: 0x7a5a2a, botas: 0x4a2a14,
    frente: g => { g.fillStyle = '#b08010'; g.fillRect(0, 0, 64, 4); g.fillRect(8, 8, 2, 40); g.fillRect(54, 8, 2, 40); g.strokeStyle = '#f0f0f0'; g.lineWidth = 4; g.beginPath(); g.arc(32, 36, 8, 0, 7); g.stroke(); g.strokeStyle = '#806010'; g.lineWidth = 1; g.beginPath(); g.arc(32, 36, 10, 0, 7); g.stroke();
      g.fillStyle = '#b08010'; g.fillRect(20, 44, 4, 20); g.fillRect(40, 44, 4, 20); g.fillRect(30, 46, 4, 18); },
    espalda: g => { g.fillStyle = '#b08010'; g.fillRect(0, 0, 64, 4); g.fillRect(30, 4, 4, 60); } },
  // Norisuke: chaleco de escamas azules ovaladas solapadas sobre brazos desnudos con vendas en los antebrazos.
  norisuke: { camisa: 0x4a7a9a, mangas: 0xf0c8a0, antebrazo: 0xe8dcc0, pantalon: 0xb8a888, botas: 0x4a3a2a,
    frente: g => { for (let f = 0; f < 8; f++) for (let i = 0; i < 5; i++) { const x = 6 + i * 13 + (f % 2) * 6, y = 4 + f * 8; g.fillStyle = '#2a4a66'; g.beginPath(); g.ellipse(x, y + 1, 7, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5a8ab0'; g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, 7); g.fill(); } },
    espalda: g => { for (let f = 0; f < 8; f++) for (let i = 0; i < 5; i++) { const x = 6 + i * 13 + (f % 2) * 6, y = 4 + f * 8; g.fillStyle = '#2a4a66'; g.beginPath(); g.ellipse(x, y + 1, 7, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5a8ab0'; g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, 7); g.fill(); } } },
  // O17/P3 jefes que no corren. Blackmore: capucha y gabardina morado oscuro llenas de ojales dorados; pantalón gris con lunares.
  blackmore: { camisa: 0x2a2a5a, mangas: 0x2a2a5a, pantalon: 0x9a9aa6, botas: 0x1a1a22,
    patron: g => { g.fillStyle = '#6a6a78'; for (const [x, y] of [[6, 6], [22, 10], [12, 22], [26, 26]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } },
    frente: g => { g.fillStyle = '#1a1a40'; g.fillRect(30, 0, 4, 64); for (let f = 0; f < 6; f++) for (const x of [20, 44, 10, 54]) { g.fillStyle = '#d8b048'; g.beginPath(); g.arc(x, 8 + f * 9 + (x % 20 ? 4 : 0), 2.6, 0, 7); g.fill(); g.fillStyle = '#1a1a30'; g.beginPath(); g.arc(x, 8 + f * 9 + (x % 20 ? 4 : 0), 1.2, 0, 7); g.fill(); } },
    espalda: g => { for (let f = 0; f < 5; f++) for (const x of [16, 32, 48]) { g.fillStyle = '#d8b048'; g.beginPath(); g.arc(x, 10 + f * 11, 2.6, 0, 7); g.fill(); } } },
  // Ringo: mono blanco abierto con cuello alto, cinturón amarillo con hebilla rosa.
  ringo: { camisa: 0xe8e8f0, mangas: 0xe8e8f0, pantalon: 0xe0e0e8, botas: 0x8a8a90, cuello: 0xf4f4f8,
    frente: g => { g.fillStyle = '#e8b98c'; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 44); g.lineTo(40, 0); g.fill(); g.fillStyle = '#b0b0c0'; g.fillRect(22, 0, 2, 50); g.fillRect(40, 0, 2, 50); g.fillStyle = '#e8c040'; g.fillRect(0, 52, 64, 9); g.fillStyle = '#e080a0'; g.beginPath(); g.arc(32, 56, 6, 0, 7); g.fill(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(32, 56, 3, 0, 7); g.fill(); },
    espalda: g => { g.fillStyle = '#e8c040'; g.fillRect(0, 52, 64, 9); } },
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
  johnny: { ojos: 'grande', cejas: 'recta', boca: 'labios', labios: '#8aa4d0' }, // P4: labios azulados de la ficha
  gyro: { ojos: 'pillo', cejas: 'suave', boca: 'go' },
  diego: { ojos: 'frio', cejas: 'dura', boca: 'labios', labios: '#3a6a2a' },
  valentine: { ojos: 'frio', cejas: 'recta', boca: 'labios', labios: '#c07080' },
  mountain_tim: { ojos: 'pillo', cejas: 'recta', boca: 'seria' },
  sandman: { ojos: 'frio', cejas: 'dura', boca: 'labios', labios: '#4a8a70' },
  hot_pants: { ojos: 'grande', cejas: 'suave', boca: 'labios', labios: '#8a4a9a', pestanas: true },
  wekapipo: { ojos: 'frio', cejas: 'dura', boca: 'labios', labios: '#b07060', marcas: 'cicatriz' }, // P4: cicatrices cosidas en frente y barbilla
  magent: { ojos: 'frio', cejas: 'recta', boca: 'labios', labios: '#c07890' }, // P9: labios rosas y mirada aburrida (referencia)
  pocoloco: { ojos: 'feliz', cejas: 'suave', boca: 'risa', marcas: 'perilla' }, // P4: bigote fino y barba de chivo
  norisuke: { ojos: 'frio', cejas: 'blanca', boca: 'barba', marcas: 'gafas_redondas' }, // P7: gafas redondas oscuras pequeñas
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
    if (f.marcas === 'gafas_redondas') { g.lineWidth = 1.5; g.strokeStyle = '#3a3030'; g.beginPath(); g.moveTo(27, 27); g.lineTo(37, 27); g.moveTo(15, 26); g.lineTo(2, 24); g.moveTo(49, 26); g.lineTo(62, 24); g.stroke(); g.strokeStyle = '#1a1010';
      for (const x of [21, 43]) { g.fillStyle = '#5a4a40'; g.beginPath(); g.arc(x, 28, 6.5, 0, 7); g.fill(); g.fillStyle = '#1c1416'; g.beginPath(); g.arc(x, 28, 5, 0, 7); g.fill(); g.fillStyle = '#8a7a80'; g.fillRect(x - 3, 25, 2, 2); } }
    if (f.marcas === 'pintura') { g.fillStyle = '#c0182a'; g.fillRect(10, 38, 10, 3); g.fillRect(44, 38, 10, 3); }
    if (f.marcas === 'cicatriz') { // P4 Wekapipo: costuras en la frente y la barbilla (ficha)
      g.lineWidth = 2; g.strokeStyle = '#6a3a2a'; g.beginPath(); g.moveTo(8, 8); g.lineTo(56, 10); g.moveTo(48, 12); g.lineTo(52, 40); g.moveTo(24, 56); g.lineTo(40, 56); g.stroke();
      g.lineWidth = 1; g.beginPath(); for (let x = 12; x < 56; x += 6) { g.moveTo(x, 5); g.lineTo(x, 13); } for (let y = 16; y < 40; y += 6) { g.moveTo(47, y); g.lineTo(53, y); } for (let x = 26; x < 40; x += 4) { g.moveTo(x, 53); g.lineTo(x, 59); } g.stroke(); g.strokeStyle = '#1a1010'; }
    if (f.marcas === 'perilla') { g.fillStyle = '#1a1010'; g.fillRect(20, 39, 24, 2); g.fillRect(19, 39, 2, 8); g.fillRect(43, 39, 2, 8); g.fillRect(28, 56, 8, 8); g.fillRect(30, 54, 4, 2); } // bigote fino y barba de chivo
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
  // P8: nuca/melena en mechones de dos tonos con las puntas a distinta altura (antes una losa lisa: de espaldas no se leía como pelo)
  const L = 0.42 + largo, c2 = mezclaHex(c, 0x000000, 0.22), n = 5, w = (HW + 0.06) / n;
  B(p, HW + 0.02, L * 0.6, 0.08, c2, 0, 0.25 - L * 0.3, -0.3);
  for (let i = 0; i < n; i++) { const l = L * (i % 2 ? 0.88 : 1) + (i === 2 ? 0.05 : 0); B(p, w + 0.01, l, 0.1, i % 2 ? c2 : c, -(HW + 0.06) / 2 + w * (i + 0.5), 0.25 - l / 2, -0.32 - (i % 2) * 0.012, 0, 0, (i - 2) * 0.04); }
  [-1, 1].forEach(s => B(p, 0.06, lados + 0.1, HD * 0.7, c, s * 0.34, 0.25 - (lados + 0.1) / 2, -0.06)); // patillas
  if (flequillo) B(p, HW + 0.02, 0.1, 0.06, c, 0, 0.24, 0.3);
}
const rizoGeo = () => _geo.get('rizo') || (() => { const h = new THREE.TorusGeometry(1, 0.32, 6, 16, Math.PI * 1.7); h.userData.compartida = true; _geo.set('rizo', h); return h; })();
const SOMBRERO = {
  // P2 Johnny: gorro-pañuelo de punto azul claro con estrellas rosas que cubre la cabeza y cae por la nuca (herradura: PIEZA herradura);
  // mechones rubios delante de las orejas y por la nuca.
  gorro_estrellas: (d, p) => {
    const c = d.look.pelo, m = matTex('gorroJ', tex('gorroJ', 32, 32, g => { g.fillStyle = '#9cc4e4'; g.fillRect(0, 0, 32, 32); for (const [x, y, r] of [[7, 8, 4], [24, 6, 3.5], [16, 22, 4], [29, 26, 3]]) dibEstrella(g, x, y, r, '#f070b8'); }));
    [-1, 1].forEach(s => { B(p, 0.1, 0.5, 0.14, c, s * 0.33, -0.08, 0.14); B(p, 0.08, 0.3, 0.1, c, s * 0.3, -0.36, 0.2, 0, 0, s * 0.15); });
    B(p, HW + 0.04, 0.36, 0.1, c, 0, -0.06, -0.3); for (let i = 0; i < 4; i++) B(p, 0.08, 0.14, 0.04, c, -0.2 + i * 0.13, 0.17, 0.3, 0, 0, (i - 1.5) * 0.2);
    // P4: más mechones (ficha): sueltos por la frente y las mejillas y puntas saliendo por la nuca bajo el pañuelo
    const c2 = mezclaHex(c, 0xb08a40, 0.3);
    [-1, 1].forEach(s => { B(p, 0.06, 0.34, 0.05, c2, s * 0.27, -0.02, 0.31, 0, 0, s * 0.12); B(p, 0.07, 0.22, 0.06, c, s * 0.4, -0.3, 0.06, 0, 0, s * 0.35); B(p, 0.06, 0.18, 0.06, c2, s * 0.36, -0.5, 0.1, 0, 0, s * 0.2); });
    for (let i = 0; i < 5; i++) B(p, 0.08, 0.2 + (i % 2) * 0.1, 0.06, i % 2 ? c2 : c, -0.24 + i * 0.12, -0.3 - (i % 2) * 0.05, -0.36, 0.3, 0, (i - 2) * 0.18);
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
    const rizo = (x, y, z, r, ry) => { const g = rizoGeo();
      const a = mesh(g, c, p, x, y, z, 0, ry, 0.5); a.scale.set(r, r, r * 0.8); const b = mesh(g, c2, p, x, y, z, 0, ry, 2.5); b.scale.set(r * 0.45, r * 0.45, r * 0.7); };
    [-1, 1].forEach(s => { rizo(s * 0.5, 0.06, 0.04, 0.13, 0); rizo(s * 0.52, -0.22, 0.0, 0.14, 0); rizo(s * 0.46, -0.48, -0.06, 0.12, 0); rizo(s * 0.3, -0.62, -0.2, 0.11, s * 0.6); });
    rizo(0, -0.5, -0.4, 0.12, Math.PI);
    // P8: de espaldas también rizos en espiral sobre la melena (antes una losa lisa)
    for (const [x, y, r] of [[-0.2, 0.12, 0.1], [0.2, 0.12, 0.1], [0, -0.06, 0.11], [-0.24, -0.24, 0.1], [0.24, -0.24, 0.1], [0, -0.34, 0.09]]) rizo(x, y, -0.41, r, Math.PI);
  },
  // P3 Mountain Tim: sombrero de vaquero con rayas de cebra, ala curvada; pelo rubio oscuro.
  vaquero: (d, p) => {
    const z = matTex('cebra', tex('cebra', 32, 32, g => { g.fillStyle = '#ececec'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#1e1e1e'; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8 + 4, 0); g.lineTo(i * 8 + 10, 32); g.lineTo(i * 8 + 6, 32); g.fill(); } }));
    pelo(p, d.look.pelo, { flequillo: false, largo: 0.12, lados: 0.3 }); B(p, 0.3, 0.12, 0.06, d.look.pelo, -0.12, 0.22, 0.3, 0, 0, -0.2);
    B(p, 0.66, 0.05, 0.9, z, 0, 0.32, 0);
    [-1, 1].forEach(s => B(p, 0.26, 0.05, 0.9, z, s * 0.43, 0.39, 0, 0, 0, s * 0.55));
    B(p, 0.5, 0.3, 0.52, z, 0, 0.48, 0); B(p, 0.2, 0.06, 0.54, 0x1e1e1e, 0, 0.63, 0); B(p, 0.52, 0.06, 0.54, 0x1e1e1e, 0, 0.36, 0);
  },
  // P3 Sandman: pelo negro con dos trenzas largas verde menta cayendo por delante y coleta negra detrás.
  pluma: (d, p) => {
    const c = d.look.pelo, m = 0x90c8a0, m2 = 0x6aa880;
    B(p, HW + 0.06, 0.14, HD + 0.06, c, 0, 0.31, 0); B(p, HW + 0.02, 0.1, 0.06, c, 0, 0.24, 0.3); B(p, HW + 0.04, 0.4, 0.1, c, 0, 0.1, -0.31);
    for (let i = 0; i < 5; i++) B(p, 0.13, 0.14, 0.12, i % 2 ? 0x2a2020 : c, 0, -0.16 - i * 0.14, -0.38 - i * 0.02); // coleta negra
    [-1, 1].forEach(s => {
      B(p, 0.08, 0.36, HD * 0.8, m, s * 0.35, 0.12, -0.04); B(p, 0.14, 0.14, 0.14, m, s * 0.28, 0.32, 0.18);
      for (let i = 0; i < 8; i++) B(p, 0.12, 0.12, 0.11, i % 2 ? m2 : m, s * (0.32 - i * 0.008), -0.12 - i * 0.12, 0.2 + Math.min(i, 3) * 0.02, 0, 0, i % 2 ? 0.4 : -0.4);
      B(p, 0.1, 0.08, 0.1, 0xe8b040, s * 0.26, -1.08, 0.26);
    });
  },
  // P3 Hot Pants: casco dorado con borde de piel negra y espiral arriba; melena corta rosa/lila hasta la barbilla.
  casco_plumas: (d, p) => {
    const c = d.look.pelo, o = 0xd4a830;
    pelo(p, c, { flequillo: true, largo: 0.0, lados: 0.42 }); [-1, 1].forEach(s => { B(p, 0.12, 0.14, 0.3, c, s * 0.34, -0.22, 0.06); B(p, 0.1, 0.12, 0.22, c, s * 0.35, -0.34, 0.1); }); // melena rosa hasta la barbilla
    B(p, HW + 0.12, 0.08, HD + 0.12, 0x1a1a1a, 0, 0.24, 0); B(p, HW + 0.06, 0.26, HD + 0.06, o, 0, 0.4, 0);
    B(p, 0.14, 0.34, HD * 0.8, 0x1a1a1a, -0.36, 0.3, -0.04); B(p, 0.1, 0.2, HD * 0.5, 0x2a2a2a, -0.4, 0.12, -0.08); // P9: piel negra en un lado del casco
    B(p, HW - 0.06, 0.12, HD - 0.06, o, 0, 0.58, 0); B(p, HW - 0.26, 0.08, HD - 0.26, o, 0, 0.68, 0); // cúpula escalonada (antes quedaba comentada y el casco era plano)
    for (const [x, z] of [[-0.2, 0.33], [0, 0.34], [0.2, 0.33], [0.33, 0.1], [0.33, -0.15]]) B(p, 0.05, 0.05, 0.03, 0xf0d070, x, 0.46, z); // remaches
    B(p, 0.08, 0.3, 0.05, 0xa07810, 0, 0.42, HD / 2 + 0.04); B(p, HW * 0.6, 0.04, 0.2, o, 0, 0.27, 0.4, 0.1);
    B(p, 0.08, 0.1, 0.08, 0xa07810, 0, 0.75, 0); for (let i = 0; i < 5; i++) B(p, 0.06, 0.1, 0.06, o, Math.sin(i * 1.4) * 0.05 + i * 0.02, 0.82 + i * 0.08, Math.cos(i * 1.4) * 0.05 - 0.03); // tallo en espiral unido a la cúpula
  },
  // P3 Wekapipo: cabeza rapada beige con líneas dibujadas; cuello alto naranja (ROPA.cuello).
  bombin: (d, p) => {
    const c = d.look.pelo; B(p, HW + 0.03, 0.06, HD + 0.03, c, 0, 0.29, 0);
    for (let i = 0; i < 3; i++) B(p, 0.02, 0.025, HD + 0.04, 0x8a7a5a, -0.18 + i * 0.18, 0.325, 0); [-1, 1].forEach(s => B(p, 0.03, 0.26, HD * 0.7, c, s * 0.32, 0.12, -0.04));
    // P8 espalda: nuca rapada con la rejilla de líneas cosidas y el cuello alto naranja levantado detrás de la cabeza
    B(p, HW + 0.02, 0.5, 0.03, c, 0, 0.06, -HD / 2 - 0.005);
    for (let i = 0; i < 4; i++) B(p, 0.025, 0.5, 0.02, 0x8a7a5a, -0.24 + i * 0.16, 0.06, -HD / 2 - 0.025);
    for (let i = 0; i < 3; i++) B(p, HW, 0.025, 0.02, 0x8a7a5a, 0, 0.22 - i * 0.16, -HD / 2 - 0.025);
    B(p, HW + 0.1, 0.3, 0.07, 0xe06020, 0, -0.26, -0.34, -0.25); B(p, HW + 0.12, 0.05, 0.08, 0xb04010, 0, -0.12, -0.38, -0.25); // cuello alto
  },
  // P3 Magent: sombrero de copa granate ladeado sobre pelo oscuro rizado por los lados (cuello rosa: ROPA.cuello).
  cresta: (d, p) => {
    const c = d.look.pelo, h = 0x5a1a3a, k = piv(p, 0.05, 0.3, 0); k.rotation.z = -0.18;
    [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) B(p, 0.12, 0.12, 0.12, c, s * 0.35, 0.18 - i * 0.12, 0.05 - i * 0.08, 0, 0, i % 2 ? 0.5 : -0.3); });
    B(p, HW + 0.04, 0.08, HD + 0.04, c, 0, 0.29, 0);
    // P8 espalda: melena rizada oscura por la nuca (cubos girados con brillos magenta, como en la referencia) y no una nuca de piel
    for (let f = 0; f < 3; f++) for (let i = 0; i < 4 - (f === 2 ? 1 : 0); i++) { const x = -0.24 + i * 0.16 + (f === 2 ? 0.08 : 0);
      B(p, 0.17, 0.17, 0.14, (i + 2 * f) % 4 ? c : 0x7a2454, x, 0.2 - f * 0.17, -0.31 - (i % 2) * 0.02, 0.3, 0, (i + f) % 2 ? 0.6 : -0.4); }
    B(k, 0.9, 0.05, 0.84, h, 0, 0.03, 0); B(k, 0.56, 0.48, 0.54, h, 0, 0.3, 0); B(k, 0.58, 0.08, 0.56, 0xa04070, 0, 0.1, 0);
  },
  // P3 Blackmore: capucha morada oscura con ojales dorados; melena beige larga saliendo por delante.
  ala_blackmore: (d, p) => {
    const c = 0x2a2a5a, c2 = 0x1c1c40, pl = d.look.pelo;
    [-1, 1].forEach(s => { B(p, 0.12, 0.7, 0.14, pl, s * 0.3, -0.3, 0.2); B(p, 0.1, 0.3, 0.12, pl, s * 0.36, -0.72, 0.24, 0.2); });
    B(p, HW + 0.14, 0.2, HD + 0.14, c, 0, 0.37, 0); B(p, 0.1, 0.7, HD + 0.1, c, -0.37, 0.05, -0.02); B(p, 0.1, 0.7, HD + 0.1, c, 0.37, 0.05, -0.02);
    B(p, HW + 0.14, 0.8, 0.12, c, 0, 0.02, -0.34); B(p, HW + 0.16, 0.06, 0.12, c2, 0, 0.3, 0.32); B(p, 0.3, 0.16, 0.3, c, 0, 0.52, -0.08, -0.3);
    [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) B(p, 0.03, 0.06, 0.06, 0xd8b048, s * 0.43, 0.3 - i * 0.18, 0.12); });
  },
  // P3 Ringo: pelo gris plateado peinado hacia atrás y perilla (sin sombrero).
  ringo: (d, p) => {
    const c = d.look.pelo;
    B(p, HW + 0.06, 0.16, HD + 0.08, c, 0, 0.32, -0.02); B(p, HW + 0.02, 0.12, 0.1, c, 0, 0.36, 0.28, -0.4); B(p, HW, 0.36, 0.1, c, 0, 0.08, -0.32);
    [-1, 1].forEach(s => B(p, 0.06, 0.3, HD * 0.7, c, s * 0.34, 0.12, -0.06)); B(p, 0.14, 0.1, 0.1, c, 0.1, 0.44, 0.22, 0, 0, 0.3);
    B(p, 0.12, 0.12, 0.04, 0x6a6a70, 0, -0.27, HD / 2 + 0.02);
  },
  // P3 Pocoloco: casco/capucha dorada con relieve y orejeras en espiral.
  vaquero_ancho: (d, p) => {
    const o = 0xe0b030, o2 = 0xb08010;
    B(p, HW + 0.1, 0.28, HD + 0.1, o, 0, 0.4, 0); B(p, HW - 0.04, 0.1, HD - 0.04, o, 0, 0.58, 0); B(p, HW + 0.12, 0.07, HD + 0.12, o2, 0, 0.27, 0);
    B(p, HW + 0.1, 0.6, 0.12, o, 0, 0.08, -0.33); for (const x of [-0.2, 0, 0.2]) B(p, 0.06, 0.6, 0.04, o2, x, 0.12, -0.4); B(p, HW + 0.12, 0.06, 0.06, o2, 0, -0.2, -0.4); // P8: relieve en la nuca
    [-1, 1].forEach(s => { B(p, 0.1, 0.5, HD + 0.08, o, s * 0.36, 0.1, -0.02);
      B(p, 0.07, 0.24, 0.08, o, s * 0.42, -0.2, 0.06); // P4: orejeras en espiral grandes, de frente, colgando a la altura de la mandíbula
      const a = mesh(rizoGeo(), o, p, s * 0.5, -0.36, 0.08, 0, s * 0.35, s * 0.9); a.scale.set(0.13, 0.13, 0.16); const b = mesh(rizoGeo(), 0xd86a28, p, s * 0.5, -0.36, 0.1, 0, s * 0.35, s * 0.9); b.scale.set(0.06, 0.06, 0.1); });
    for (const [x, y, z, rx] of [[-0.18, 0.44, HD / 2 + 0.07, 0], [0.18, 0.44, HD / 2 + 0.07, 0], [0, 0.6, 0.12, -Math.PI / 2], [0, 0.48, -HD / 2 - 0.07, Math.PI]]) { // medallones naranjas con borde
      const m = mesh(_geo.get('medPoco') || (() => { const h = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12).rotateX(Math.PI / 2); h.userData.compartida = true; _geo.set('medPoco', h); return h; })(), o2, p, x, y, z, rx); const n = mesh(_geo.get('medPoco'), 0xe8782c, p, x, y, z, rx); n.scale.set(0.72, 0.72, 1.4); }
  },
  // P3 Norisuke: pelo canoso corto con tiritas/vendas en la cabeza (sin kasa).
  kasa: (d, p) => {
    pelo(p, d.look.pelo, { flequillo: false, lados: 0.25 });
    // P7: tiritas cruzadas (pares en X) sobre la coronilla, la frente y el lado derecho, como en la ref. norisuke_1
    const V = 0xf6f2e8, V2 = 0xd8d0c0;
    for (const r of [0.65, -0.65]) B(p, 0.36, 0.03, 0.09, r > 0 ? V : V2, 0.04, 0.38 + (r > 0 ? 0.005 : 0), 0.02, 0, r, 0); // X en la coronilla
    for (const r of [0.6, -0.6]) B(p, 0.2, 0.065, 0.03, r > 0 ? V : V2, -0.15, 0.3, 0.32 + (r > 0 ? 0.006 : 0), 0, 0, r); // X sobre la ceja izquierda
    for (const r of [0.6, -0.6]) B(p, 0.2, 0.065, 0.03, r > 0 ? V : V2, 0.16, 0.33, 0.31 + (r > 0 ? 0.006 : 0), 0, 0, r); // X en la frente derecha
    for (const r of [0.7, -0.7]) B(p, 0.03, 0.065, 0.2, r > 0 ? V : V2, 0.36 + (r > 0 ? 0.006 : 0), 0.28, 0.06, r, 0, 0); // X en la sien
    B(p, 0.06, 0.06, 0.04, V, 0.24, 0.1, 0.3);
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
  // P9 Magent: chorrera blanca con broche morado y el gran cuello de piel rosa abierto sobre los hombros (referencia).
  traje_magent: (d, t) => {
    B(t, 0.24, 0.16, 0.08, 0xe8e4f0, 0, TORSO - 0.06, 0.2); B(t, 0.16, 0.12, 0.06, 0xe8e4f0, 0, TORSO - 0.18, 0.22, 0.3); S(t, 0.05, 0x8040a0, 0, TORSO - 0.12, 0.26);
    [-1, 1].forEach(s => { B(t, 0.34, 0.1, 0.46, d.look.acento, s * 0.36, TORSO + 0.04, -0.02, 0, 0, s * -0.35); B(t, 0.12, 0.34, 0.08, d.look.acento, s * 0.2, TORSO - 0.12, 0.21, 0, 0, s * 0.25); });
    B(t, 0.6, 0.26, 0.08, d.look.acento, 0, TORSO + 0.1, -0.24, -0.35);
  },
  // P9 Hot Pants: bufanda de punto gris a rayas enrollada al cuello y caída por delante (referencia).
  bufanda: (d, t) => {
    const g1 = 0x9a9a9a, g2 = 0xc0c0c0;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; B(t, 0.46, 0.08, 0.12, i % 2 ? g1 : g2, Math.sin(a) * 0.17, TORSO + 0.02 + (i % 2) * 0.04, Math.cos(a) * 0.17, 0, a); B(t, 0.48, 0.06, 0.12, i % 2 ? g2 : g1, Math.sin(a) * 0.18, TORSO + 0.08 - (i % 2) * 0.04, Math.cos(a) * 0.18, 0, a); }
    for (let i = 0; i < 4; i++) B(t, 0.14, 0.09, 0.06, i % 2 ? g1 : g2, 0.12, TORSO - 0.08 - i * 0.09, 0.22, 0.1);
  },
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
  if (R.faldon) B(pecho, 0.7, 0.5, 0.06, R.faldon, 0, -0.18, -0.2); // faldón trasero
  if (R.cuello || R.faldon) { const c = R.cuello ?? 0x8a8a96, k = R.cuello ? 1 : 0; B(pecho, 0.3 + k * 0.24, 0.12 + k * 0.2, 0.42, c, 0, TORSO + 0.02 + k * 0.08, -k * 0.04); if (k) [-1, 1].forEach(s => B(pecho, 0.07, 0.4, 0.32, c, s * 0.37, TORSO + 0.16, 0.02, 0, 0, -s * 0.35)); } // cuello alto (Wekapipo, Magent, Ringo)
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
const COLOR_SOMBRERO = { gorro_estrellas: 0x9cc4e4, gyro: 0x8a8a8a, casco_jockey: null, rizos_valentine: null, vaquero: 0xe8e8e8, vaquero_ancho: 0xe0b030, pluma: null, casco_plumas: 0xd4a830, bombin: null, cresta: 0x5a1a3a, kasa: null };
export function coloresImpostor(d) {
  const R = ropaDe(d), k = d.look.sombrero;
  const sombrero = k === 'casco_jockey' ? d.look.acento : COLOR_SOMBRERO[k] ?? d.look.pelo;
  return { camisa: R.camisa, pantalon: R.pantalon, sombrero, piel: d.look.piel };
}
