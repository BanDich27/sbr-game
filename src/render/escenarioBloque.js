// O18/O19: escenario en estilo bloque (directiva 2026-11-30). Todo por código, horneado en geometrías con color por vértice
// (1 draw call por tipo con InstancedMesh). Origen en el suelo (y = 0), mira a +Z. Funciona sin DOM salvo las pancartas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tex } from './bloque.js';

// ---- horneado ---------------------------------------------------------------------------------
// Pieza: [w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0] (y = centro) o { g: geometría, c, p: [x,y,z], r: [rx,ry,rz] }.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
export function hornear(piezas) {
  const gs = piezas.map(pz => {
    let g, c, x, y, z, rx = 0, ry = 0, rz = 0;
    if (Array.isArray(pz)) { const [w, h, d] = pz; [, , , c, x, y, z, ry = 0, rx = 0, rz = 0] = pz; g = new THREE.BoxGeometry(w, h, d); }
    else { g = pz.g.clone(); c = pz.c; [x, y, z] = pz.p; [rx, ry, rz] = pz.r || [0, 0, 0]; }
    g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s));
    _c.setHex(c); const a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) { a[i] = _c.r; a[i + 1] = _c.g; a[i + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  });
  const out = mergeGeometries(gs); gs.forEach(g => g.dispose()); out.userData.compartida = true; return out;
}
const cache = new Map();
const memo = (k, f) => { let g = cache.get(k); if (!g) { g = f(); cache.set(k, g); } return g; };
const R45 = Math.PI / 4;

// ---- O19: decorado ----------------------------------------------------------------------------
// Pino de pisos de bloques (alto ~7). `nieve`: losas blancas encima de cada piso.
export const pinoGeo = (hoja = 0x1f6a3a, tronco = 0x5a3a20, nieve = false) => memo(`pino${hoja}${nieve}`, () => {
  const p = [[0.7, 2.4, 0.7, tronco, 0, 1.2, 0]], pisos = [[4.4, 1.6, 2.3], [3.4, 1.5, 3.7], [2.4, 1.4, 5.0], [1.3, 1.2, 6.1]];
  pisos.forEach(([w, h, y], i) => { p.push([w, h, w, i % 2 ? mezcla(hoja, 0x000000, 0.12) : hoja, 0, y, 0, i % 2 ? R45 : 0]); if (nieve) p.push([w * 0.82, 0.22, w * 0.82, 0xf2f6fa, 0, y + h / 2 + 0.08, 0, i % 2 ? R45 : 0]); });
  return hornear(p);
});
// Palmera: tronco en tramos que se curvan, 6 hojas largas caídas y cocos.
export const palmeraGeo = () => memo('palmera', () => {
  const p = []; let x = 0;
  for (let i = 0; i < 6; i++) { x += i * 0.07; p.push([0.55 - i * 0.03, 1.0, 0.55 - i * 0.03, i % 2 ? 0x7a5230 : 0x8a6238, x, 0.5 + i * 0.95, 0]); }
  const top = 6.1; p.push([0.8, 0.5, 0.8, 0x2e9a4a, x, top, 0]);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.push({ g: new THREE.BoxGeometry(0.7, 0.14, 3.0).translate(0, 0, 1.5), c: i % 2 ? 0x2e9a4a : 0x3ab858, p: [x, top + 0.1, 0], r: [0.5, a, 0] }); }
  [[0.3, 0], [-0.25, 0.2], [0, -0.3]].forEach(([dx, dz]) => p.push([0.32, 0.32, 0.32, 0x5a3a1a, x + dx, top - 0.35, dz]));
  return hornear(p);
});
// Saguaro: tallo con dos brazos en L.
export const cactusGeo = (alto = 6) => memo('cactus' + alto, () => {
  const v = 0x3a8a3a, v2 = 0x2f7a32, k = alto / 6;
  return hornear([[0.9, 6 * k, 0.9, v, 0, 3 * k, 0], [0.5, 0.3, 0.5, v2, 0, 6 * k + 0.15, 0],
    [1.2, 0.6, 0.6, v2, 0.85, 2.4 * k, 0], [0.6, 2.2 * k, 0.6, v, 1.2, 2.4 * k + 1.1 * k, 0],
    [1.0, 0.6, 0.6, v2, -0.75, 3.4 * k, 0], [0.6, 1.6 * k, 0.6, v, -1.05, 3.4 * k + 0.8 * k, 0],
    ...[0.2, -0.2].flatMap(dz => [[0.1, 0.1, 0.1, 0xe8e0a0, 0.46, 4 * k, dz], [0.1, 0.1, 0.1, 0xe8e0a0, -0.46, 1.6 * k, dz]])]);
});
// Roca: tres bloques girados (dos tonos); `nieve` añade una losa blanca.
export const rocaGeo = (col = 0x8a8070, nieve = false) => memo(`roca${col}${nieve}`, () => {
  const c2 = mezcla(col, 0x000000, 0.18), p = [[1.8, 1.0, 1.5, col, 0, 0.5, 0, 0.3], [1.1, 0.8, 1.1, c2, 0.7, 0.4, 0.5, 0.9], [1.0, 1.3, 1.0, col, -0.5, 0.65, -0.3, R45, 0.1]];
  if (nieve) p.push([1.5, 0.18, 1.3, 0xf2f6fa, 0, 1.08, 0, 0.3], [0.85, 0.18, 0.85, 0xf2f6fa, -0.5, 1.38, -0.3, R45]);
  return hornear(p);
});
// Mesa del desierto: estratos de dos tonos con escalones (12 x 10 x 12).
export const mesaGeo = () => memo('mesa', () => hornear([[12, 3, 12, 0xb04a2a, 0, 1.5, 0], [11.4, 2.6, 11.4, 0xc8683a, 0, 4.3, 0], [10.8, 2.4, 10.8, 0xa8442a, 0, 6.8, 0], [9.6, 2.2, 9.6, 0xd07a48, 0.4, 9.1, -0.3]]));
// Montaña escalonada (alto ~50, base ~50). Con `nieve` los dos últimos pisos llevan nieve.
export const montanaGeo = (col = 0x8a8f98, nieve = true) => memo(`mont${col}${nieve}`, () => {
  const p = [];
  [[50, 12], [40, 11], [30, 10], [20, 9], [11, 8]].reduce((y, [w, h], i) => { p.push([w, h, w * 0.9, i % 2 ? mezcla(col, 0x000000, 0.1) : col, (i % 2) * 1.5, y + h / 2, 0, i * 0.35]); if (nieve && i >= 3) p.push([w * 0.9, 0.8, w * 0.8, 0xf2f6fa, (i % 2) * 1.5, y + h + 0.3, 0, i * 0.35]); return y + h; }, 0);
  return hornear(p);
});
// Mata de hierba: tres hojas de bloque en abanico.
export const hierbaGeo = (col = 0xb0c050) => memo('hierba' + col, () => hornear([-1, 0, 1].map(i => ({ g: new THREE.BoxGeometry(0.18, 1.4, 0.1).translate(0, 0.7, 0), c: i ? col : mezcla(col, 0xffffff, 0.15), p: [i * 0.12, 0, 0], r: [0, i * 0.8, i * 0.3] }))));
// Granero rojo con tejado a dos aguas, puerta y remates blancos (8 x ~6.5 x 6).
export const graneroGeo = () => memo('granero', () => hornear([[8, 4, 6, 0xa03a2a, 0, 2, 0], [8.4, 0.3, 3.6, 0x6a3a2a, 0, 4.9, 1.45, 0, 0.6], [8.4, 0.3, 3.6, 0x6a3a2a, 0, 4.9, -1.45, 0, -0.6],
  [2.4, 2.8, 0.1, 0x7a2a1a, 0, 1.4, 3.02], [2.6, 0.2, 0.12, 0xf0f0f0, 0, 2.9, 3.04], [0.2, 2.8, 0.12, 0xf0f0f0, 0, 1.4, 3.04, 0, 0, 0.7], [0.2, 2.8, 0.12, 0xf0f0f0, 0, 1.4, 3.04, 0, 0, -0.7], [8.1, 0.2, 6.1, 0xf0f0f0, 0, 4, 0]]));
