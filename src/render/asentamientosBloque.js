// MC5o: asentamientos de bloques (render de MC5). Cada tipo de pieza se hornea una vez en su marco local (suelo y = 0, fachada a +Z)
// y todas las piezas de la etapa se funden en 1 sola malla (+1 draw call). La fachada mira al hueco de la banda (la pista).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hornear } from './escenarioBloque.js';
import { asentamientos } from '../race/asentamientos.js';
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const cil = (rt, rb, h, n = 10) => new THREE.CylinderGeometry(rt, rb, h, n);
const PI2 = Math.PI / 2;
// Tejado a dos aguas con la cumbrera a lo largo de X: w ancho, d fondo, y altura del alero, k pendiente (rad).
const tejado = (w, d, y, k, c) => { const l = d / 2 / Math.cos(k) + 0.5; return [-1, 1].map(s => [w + 0.6, 0.3, l, c, 0, y + Math.tan(k) * d / 4, s * d / 4, 0, s * k]); };
// Hastial (triángulo de bloques) en x = ±w/2 para cerrar el tejado.
const hastial = (w, d, y, k, c) => { const p = [], hm = Math.tan(k) * d / 2; for (let i = 0; i < 4; i++) { const f = 1 - (i + 0.75) / 4; for (const x of [-w / 2, w / 2]) p.push([0.3, hm / 4, d * f, c, x * 0.97, y + hm * (i + 0.5) / 4, 0]); } return p; };
const ventanas = (xs, y, z, c = 0x2c3e50, m = 0xf0ece0) => xs.flatMap(x => [[1.3, 1.3, 0.2, m, x, y, z], [1.0, 1.0, 0.25, c, x, y, z]]);

