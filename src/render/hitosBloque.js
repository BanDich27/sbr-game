// MC8: hitos de orientación de bloques (render de race/hitos.js): faro, torre de vigía, molino, torre de agua, aguja de roca,
// bomba de viento, pino y árbol gigantes, campanario y gasómetro. 25-40 u de alto (visibles a 300 u). Todos los de la etapa en 1 malla.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hornear } from './escenarioBloque.js';
import { hitos } from '../race/hitos.js';

const cil = (rt, rb, h, n = 10) => new THREE.CylinderGeometry(rt, rb, h, n);
const C = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => ({ g, c, p: [x, y, z], r: [rx, ry, rz] });
const patas = (alto, sep, grueso, c) => { const p = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push([grueso, alto, grueso, c, sx * sep, alto / 2, sz * sep]); return p; };
const riostras = (alto, sep, c, n = 3) => { const p = []; for (let i = 0; i < n; i++) { const y = alto * (i + 0.5) / n; for (const s of [-1, 1]) { p.push([sep * 2.6, 0.3, 0.3, c, 0, y, s * sep, 0, 0, s * 0.7]); p.push([0.3, 0.3, sep * 2.6, c, s * sep, y, 0, 0, s * 0.7]); } } return p; };
const TIPOS = {
  faro: () => { const p = [], B = 0xf4f2ec, R = 0xc0392b; // torre troncocónica blanca con franjas rojas, galería y linterna
    for (let i = 0; i < 6; i++) { const r0 = 4 - i * 0.35, r1 = 4 - (i + 1) * 0.35; p.push(C(cil(r1, r0, 4.4, 12), i % 2 ? R : B, 0, i * 4.4 + 2.2, 0)); }
    p.push(C(cil(3.4, 3.4, 0.5, 12), 0x2a2a2a, 0, 26.6, 0), C(cil(1.6, 1.6, 2.6, 8), 0xffe08a, 0, 28.2, 0), C(new THREE.ConeGeometry(2.2, 2.4, 8), R, 0, 30.7, 0), C(cil(4.6, 5, 1.2, 12), 0x8a8a8a, 0, 0.6, 0));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.push([0.15, 1.1, 0.15, 0x2a2a2a, Math.sin(a) * 3.2, 27.3, Math.cos(a) * 3.2]); }
    p.push([2.2, 3, 0.4, 0x3a5a7a, 0, 1.5, 4]); return p; },
  torreVigia: () => { const M = 0x7a5530, T = 0x5a3a20; // torre de madera con riostras, caseta y tejado
    return [...patas(20, 2.6, 0.7, M), ...riostras(20, 2.6, T, 4), [7, 0.5, 7, T, 0, 20.2, 0], [6, 3, 6, M, 0, 22, 0], [4, 1.2, 0.3, 0x2a2a2a, 0, 22.6, 3.05], [4, 1.2, 0.3, 0x2a2a2a, 0, 22.6, -3.05],
      C(new THREE.ConeGeometry(5.4, 4, 4), 0x8a3a2a, 0, 25.5, 0, 0, Math.PI / 4), [0.2, 4, 0.2, 0x2a2a2a, 0, 29, 0], [2, 1.2, 0.1, 0xb8322a, 1, 30.3, 0]]; },
  molino: () => { const p = [C(cil(2.6, 4.4, 18, 8), 0xe8dcc0, 0, 9, 0), C(new THREE.ConeGeometry(3.4, 4, 8), 0x5a3a2a, 0, 20, 0), [1.2, 1.2, 1.6, 0x3a2a1a, 0, 18.5, 3.2], [1.4, 2.4, 0.3, 0x5a3220, 0, 1.2, 4.1]]; // molino de aspas grande
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; p.push([1.6, 11, 0.3, 0xd8d0c0, Math.sin(a) * 5.6, 18.5 + Math.cos(a) * 5.6, 4, 0, 0, -a], [0.3, 11, 0.4, 0x5a3a20, Math.sin(a) * 5.6, 18.5 + Math.cos(a) * 5.6, 4.1, 0, 0, -a]); }
    return p; },
  torreAgua: () => { const M = 0x6a4a2a; return [...patas(16, 3, 0.8, M), ...riostras(16, 3, 0x4a3420, 3), C(cil(4.4, 4.4, 7, 14), 0x8a5a3a, 0, 19.6, 0), ...[17, 20, 22.6].map(y => C(cil(4.5, 4.5, 0.3, 14), 0x3a3a3a, 0, y, 0)),
    C(new THREE.ConeGeometry(4.8, 3, 14), 0x4a4a52, 0, 24.6, 0), [0.6, 9, 0.6, 0x3a3a3a, 3.4, 8, 3.4]]; },
  aguja: () => { const E = [0xb4623a, 0xc98a5a, 0x9a4f2c, 0xd09a6a], p = []; let y = 0, w = 9; // aguja de arenisca con estratos y roca en equilibrio
    for (let i = 0; i < 7; i++) { const h = 3.6 + (i % 2) * 0.8; p.push([w, h, w * 0.9, E[i % 4], (i % 3 - 1) * 0.3, y + h / 2, 0, i * 0.2]); y += h; w *= 0.84; }
    p.push([4.6, 3, 4.2, 0x8a4022, 0.4, y + 1.4, 0, 0.5]); return p; },
  bombaViento: () => { const A = 0x8a9098, p = [...patas(18, 1.8, 0.35, A), ...riostras(18, 1.8, A, 5).map(q => (q[3] = 0x7a8088, q))]; // bomba de viento de acero con rotor y veleta + abrevadero
    for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; p.push([0.9, 3.6, 0.1, 0xd8dce0, Math.sin(a) * 2.6, 19.5 + Math.cos(a) * 2.6, 1.2, 0, 0, -a]); }
    p.push(C(cil(0.6, 0.6, 1.4, 8), 0x3a3a3a, 0, 19.5, 0.6, Math.PI / 2), [0.3, 0.3, 6, A, 0, 19.5, -2.6], [0.1, 2.4, 3, 0xc0392b, 0, 19.5, -5.4], C(cil(3.6, 3.6, 1.4, 14), 0x6a6a70, 5, 0.7, 2), C(cil(3.3, 3.3, 0.2, 14), 0x4a8ab0, 5, 1.35, 2));
    return p; },
  pinoGigante: nieve => { const p = [C(cil(1.2, 1.8, 12, 8), 0x5a3a20, 0, 6, 0)]; // pino gigante (copas apiladas; nieve en invierno)
    for (let i = 0; i < 5; i++) { const r = 8 - i * 1.4, y = 8 + i * 5.4; p.push(C(new THREE.ConeGeometry(r, 7.5, 7), i % 2 ? 0x1f5a32 : 0x2a6a3a, 0, y + 3.75, 0, 0, i * 0.4)); if (nieve) p.push(C(new THREE.ConeGeometry(r * 0.55, 3, 7), 0xf4f8ff, 0, y + 6.1, 0, 0, i * 0.4)); }
    return p; },
  arbolGigante: (n, decor) => { const pant = decor === 'pantano', p = [C(cil(1.8, 3, 16, 8), 0x5a4028, 0, 8, 0)]; // roble gigante (ciprés con musgo en el pantano)
    for (const [x, z, a] of [[3, 0, -0.6], [-3, 1, 0.6], [0, -3, 0.5]]) p.push([1.2, 8, 1.2, 0x5a4028, x, 15, z, 0, a > 0 && z ? a : 0, z ? 0 : a]);
    for (const [x, y, z, r] of [[0, 22, 0, 9], [5, 19, 2, 6], [-5, 19.5, -1, 6.5], [1, 19, -5, 6], [-2, 25, 3, 5.5]]) p.push(C(new THREE.IcosahedronGeometry(r, 0), pant ? 0x3f5a2a : 0x3f7a30, x, y, z, r, r, 0));
    if (pant) for (let i = 0; i < 10; i++) { const a = i * 0.63; p.push([0.4, 4 + (i % 3), 0.4, 0x9aa088, Math.sin(a) * 7, 14 + (i % 3), Math.cos(a) * 7]); } // musgo colgante
    return p; },
  campanario: (n) => { const B = 0xf0ece0, T = 0x8a3a2a; // capilla con campanario y cruz
    const p = [[8, 7, 12, B, 0, 3.5, -4], ...[-1, 1].map(s => [5, 0.3, 13, T, s * 2.3, 8.6, -4, 0, 0, s * 0.62]), [4.4, 20, 4.4, B, 0, 10, 4], [3.6, 2.6, 4.6, 0x2a2a2a, 0, 17.4, 4], [4.6, 2.6, 3.6, 0x2a2a2a, 0, 17.4, 4],
      C(cil(0.9, 1.3, 1.6, 8), 0xc8a040, 0, 17.2, 4), C(new THREE.ConeGeometry(3.4, 9, 4), T, 0, 24.5, 4, 0, Math.PI / 4), [0.3, 3, 0.3, 0x2a2a2a, 0, 30.4, 4], [1.6, 0.3, 0.3, 0x2a2a2a, 0, 30.9, 4], [2, 3.4, 0.3, 0x5a3220, 0, 1.7, 6.3]];
    if (n) p.push([8.6, 0.4, 12.6, 0xf4f8ff, 0, 9.4, -4]); return p; },
  gasometro: () => { const p = [C(cil(9, 9, 16, 18), 0x6a6a74, 0, 8, 0), C(cil(9.2, 9.2, 0.5, 18), 0x4a4a52, 0, 16, 0), C(cil(4, 9, 2, 18), 0x7a7a84, 0, 17, 0)]; // gasómetro con armazón de columnas y anillos
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; p.push([0.8, 24, 0.8, 0x8a3a2a, Math.sin(a) * 10, 12, Math.cos(a) * 10]); }
    for (const y of [8, 16, 23.6]) p.push(C(new THREE.TorusGeometry(10, 0.35, 4, 20), 0x8a3a2a, 0, y, 0, Math.PI / 2));
    return p; },
};
export function buildHitos(stage, track, alt = () => 0) {
  track.hitos ||= hitos(stage, track); if (!track.hitos.length) return null;
  const gs = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), s1 = new THREE.Vector3(1.35, 1.35, 1.35), nieve = stage.decor === 'invierno';
  for (const h of track.hitos) {
    const g = hornear((TIPOS[h.tipo] || TIPOS.torreAgua)(nieve, stage.decor));
    let y = alt(h.x, h.z); for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) y = Math.min(y, alt(h.x + dx, h.z + dz));
    g.applyMatrix4(m.compose(pv.set(h.x, y - 0.3, h.z), q.setFromAxisAngle(Y, Math.PI), s1)); gs.push(g); // de frente hacia la salida
  }
  const mesh = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshLambertMaterial({ vertexColors: true })); gs.forEach(g => g.dispose()); mesh.name = 'hitos'; return mesh;
}