// Molino de viento: torre de celosía en bloques y rueda de aspas (alto ~13).
export const molinoGeo = () => memo('molino', () => {
  const p = [[1.4, 11, 1.4, 0xd8d8d8, 0, 5.5, 0], [2.4, 0.4, 2.4, 0xb0b0b0, 0, 0.2, 0], [0.8, 0.8, 1.6, 0xb04030, 0, 11.4, 0.2]];
  for (let i = 0; i < 8; i++) p.push({ g: new THREE.BoxGeometry(0.5, 2.6, 0.08).translate(0, 1.6, 0), c: i % 2 ? 0xe8e8e8 : 0xc04030, p: [0, 11.4, 1.1], r: [0, 0, i * R45] });
  p.push([2.4, 0.5, 0.1, 0xc04030, 0, 11.4, -1.2]);
  return hornear(p);
});
// Ciprés del pantano: base ensanchada, copa de bloques y musgo colgando.
export const cipresGeo = () => memo('cipres', () => {
  const t = 0x5a4a30, h = 0x3a6a3a, mus = 0x8a9a7a, p = [[1.6, 1.2, 1.6, t, 0, 0.6, 0, R45], [0.9, 8, 0.9, t, 0, 4.6, 0]];
  [[6, 1.8, 8.6], [4.6, 1.6, 10.2], [2.8, 1.4, 11.6]].forEach(([w, hh, y], i) => p.push([w, hh, w * 0.9, i % 2 ? 0x2f5a30 : h, 0, y, 0, i * 0.4]));
  [[-2.4, 0.6], [2.2, -0.8], [0.5, 2.3], [-1, -2.2]].forEach(([x, z], i) => p.push([0.25, 1.6 + (i % 2) * 0.8, 0.25, mus, x, 7.2 - (i % 2) * 0.4, z]));
  return hornear(p);
});
// Junco: tallo con penacho marrón.
export const juncoGeo = () => memo('junco', () => hornear([[0.1, 2.2, 0.1, 0x7a9a40, 0, 1.1, 0], [0.1, 1.8, 0.1, 0x6a8a38, 0.2, 0.9, 0.1, 0, 0, -0.2], [0.18, 0.5, 0.18, 0x6a4a2a, 0, 2.3, 0]]));