// Cada constructor devuelve piezas de hornear() en marco local; v = variante (0 la principal, 1 la secundaria).
const TIPOS = {
  casa: v => { const W = v ? 0xb84a3a : 0xe8dcc0, w = 8, d = 6.4, H = 3.6; // casa de afueras (tablas claras o ladrillo)
    return [[w, 1, d, 0x6a6a6a, 0, -0.3, 0], [w, H, d, W, 0, H / 2 + 0.2, 0], ...tejado(w, d, H + 0.2, 0.6, 0x3e4450),
      [w, 0.2, 0.3, 0xf0ece0, 0, H + 0.1, d / 2 + 0.1], [1.4, 2.3, 0.25, 0x5a3220, 0, 1.35, d / 2], ...ventanas([-2.6, 2.6], 2.2, d / 2),
      [w, 0.25, 2, 0x8a6a48, 0, 0.35, d / 2 + 1], ...[-3.6, 3.6].map(x => [0.25, 2.8, 0.25, 0xf0ece0, x, 1.6, d / 2 + 1.8]), [w + 0.4, 0.2, 2.2, 0x3e4450, 0, 3.05, d / 2 + 1],
      [0.9, 2.6, 0.9, 0x8a3a2a, 2.6, H + 2, -1]]; },
  granero: v => { if (v) return TIPOS.casa(0).map(p => (p[3] === 0x3e4450 ? [...p.slice(0, 3), 0xa8322a, ...p.slice(4)] : p)); // casa de la granja (techo rojo)
    const w = 8.6, d = 7.6, H = 3.8, R = 0xa8322a, B = 0xf0ece0; // granero rojo con techo a dos aguas y puerta blanca en X
    return [[w, H, d, R, 0, H / 2, 0], ...tejado(w, d, H, 0.75, 0x4a3e38), ...hastial(w, d, H, 0.75, R).map(p => (p[3] = R, p)),
      [3.6, 3.2, 0.3, R, 0, 1.6, d / 2 + 0.1], ...[-1.8, 1.8].map(x => [0.3, 3.4, 0.4, B, x, 1.7, d / 2 + 0.15]), [3.9, 0.3, 0.4, B, 0, 3.3, d / 2 + 0.15],
      [4.4, 0.3, 0.35, B, 0, 1.6, d / 2 + 0.2, 0, 0, 0.72], [4.4, 0.3, 0.35, B, 0, 1.6, d / 2 + 0.2, 0, 0, -0.72],
      [1.2, 1.2, 0.3, B, 0, 5.4, d / 2 + 0.05], [0.8, 0.8, 0.35, 0x3a2a20, 0, 5.4, d / 2 + 0.1], ...[-1, 1].map(s => [0.3, H, 0.3, B, s * w / 2, H / 2, d / 2])]; },
  cabana: (v, nieve) => { const w = 7.4 - v, d = 6, H = 3, L = 0x7a5030, O = 0x5a3820; // cabaña de troncos (con nieve en invierno)
    const p = [[w, 0.8, d, 0x7d7d7d, 0, -0.1, 0], [w, H, d, L, 0, H / 2 + 0.3, 0], ...tejado(w, d, H + 0.3, 0.75, 0x4a3a2a), ...hastial(w, d, H + 0.3, 0.75, L),
      [1.2, 2.1, 0.25, 0x3a2414, 0, 1.4, d / 2], ...ventanas([-2.2], 1.9, d / 2, 0xffd27a, 0x3a2414), [1.1, 3.6, 1.1, 0x8a8a8a, -w / 2 + 0.3, H + 1.3, -1.2],
      [0.8, 0.8, 1.6, 0x6a4a2a, 2.6, 0.6, d / 2 + 1.1], [0.8, 0.6, 1.6, 0x6a4a2a, 2.6, 1.3, d / 2 + 1.1]];
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.push([w + 0.6, 0.28, 0.28, O, 0, 0.7 + i * 0.75, s * (d / 2 + 0.05)]);
    if (nieve) p.push(...tejado(w, d, H + 0.6, 0.75, 0xf4f8ff).map(q => (q[1] = 0.2, q[2] -= 0.4, q)));
    return p; },
  rancho: v => { const w = 8.4 - v * 1.2, d = 6.4, H = 3.2, A = 0xd6a070; // adobe de techo plano con vigas y porche (ramada)
    const p = [[w, H, d, A, 0, H / 2, 0], [w + 0.3, 0.5, d + 0.3, 0xc28a58, 0, H + 0.2, 0], [1.4, 2.2, 0.25, 0x3a6a9a, 0, 1.1, d / 2], ...ventanas([-2.6, 2.6], 1.9, d / 2, 0x2a2a2a, 0x8a5a30),
      ...[-3, -1, 1, 3].map(x => [0.3, 0.3, 1.4, 0x5a3a1c, x * w / 8.4, H - 0.3, d / 2 + 0.5]), ...[-1, 1].map(s => [0.3, 2.6, 0.3, 0x6a4a2a, s * (w / 2 - 0.3), 1.3, d / 2 + 2]),
      [w, 0.2, 2.4, 0x8a6a3a, 0, 2.7, d / 2 + 1.2]];
    if (!v) p.push([1.6, 1.6, 1.6, 0xb07a50, -w / 2 - 0.4, 0.8, -1.5], [1.2, 0.3, 1.2, 0x5a3a1c, -w / 2 - 0.4, 1.7, -1.5]); // horno
    return p; },
  palafito: v => { const w = 7 - v, d = 5.6, P = 1.8, M = 0x8a7a5a; // casa sobre pilotes con tejado de chapa
    const p = [[w + 1.6, 0.3, d + 1.6, 0x6a5232, 0, P, 0], [w, 2.8, d, M, 0, P + 1.55, 0], ...tejado(w, d, P + 2.9, 0.4, 0x7d8a8c),
      [1.2, 2, 0.25, 0x3a2a1a, 0, P + 1.15, d / 2], ...ventanas([-2], P + 1.6, d / 2, 0x2c3e50, 0x6a5232), [2, 0.25, 3, 0x6a5232, 0, P / 2, d / 2 + 2.2, 0, 0.55]];
    for (const x of [-1, 1]) for (const z of [-1, 1]) p.push([0.4, P + 0.8, 0.4, 0x4a3420, x * (w / 2 + 0.5), (P - 0.8) / 2, z * (d / 2 + 0.5)]);
    return p; },
  cabana_pescador: v => { const w = 7 - v, d = 5.6, H = 3, C = v ? 0xe6e0d0 : 0x7ab0c8, B = 0xf4f4f0; // caseta de tablas pintadas, redes y barca boca abajo
    const p = [[w, 0.6, d, 0xc8b888, 0, 0.1, 0], [w, H, d, C, 0, H / 2 + 0.3, 0], ...tejado(w, d, H + 0.3, 0.55, 0x8a5a3a), ...hastial(w, d, H + 0.3, 0.55, C),
      [1.2, 2.1, 0.25, 0x3a5a7a, 0, 1.35, d / 2], ...ventanas([2], 2, d / 2, 0x2c3e50, B), ...[-1, 1].map(s => [0.3, H + 0.3, 0.3, B, s * w / 2, (H + 0.3) / 2, d / 2])];
    if (!v) p.push(...[-1, 1].map(s => [0.25, 2.4, 0.25, 0x6a4a2a, -2 + s * 1.4, 1.2, d / 2 + 2]), [3.2, 1.6, 0.08, 0x9aa088, -2, 1.5, d / 2 + 2], // red tendida
      [1.6, 0.6, 4, 0x2a6a8a, w / 2 + 1, 0.4, 0.5], [1.2, 0.3, 3.4, 0xe0e0d8, w / 2 + 1, 0.75, 0.5]); // barca
    return p; },
  carro: () => { const B = 0x7a5230, T = 0xece4cc, Rw = 0x3a2a1a; // carreta con toldo
    const p = [[1.7, 0.5, 3, B, 0, 1.05, 0], [1.9, 0.6, 0.12, B, 0, 1.5, 1.5], [0.15, 0.15, 2.4, B, 0, 0.9, 2.6, 0, 0.15],
      [1.9, 0.12, 2.6, T, 0, 2.75, 0], ...[-1, 1].map(s => [0.12, 1.3, 2.6, T, s * 1.05, 2.1, 0, 0, 0, -s * 0.2])];
    for (const z of [-1, 1]) for (const x of [-1, 1]) p.push({ g: cil(0.6, 0.6, 0.15, 10), c: Rw, p: [x * 1, 0.6, z * 1], r: [0, 0, PI2] }); // ruedas
    return p; },
  corral: (v, nieve, decor) => { const w = 10, d = 7.5, M = 0x8a6a48, F = { llanura: 0xd8b84a, desierto: 0xc8a070, pantano: 0x5a6a2a, invierno: 0xeef2f8, playa: 0xd8c890, montana: 0x6a5a3a, ciudad: 0x4a7a2a }[decor] || 0x6a5a3a; // MC5o: corral vallado (trigal en la llanura, huerto en NY)
    const p = [[w - 0.4, 0.12, d - 0.4, F, 0, 0.06, 0]];
    for (const [a, b, lx, lz] of [[0, d / 2, w, 0.16], [0, -d / 2, w, 0.16], [w / 2, 0, 0.16, d], [-w / 2, 0, 0.16, d]]) for (const y of [0.55, 1.05]) p.push([lx, 0.14, lz, M, a, y, b]);
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) p.push([0.22, 1.3, 0.22, M, -w / 2 + i * w / 4, 0.65, s * d / 2]);
    for (const s of [-1, 1]) p.push([0.22, 1.3, 0.22, M, s * w / 2, 0.65, 0]);
    if (decor === 'llanura' || decor === 'ciudad') for (let r = 0; r < 4; r++) p.push([w - 1.4, 0.5, 0.5, decor === 'llanura' ? 0xe6c85a : 0x3e8a2e, 0, 0.35, -d / 2 + 1.3 + r * 1.6]); // surcos
    else p.push([2.4, 0.6, 0.8, 0x6a4a2a, w / 2 - 2, 0.3, -d / 2 + 1.2], [2.0, 0.1, 0.5, 0x4a7aa0, w / 2 - 2, 0.62, -d / 2 + 1.2]); // abrevadero
    return p; },
  barril: () => [{ g: cil(0.6, 0.6, 1.3), c: 0x8a5a30, p: [0, 0.65, 0] }, ...[0.25, 1.05].map(y => ({ g: cil(0.64, 0.64, 0.12), c: 0x3a3a3a, p: [0, y, 0] }))],
};
const cache = new Map();
const geoDe = (tipo, v, nieve, decor) => { const k = `${tipo}${v}${nieve}${decor}`; let g = cache.get(k); if (!g) { g = hornear((TIPOS[tipo] || TIPOS.casa)(v, nieve, decor)); cache.set(k, g); } return g; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
const ESCALA = { carro: 1, barril: 1 };
export function buildAsentamientos(stage, track, alt = () => 0) {
  track.asentamientos ||= asentamientos(stage, track); if (!track.asentamientos.length) return null;
  const nieve = stage.decor === 'invierno', gs = [];
  for (const a of track.asentamientos) {
    const b = a.banda, esp = (b.fondo || b.ancho || 20) / 2, sg = Math.sign((a.x - b.cx) * -b.nx + (a.z - b.cz) * -b.nz) || 1;
    const hx = b.cx + b.dx * a.hueco.u - sg * b.nx * esp, hz = b.cz + b.dz * a.hueco.u - sg * b.nz * esp; // boca del hueco en esta orilla
    a.piezas.forEach((q, i) => {
      const casa = !(q.tipo in ESCALA), s = casa && q.tipo !== 'corral' ? q.r / 5.5 : 1, ry = Math.atan2(hx - q.x, hz - q.z) + (casa ? 0 : i * 0.9);
      let y = alt(q.x, q.z); if (casa) for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) y = Math.min(y, alt(q.x + dx * s, q.z + dz * s)); // apoyado en lo más bajo
      const g = geoDe(q.tipo, i ? 1 : 0, nieve, stage.decor).clone(); g.applyMatrix4(_m.compose(_p.set(q.x, y, q.z), _q.setFromAxisAngle(Y, ry), _s.set(s, s, s))); gs.push(g);
    });
  }
  const m = new THREE.Mesh(mergeGeometries(gs), MAT); gs.forEach(g => g.dispose()); m.name = 'asentamientos'; return m;
}