// ---- O19: obstáculos (misma medida que las primitivas/GLB anteriores para r = 1, base en y = 0) ----------
export function obstaculoGeo(tipo) {
  switch (tipo) {
    case 'cactus': return memo('ob_cactus', () => { const v = 0x3f8f3a, v2 = 0x2f7a32; return hornear([[0.8, 3.2, 0.8, v, 0, 1.6, 0], [0.4, 0.2, 0.4, v2, 0, 3.3, 0], [0.9, 0.45, 0.45, v2, 0.6, 1.3, 0], [0.45, 1.2, 0.45, v, 0.9, 1.9, 0], [0.8, 0.45, 0.45, v2, -0.55, 1.8, 0], [0.45, 0.9, 0.45, v, -0.8, 2.25, 0], [0.12, 0.12, 0.12, 0xf0a040, 0, 3.45, 0]]); });
    case 'roca': return memo('ob_roca', () => hornear([[2.0, 1.1, 1.6, 0x8a8a90, 0, 0.55, 0, 0.3], [1.1, 0.9, 1.0, 0x74747c, 0.6, 0.85, 0.2, 0.8], [0.9, 0.6, 0.9, 0x9a9aa0, -0.6, 0.3, 0.6, 0.2]]));
    case 'roca_grande': return memo('ob_rocag', () => hornear([[2.3, 1.4, 2.0, 0x70707a, 0, 0.7, 0, 0.2], [1.6, 1.0, 1.5, 0x5e5e68, 0.2, 1.6, -0.1, 0.9], [0.9, 0.7, 0.9, 0x80808a, -0.8, 0.35, 0.8, 0.4]]));
    case 'arbol': return memo('ob_arbol', () => { const g = pinoGeo(0x2f7a3a, 0x6a4a2a).clone(); g.scale(0.65, 0.65, 0.65); g.userData.compartida = true; return g; });
    case 'tronco': return memo('ob_tronco', () => hornear([[2.8, 0.7, 0.7, 0x6a4a2a, 0, 0.35, 0], [0.06, 0.6, 0.6, 0xd8b080, 1.42, 0.35, 0], [0.06, 0.6, 0.6, 0xd8b080, -1.42, 0.35, 0], [0.5, 0.3, 0.3, 0x5a3a20, 0.6, 0.85, 0, 0, 0, 0.5], [0.3, 0.15, 0.3, 0xb04030, -0.7, 0.78, 0.15]]));
    case 'valla': return memo('ob_valla', () => hornear([[0.25, 1.1, 0.25, 0x8a6030, -1.45, 0.55, 0], [0.25, 1.1, 0.25, 0x8a6030, 1.45, 0.55, 0], [0.25, 1.1, 0.25, 0x8a6030, 0, 0.55, 0], [3.2, 0.22, 0.12, 0xb88a50, 0, 0.8, 0.1], [3.2, 0.22, 0.12, 0xb88a50, 0, 0.4, 0.1]]));
  }
  return null;
}
// N2: árbol de bosque con el carácter de la etapa (palmeral en la playa, cactus en el desierto, ciprés en el pantano, pino nevado en invierno).
export function arbolDecorGeo(decor) {
  const f = { playa: () => palmeraGeo(), desierto: () => cactusGeo(6), pantano: () => cipresGeo(), invierno: () => pinoGeo(0x1f5a3a, 0x4a3220, true) }[decor];
  return f ? memo('ob_arbol_' + decor, () => { const g = f().clone(); g.scale(0.65, 0.65, 0.65); g.userData.compartida = true; return g; }) : obstaculoGeo('arbol');
}

// ---- O23: rampas de salto de bloques por etapa (para W5) --------------------------------------
// Base en y = 0, sube hacia +Z: largo RAMPA.largo (z ∈ [-largo/2, largo/2]), alto RAMPA.alto en el borde de salida, ancho RAMPA.ancho.
// Estilos por `decor`: tierra con tablones (por defecto), adobe (desierto), troncos (montaña/pantano), nieve con hielo (invierno),
// cajas apiladas con tablón (ciudad). Cuña maciza + piezas encima; ~1-2 k triángulos, 1 draw call.
export const RAMPA = { largo: 7, alto: 1.6, ancho: 5 };
function cuna(w, h, l) {
  const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(l, 0), new THREE.Vector2(l, h)]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(w / 2, 0, -l / 2); return g;
}
export function rampaGeo(decor = 'llanura') {
  const est = { desierto: 'adobe', montana: 'troncos', pantano: 'troncos', invierno: 'nieve', ciudad: 'cajas' }[decor] || 'tierra';
  return memo('rampa_' + est + (decor === 'pantano' ? '_p' : ''), () => {
    const { largo: L, alto: H, ancho: W } = RAMPA, a = Math.atan2(H, L), sl = Math.hypot(L, H), p = [];
    const enRampa = (s, alza = 0) => [-L / 2 + L * s - Math.sin(a) * alza, H * s + Math.cos(a) * alza]; // punto de la superficie (z, y)
    const base = { tierra: 0x8a5a32, adobe: 0xc8784a, troncos: 0x5a3e24, nieve: 0xeef4fa, cajas: 0x6a6a70 }[est];
    if (est !== 'cajas') p.push({ g: cuna(W, H, L), c: base, p: [0, 0, 0] });
    if (est === 'tierra') { // tablones atravesados, dos largueros y estacas en el borde
      for (let i = 0; i < 9; i++) { const [z, y] = enRampa((i + 0.5) / 9, 0.06); p.push([W + 0.2, 0.1, sl / 9 - 0.1, i % 2 ? 0xb88a50 : 0xa8784a, 0, y, z, 0, -a]); }
      for (const x of [-1, 1]) { const [z, y] = enRampa(0.5, 0.14); p.push([0.22, 0.1, sl, 0x6a4a2a, x * (W / 2 - 0.3), y, z, 0, -a]); p.push([0.3, H + 0.5, 0.3, 0x6a4a2a, x * (W / 2 + 0.05), (H + 0.5) / 2, L / 2 - 0.15]); }
      p.push([W + 0.4, 0.3, 0.4, 0x5a3a20, 0, H + 0.05, L / 2 - 0.2]);
    } else if (est === 'adobe') { // ladrillos de adobe a tresbolillo, borde de vigas
      for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const [z, y] = enRampa((i + 0.5) / 7, 0.07), dx = (k - 1.5) * (W / 4) + (i % 2 ? W / 8 : 0);
        if (Math.abs(dx) < W / 2 - 0.3) p.push([W / 4 - 0.12, 0.14, sl / 7 - 0.14, (i * 3 + k) % 4 ? 0xd88a58 : 0xb86a3a, dx, y, z, 0, -a]); }
      p.push([W + 0.3, 0.28, 0.35, 0x6a3a20, 0, H + 0.08, L / 2 - 0.18]);
      for (const x of [-1, 1]) p.push([0.35, H * 0.6, 0.35, 0x6a3a20, x * (W / 2 + 0.1), H * 0.3, L / 2 - 0.2]);
    } else if (est === 'troncos') { // troncos atravesados con cortes claros en los extremos
      const n = 9, cyl = new THREE.CylinderGeometry(0.32, 0.32, W + 0.4, 8), ring = new THREE.CylinderGeometry(0.26, 0.26, 0.05, 8);
      for (let i = 0; i < n; i++) { const [z, y] = enRampa((i + 0.5) / n, 0.2); p.push({ g: cyl, c: i % 2 ? 0x6a4a2a : 0x7a5632, p: [0, y, z], r: [0, 0, Math.PI / 2] });
        for (const x of [-1, 1]) p.push({ g: ring, c: 0xd8b080, p: [x * (W / 2 + 0.21), y, z], r: [0, 0, Math.PI / 2] }); }
      if (decor === 'pantano') p.push([W, 0.08, 1.2, 0x3a6a30, 0, 0.04, -L / 2 + 0.6]); // musgo al pie
    } else if (est === 'nieve') { // nieve con franja de hielo, montículos y estacas rojas de señal
      const [z, y] = enRampa(0.5, 0.03); p.push([W * 0.5, 0.06, sl, 0xb8e4ff, 0, y, z, 0, -a]);
      for (const x of [-1, 1]) { p.push([0.9, 0.5, 1.4, 0xf8fbff, x * (W / 2 + 0.2), 0.25, -L / 2 + 1, 0.4]); p.push([0.14, H + 1.1, 0.14, 0xd02a2a, x * (W / 2 + 0.15), (H + 1.1) / 2, L / 2 - 0.1]); }
    } else { // cajas: escalones de cajas de madera con flejes y un tablón inclinado encima (Nueva York)
      const filas = 4;
      for (let f = 0; f < filas; f++) { const hz = (f + 1) / filas * H, z0 = -L / 2 + L * f / filas, d = L * (filas - f) / filas;
        for (let k = 0; k < 3; k++) { const x = (k - 1) * (W / 3), c = (f + k) % 2 ? 0xa8783a : 0x8a5a2a;
          p.push([W / 3 - 0.06, H / filas - 0.04, Math.min(d, L / filas) - 0.06, c, x, hz - H / filas / 2, z0 + L / filas / 2]);
          if (f < filas - 1) p.push([W / 3 - 0.06, H / filas - 0.04, d - L / filas - 0.06, mezcla(c, 0x000000, 0.12), x, hz - H / filas / 2, z0 + L / filas + (d - L / filas) / 2]);
          p.push([W / 3 + 0.0, 0.06, 0.08, 0x3a3a3a, x, hz - H / filas / 2, z0 + 0.02]); } }
      for (const x of [-1, 1]) { const [z, y] = enRampa(0.5, 0.08); p.push([W / 2 - 0.2, 0.12, sl + 0.2, 0xc8a060, x * W / 4, y, z, 0, -a]); }
    }
    return hornear(p);
  });
}

// ---- O18: arco de salida / meta y puerta de sprint --------------------------------------------
// Variante por etapa: material de los postes, color de las banderas y remates (nieve, ladrillo…).
const ESTILO = {
  playa: { poste: 0x8a6238, banda: 0x3a3a40, base: 0xd8c8a0, bandera: [0x2b7bd4, 0xf2d43a] },
  desierto: { poste: 0xc8683a, banda: 0x6a3a20, base: 0xa8442a, bandera: [0xe0a040, 0xc0182a] },
  montana: { poste: 0x6a4a2a, banda: 0x3a3a40, base: 0x8a8f98, bandera: [0x2e7d4f, 0xf2d43a] },
  llanura: { poste: 0xa03a2a, banda: 0xf0f0f0, base: 0x7a5a3a, bandera: [0xf2d43a, 0x2b7bd4] },
  pantano: { poste: 0x5a4a30, banda: 0x2f5a30, base: 0x4a3a2a, bandera: [0x3aa0a0, 0xf0e8d0] },
  invierno: { poste: 0x5a3a20, banda: 0x3a3a40, base: 0x9aa8b8, bandera: [0x2b7bd4, 0xf0f0f0], nieve: true },
  ciudad: { poste: 0x3a3a44, banda: 0xd4af37, base: 0x9a4a32, bandera: [0xc0182a, 0x1e3a8a] },
};
const mezcla = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const MAT_VC = new THREE.MeshLambertMaterial({ vertexColors: true });
const ROPA_PUB = [0xc0182a, 0x2b7bd4, 0xf2d43a, 0x2e7d4f, 0xd86aa8, 0xf08a20, 0x6a2a8a, 0xf0f0f0, 0x5a3418];
const PIEL = [0xf3c9a0, 0xe8b98c, 0x9a5a34, 0xf5d6b8, 0xc08a60];
// Público de bloques en dos filas a lo largo de Z (junto a la pista); `s` = lado (la 2.ª fila, más alta, se aleja).
function publico(p, n, x0, z0, rnd, s) {
  for (let i = 0; i < n; i++) {
    const fila = i % 2, z = z0 + (Math.floor(i / 2) - (n / 2 - 1) / 2) * 0.9 + fila * 0.45, x = x0 + s * fila * 1.0, y = fila * 0.5;
    const ropa = ROPA_PUB[Math.floor(rnd() * ROPA_PUB.length)], piel = PIEL[Math.floor(rnd() * PIEL.length)], brazo = rnd() < 0.4;
    p.push([0.5, 0.8, 0.3, mezcla(ropa, 0x000000, 0.5), x, y + 0.4, z], [0.6, 0.7, 0.35, ropa, x, y + 1.15, z], [0.45, 0.45, 0.42, piel, x, y + 1.75, z]);
    if (rnd() < 0.6) p.push([0.62, 0.08, 0.6, rnd() < 0.5 ? 0x5a3418 : 0x1a1a1a, x, y + 2.0, z], [0.38, 0.22, 0.38, rnd() < 0.5 ? 0x5a3418 : 0x1a1a1a, x, y + 2.13, z]);
    if (brazo) p.push([0.18, 0.6, 0.18, ropa, x + 0.38, y + 1.8, z, 0, 0, 0.3]);
  }
  p.push([1.2, 0.5, n * 0.45 + 1, 0x7a5a3a, x0 + s, 0.25, z0]); // grada
}
// Pancarta (plano con textura de canvas; en Node, caja lisa).
function pancarta(g, texto, ancho, alto, fondo, y, z = 0.32) {
  const usaTex = typeof document !== 'undefined';
  const HT = 128, W = Math.min(4096, Math.max(512, Math.round(HT * ancho / alto / 64) * 64)), n = Math.max(1, Math.round(W / HT / 9)); // textura con el aspecto de la pancarta; texto repetido si es muy ancha
  const dibuja = (c, w, h) => { const q = new THREE.Color(fondo), f = '#' + q.getHexString(), os = '#' + q.clone().multiplyScalar(0.55).getHexString(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, f); g.addColorStop(1, os); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffc93c'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); c.fillStyle = '#fff6e2'; c.fillRect(0, 15, w, 3); c.fillRect(0, h - 18, w, 3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 72px Rye,Georgia,serif'; const est = (x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); };
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; c.fillStyle = '#1d1526'; c.fillText(texto, x, h / 2 + 7, w / n * 0.8); c.fillStyle = '#fff6e2'; c.fillText(texto, x, h / 2 + 2, w / n * 0.8); c.fillStyle = '#ffc93c'; if (n > 1) est((i + 1) * w / n, h / 2, 26); } };
  const mapa = usaTex ? tex('pancarta' + texto + fondo + W, W, HT, dibuja) : null; if (mapa) { mapa.magFilter = THREE.LinearFilter; mapa.minFilter = THREE.LinearMipmapLinearFilter; mapa.anisotropy = 8; if (!mapa.userData.letra) { mapa.userData.letra = true; document.fonts?.load?.('72px Rye').then(() => { const cv = mapa.image, c = cv.getContext('2d'); dibuja(c, cv.width, cv.height); mapa.needsUpdate = true; }).catch(() => {}); } }
  const mat = usaTex ? new THREE.MeshLambertMaterial({ map: mapa, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.35 }) : new THREE.MeshBasicMaterial({ color: fondo });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat); m.position.set(0, y, z * s); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
}
// Arco de salida (o de meta con `meta`): dos torres de madera/hierro sobre zócalo, travesaño con pancarta, banderas y
// público a los lados. `ancho` = ancho de la pista. Devuelve un Group (2 mallas horneadas + 2 planos de pancarta).
// QA-146: la línea de salida a cuadros se hornea aparte para poder dejarla en la parrilla aunque el arco se adelante
export function lineaSalida(ancho) { return new THREE.Mesh(hornear([...Array(Math.ceil(ancho / 1.2))].map((_, i) => [1.2, 0.04, 0.6, i % 2 ? 0xf0f0f0 : 0x1a1a1a, -ancho / 2 + 0.6 + i * 1.2, 0.08, 0])), MAT_VC); }
export function arcoSalida(stage, ancho, { meta = false, linea = true, gente = true } = {}) {
  const E = ESTILO[stage.decor] || ESTILO.llanura, hw = ancho / 2 + 3.5, H = 8, p = [];
  let seed = 11 + (stage.id || 0) + (meta ? 50 : 0); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const s of [-1, 1]) {
    const x = s * hw;
    p.push([2.0, 1.2, 2.0, E.base, x, 0.6, 0], [1.2, H, 1.2, E.poste, x, H / 2 + 1, 0]);
    for (const y of [2.4, 5, 7.6]) p.push([1.32, 0.3, 1.32, E.banda, x, y, 0]);
    p.push([1.6, 0.5, 1.6, E.banda, x, H + 1.2, 0], [0.16, 3.2, 0.16, 0x3a3a40, x, H + 3, 0]); // remate y mástil
    p.push([1.6, 1.0, 0.08, E.bandera[0], x + s * 0.88, H + 4.0, 0], [0.8, 1.0, 0.09, E.bandera[1], x + s * 0.48, H + 4.0, 0]);
    p.push([0.3, 2.2, 0.3, E.banda, x - s * 0.9, H - 0.4, 0, 0, 0, s * 0.8]); // tornapuntas
    if (E.nieve) p.push([1.7, 0.25, 1.7, 0xf2f6fa, x, H + 1.55, 0], [2.1, 0.2, 2.1, 0xf2f6fa, x, 1.3, 0]);
  }
  p.push([hw * 2 + 1.6, 0.5, 0.9, E.poste, 0, H + 0.2, 0], [hw * 2 + 1.6, 0.3, 1.0, E.banda, 0, H - 0.2, 0], [hw * 2 - 1, 0.25, 0.25, E.banda, 0, H - 2.4, 0]);
  if (E.nieve) p.push([hw * 2 + 1.4, 0.2, 0.9, 0xf2f6fa, 0, H + 0.55, 0]);
  // banderines triangulares colgando bajo la pancarta
  for (let i = 0; i < Math.floor(hw * 2 / 1.1); i++) p.push({ g: new THREE.ConeGeometry(0.3, 0.6, 3), c: i % 2 ? E.bandera[0] : E.bandera[1], p: [-hw + 0.8 + i * 1.1, H - 2.85, 0], r: [Math.PI, 0, 0] });
  if (!meta && linea) p.push(...[...Array(Math.ceil(ancho / 1.2))].map((_, i) => [1.2, 0.04, 0.6, i % 2 ? 0xf0f0f0 : 0x1a1a1a, -ancho / 2 + 0.6 + i * 1.2, 0.08, 0])); // línea de salida
  const g = new THREE.Group(), arco = new THREE.Mesh(hornear(p), MAT_VC); arco.castShadow = true; g.add(arco);
  if (gente) { const pub = []; for (const s of [-1, 1]) publico(pub, 16, s * (hw + 4), -7, rnd, s); g.add(new THREE.Mesh(hornear(pub), MAT_VC)); } // sin camino, el público va en las tribunas (render/gradas.js)
  pancarta(g, meta ? '¡META!' : 'STEEL BALL RUN', hw * 2 - 1, 1.9, meta ? 0xc0182a : 0x1e3a8a, H - 1.25, 0.46);
  g.userData.solidos = [[-hw, 0, 1], [hw, 0, 1]]; return g;
}
// M1e2: meta de lado a lado del embudo (mapa abierto). Dos torres de ~26 u en los bordes (con la base metida en las paredes),
// travesaño con franja a cuadros, pancarta «¡META!» grande y franja a cuadros en el suelo de borde a borde. Todo horneado.
export function arcoMetaGigante(stage, ancho) {
  const E = ESTILO[stage.decor] || ESTILO.llanura, hw = ancho / 2 + 3, H = 24, p = [], C = 2.4;
  for (const s of [-1, 1]) {
    const x = s * hw;
    p.push([6, 3, 6, E.base, x, 1.5, 0], [3.4, H, 3.4, E.poste, x, H / 2 + 3, 0]);
    for (let y = 6; y < H; y += 5) p.push([3.7, 0.6, 3.7, E.banda, x, y, 0]);
    p.push([4.4, 1.2, 4.4, E.banda, x, H + 3.4, 0], [0.4, 10, 0.4, 0x3a3a40, x, H + 9, 0]);
    p.push([5, 3, 0.12, E.bandera[0], x + s * 2.7, H + 12, 0], [2.4, 3, 0.14, E.bandera[1], x + s * 1.4, H + 12, 0]);
    if (E.nieve) p.push([4.6, 0.4, 4.6, 0xf2f6fa, x, H + 4.2, 0]);
  }
  const L = hw * 2; // travesaño: viga y dos filas de cuadros por cada cara
  p.push([L + 3.4, 1.2, 2.4, E.poste, 0, H + 2.2, 0], [L, 0.5, 2.6, E.banda, 0, H - 4.4, 0]);
  const n = Math.round(L / C);
  for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) p.push([L / n, 1.6, 2.5, (i + f) % 2 ? 0xf4f4f4 : 0x141414, -L / 2 + (i + 0.5) * L / n, H + 0.8 - f * 1.6, 0]);
  for (let i = 0; i < Math.floor(L / 3); i++) p.push({ g: new THREE.ConeGeometry(0.8, 1.6, 3), c: i % 2 ? E.bandera[0] : E.bandera[1], p: [-L / 2 + 1.5 + i * 3, H - 5.5, 0], r: [Math.PI, 0, 0] });
  // franja a cuadros en el suelo, de borde a borde (2 filas)
  const m = Math.round(ancho / 1.5);
  for (let i = 0; i < m; i++) for (let f = 0; f < 2; f++) p.push([ancho / m, 0.06, 1.5, (i + f) % 2 ? 0xf4f4f4 : 0x141414, -ancho / 2 + (i + 0.5) * ancho / m, 0.1, (f - 0.5) * 1.5]);
  const g = new THREE.Group(), arco = new THREE.Mesh(hornear(p), MAT_VC); arco.castShadow = true; g.add(arco);
  pancarta(g, '¡META!', Math.min(40, L * 0.55), 4.2, 0xc0182a, H - 2.6, 1.35);
  g.userData.solidos = [[-hw, 0, 3.2], [hw, 0, 3.2]]; return g;
}
// Puerta de sprint: más pequeña, postes de rayas amarillas y rojas, pancarta «SPRINT» y banderas a cuadros.
export function puertaSprint(ancho) {
  const hw = ancho / 2 + 1, H = 6, p = [];
  for (const s of [-1, 1]) {
    const x = s * hw; p.push([1.2, 0.5, 1.2, 0x5a5a60, x, 0.25, 0]);
    for (let i = 0; i < 6; i++) p.push([0.7, 1.0, 0.7, i % 2 ? 0xe02030 : 0xffd800, x, 1 + i, 0]);
    p.push([0.14, 2, 0.14, 0x3a3a40, x, H + 1.5, 0]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.push([0.3, 0.3, 0.06, (i + j) % 2 ? 0x111111 : 0xffffff, x + s * (0.22 + i * 0.3), H + 2.2 - j * 0.3, 0]);
  }
  p.push([hw * 2 + 0.8, 0.4, 0.6, 0xffd800, 0, H + 0.2, 0], [hw * 2 + 0.8, 0.2, 0.62, 0xe02030, 0, H - 0.1, 0]);
  const g = new THREE.Group(), m = new THREE.Mesh(hornear(p), MAT_VC); m.castShadow = true; g.add(m);
  m.userData.solidos = [[-hw, 0, 0.6], [hw, 0, 0.6]]; pancarta(g, 'SPRINT', Math.min(10, hw * 2 - 2), 1.3, 0xe02030, H - 1.0, 0.36);
  return g;
}

// ---- O21: suelo y camino con textura pixelada sutil por etapa ------------------------------------
// Canvas 32x32 (suelo, 1 px ≈ 0,25 u) o 16x32 (camino) con variaciones del color base de la etapa; NearestFilter de cerca,
// mipmaps de lejos (sin parpadeo). Sin DOM (tests) devuelve el material liso de siempre.
const hexCss = c => '#' + new THREE.Color(c).getHexString();
function ruido(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// Suelo: 192 px = 24 u (8 px/u). Manchas suaves de tono y detalles pequeños del bioma, dibujados dando la vuelta por los bordes (sin costuras).
function dibujaSuelo(decor, base) {
  return (g, w, h) => {
    const r = ruido(97 + decor.length * 31), tono = t => hexCss(mezcla(base, t > 0 ? 0xffffff : 0x000000, Math.abs(t))), rgba = (c, a) => { const q = new THREE.Color(c).convertLinearToSRGB(); return `rgba(${Math.round(q.r * 255)},${Math.round(q.g * 255)},${Math.round(q.b * 255)},${a})`; };
    g.fillStyle = hexCss(base); g.fillRect(0, 0, w, h);
    const vueltas = (x, y, m, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx > -m && x + dx < w + m && y + dy > -m && y + dy < h + m) f(x + dx, y + dy); };
    const mancha = (x, y, rad, c, a) => vueltas(x, y, rad, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, rad); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(X - rad, Y - rad, rad * 2, rad * 2); });
    const osc = mezcla(base, 0x000000, 0.35), cla = mezcla(base, 0xffffff, 0.45);
    if (decor !== 'ciudad') for (let i = 0; i < 34; i++) mancha(r() * w, r() * h, 14 + r() * 34, i % 2 ? osc : cla, decor === 'invierno' ? 0.07 : 0.13);
    if (decor === 'playa' || decor === 'desierto') { // rizos de arena
      g.lineWidth = 2; for (let y = 6; y < h; y += 16) { g.strokeStyle = rgba(osc, 0.13); g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x / w * Math.PI * 4 + y) * 4); g.stroke(); g.strokeStyle = rgba(cla, 0.16); g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + 2.5 + Math.sin(x / w * Math.PI * 4 + y) * 4); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = tono(i % 2 ? -0.2 : 0.2); g.fillRect(r() * w, r() * h, 2, 2); }
    } else if (decor === 'invierno') { for (let i = 0; i < 22; i++) mancha(r() * w, r() * h, 8 + r() * 16, 0x9ab8dc, 0.16); for (let i = 0; i < 40; i++) { g.fillStyle = '#fff'; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
    } else if (decor === 'ciudad') { // losas de 2 u a tresbolillo, con junta
      for (let y = 0; y < h; y += 16) for (let x = -16; x < w; x += 24) { const X = x + (y / 16 % 2 ? 12 : 0); g.fillStyle = tono((r() - 0.5) * 0.13); g.fillRect(X + 1, y + 1, 22, 14); if (X + 24 > w) { g.fillRect(X + 1 - w, y + 1, 22, 14); } }
      g.fillStyle = rgba(0x000000, 0.14); for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 1.5);
    } else { // hierba: briznas cortas en grupos y alguna calva suave
      for (let i = 0; i < 6; i++) mancha(r() * w, r() * h, 10 + r() * 16, decor === 'pantano' ? 0x4a3a22 : 0xc0a860, 0.2);
      for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h, l = 2 + r() * 4; g.strokeStyle = rgba(i % 3 ? cla : osc, 0.22); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - l); g.stroke(); }
    }
  };
}
function texRepetida(clave, w, h, f, rx, ry) {
  const t = tex(clave, w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const suave = t => { t.magFilter = THREE.LinearFilter; t.anisotropy = 8; return t; };
export function materialSuelo(stage, tam = 3000) {
  if (typeof document === 'undefined') return new THREE.MeshLambertMaterial({ color: stage.suelo });
  return new THREE.MeshLambertMaterial({ map: suave(texRepetida('suelo' + stage.id, 192, 192, dibujaSuelo(stage.decor, stage.suelo), tam / 24, tam / 24)) });
}
// Camino: rodadas más oscuras a 1/4 y 3/4 del ancho, guijarros y bordes algo más claros. UV: u = 0..1 a lo ancho, v = metros/8.
export function materialCamino(stage) {
  if (typeof document === 'undefined') return new THREE.MeshLambertMaterial({ color: stage.pista, side: THREE.DoubleSide });
  const base = stage.pista, ciudad = stage.decor === 'ciudad';
  const t = texRepetida('camino' + stage.id, 16, 32, (g, w, h) => {
    const r = ruido(31 + stage.id), tono = k => hexCss(mezcla(base, k > 0 ? 0xffffff : 0x000000, Math.abs(k)));
    g.fillStyle = hexCss(base); g.fillRect(0, 0, w, h);
    if (ciudad) { // O24: adoquín oscuro entre bordillos claros de piedra y cuneta, para que la calzada se lea contra la acera
      for (let y = 0; y < h; y += 3) for (let x = 2; x < w - 2; x += 4) { g.fillStyle = tono((r() - 0.5) * 0.22); g.fillRect(x + ((y / 3) % 2 ? 2 : 0), y, Math.min(3, w - 2 - x - ((y / 3) % 2 ? 2 : 0)), 2); }
      for (const x of [0, w - 1]) for (let y = 0; y < h; y++) { g.fillStyle = y % 8 === 7 ? '#8a847a' : '#cfc8ba'; g.fillRect(x, y, 1, 1); }
      g.fillStyle = tono(-0.35); g.fillRect(1, 0, 1, h); g.fillRect(w - 2, 0, 1, h); return; }
    for (let i = 0; i < w * h * 0.2; i++) { g.fillStyle = tono((r() - 0.5) * 0.12); g.fillRect(Math.floor(r() * w), Math.floor(r() * h), 1, 1); }
    for (const x of [3, 4, 11, 12]) for (let y = 0; y < h; y++) if (r() < 0.8) { g.fillStyle = tono(-0.1 - r() * 0.05); g.fillRect(x, y, 1, 1); }
    for (const x of [0, 15]) for (let y = 0; y < h; y++) if (r() < 0.6) { g.fillStyle = tono(0.1); g.fillRect(x, y, 1, 1); }
    for (let i = 0; i < 6; i++) { g.fillStyle = tono(-0.28); g.fillRect(1 + Math.floor(r() * (w - 2)), Math.floor(r() * h), 1, 1); }
  }, 1, 1);
  return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide });
}
