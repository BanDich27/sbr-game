import * as THREE from 'three';
import { construirSuperficies } from '../race/terrain.js';
import { edificioGeo, farolaGeo, barrilGeo } from './ciudadBloque.js';
// Decoración procedural por etapa: InstancedMesh, semilla fija, a > ancho/2 + 4 u de la pista (<= ~300 instancias).
const lam = c => new THREE.MeshLambertMaterial({ color: c });
let lamVC;
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s);
// Cada tipo: lista de {geo, color, n, y (centro), sc:[min,max], dist:[min,max] extra, sxz?}
const TIPOS = {
  playa: [{ geo: cyl(0.3, 0.45, 5), color: 0x7a5230, n: 90, y: 2.5, g: 'palma' }, { geo: cone(2.6, 0.7), color: 0x2e9a4a, n: 90, y: 5.2, g: 'palma' }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0x8a8070, n: 70, y: 0.5, sc: [0.5, 1.5] }],
  desierto: [{ geo: cyl(0.5, 0.6, 6), color: 0x3a8a3a, n: 70, y: 3, g: 'cactus' }, { geo: cyl(0.3, 0.3, 2.5), color: 0x3a8a3a, n: 70, y: 4, g: 'cactus', dx: 0.9 }, { geo: box(12, 10, 12), color: 0xb04a2a, n: 40, y: 5, sc: [0.8, 2], dist: [20, 80] }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0xa06a40, n: 60, y: 0.5, sc: [0.5, 1.5] }],
  montana: [{ geo: cyl(0.3, 0.4, 3), color: 0x5a3a20, n: 100, y: 1.5, g: 'pino' }, { geo: cone(2.2, 6, 7), color: 0x1f6a3a, n: 100, y: 5.5, g: 'pino' }, { geo: cone(25, 50, 5), color: 0x8a8f98, n: 14, y: 25, sc: [0.8, 1.6], dist: [60, 160] }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0x777777, n: 60, y: 0.5, sc: [0.5, 1.8] }],
  llanura: [{ geo: cone(0.4, 1.6, 4), color: 0xb0c050, n: 120, y: 0.8, sc: [0.8, 1.6] }, { geo: box(8, 4, 6), color: 0xa03a2a, n: 10, y: 2, dist: [25, 70], g: 'granja' }, { geo: box(8.5, 1.5, 6.5), color: 0x6a3a2a, n: 10, y: 4.5, dist: [25, 70], g: 'granja' }, { geo: cyl(0.4, 0.8, 12), color: 0xe8e8e8, n: 8, y: 6, dist: [30, 90], g: 'molino' }, { geo: box(0.3, 9, 1.5), color: 0xdddddd, n: 8, y: 12, dist: [30, 90], g: 'molino' }],
  pantano: [{ geo: cyl(0.5, 0.8, 8), color: 0x5a4a30, n: 90, y: 4, g: 'ciprés' }, { geo: cone(3.2, 5, 7), color: 0x3a6a3a, n: 90, y: 9, g: 'ciprés' }, { geo: cone(0.3, 2.2, 4), color: 0x7a9a40, n: 140, y: 1.1, sc: [0.8, 1.8] }, { geo: box(10, 0.6, 3), color: 0x6a4a2a, n: 8, y: 0.4, dist: [8, 20] }],
  invierno: [{ geo: cyl(0.3, 0.4, 3), color: 0x4a3220, n: 100, y: 1.5, g: 'pino' }, { geo: cone(2.4, 6, 7), color: 0xe8f0f4, n: 100, y: 5.5, g: 'pino' }, { geo: new THREE.DodecahedronGeometry(1.4), color: 0xdfe8ee, n: 60, y: 0.8, sc: [0.8, 1.8] }, { geo: cone(16, 26, 5), color: 0xcfd8e0, n: 10, y: 13, sc: [0.8, 1.4], dist: [60, 140] }],
  // O12: rascacielos grises al fondo + brownstones de ladrillo, farolas de gas y barriles junto al camino (color por vértice)
  ciudad: [{ geo: box(10, 1, 10), color: 0x8a8a96, n: 60, y: 0.5, g: 'edif', alt: [16, 40], dist: [24, 70] },
    { geo: () => edificioGeo(0x9a4a32), vc: true, n: 40, y: 0, sc: [0.8, 1.1], dist: [6, 16] }, { geo: () => edificioGeo(0x7a5a4a), vc: true, n: 30, y: 0, sc: [0.8, 1.2], dist: [7, 20] },
    { geo: () => farolaGeo(), vc: true, n: 70, y: 0, sc: [1, 1], dist: [-2.5, -1.5] }, { geo: () => barrilGeo(), vc: true, n: 40, y: 0, sc: [0.9, 1.2], dist: [-1, 3] }],
};
export function buildDecor(stage, track) {
  const grupo = new THREE.Group(), defs = TIPOS[stage.decor] || [];
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), tan = new THREE.Vector3();
  let seed = 7 + stage.id; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const share = {}; // semilla compartida por grupo: mismas posiciones para las piezas de un mismo objeto
  for (const d of defs) {
    const im = new THREE.InstancedMesh(typeof d.geo === 'function' ? d.geo() : d.geo, d.vc ? (lamVC ||= new THREE.MeshLambertMaterial({ vertexColors: true })) : lam(d.color), d.n);
    for (let i = 0; i < d.n; i++) {
      const key = d.g ? d.g + i : null;
      let c = key && share[key];
      if (!c) {
        const sc = d.sc ? d.sc[0] + rnd() * (d.sc[1] - d.sc[0]) : 0.8 + rnd() * 0.6;
        const ex = d.dist ? d.dist[0] + rnd() * (d.dist[1] - d.dist[0]) : 4 + rnd() * 30;
        const alt = d.alt ? d.alt[0] + rnd() * (d.alt[1] - d.alt[0]) : 1;
        c = { t: rnd(), side: rnd() < 0.5 ? 1 : -1, off: track.ancho / 2 + 4 + ex + (d.alt ? 6 : 0), sc, alt };
        if (key) share[key] = c;
      }
      track.pointAt(c.t, p); track.tangentAt(c.t, tan);
      const x = p.x - tan.z * c.off * c.side + (d.dx || 0), z = p.z + tan.x * c.off * c.side;
      if (d.alt) { m.makeScale(1, c.alt, 1); m.setPosition(x, c.alt / 2 * (d.ventana ? 0.999 : 1), z); }
      else { m.makeScale(c.sc, c.sc, c.sc); m.setPosition(x, d.y * c.sc, z); }
      im.setMatrixAt(i, m);
    }
    im.userData.n = d.n; grupo.add(im);
  }
  // T2: manchas de barro/hielo (discos planos, un InstancedMesh por tipo; no se recortan con escalarDecor)
  track.superficies ||= construirSuperficies(stage, track);
  for (const tipo of ['barro', 'hielo']) {
    const l = track.superficies.filter(f => f.tipo === tipo); if (!l.length) continue;
    const mat = new THREE.MeshBasicMaterial(tipo === 'barro' ? { color: 0x5a4128 } : { color: 0xd8f0ff, transparent: true, opacity: 0.7 });
    const im = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), mat, l.length);
    l.forEach((f, i) => { m.makeScale(f.r, 1, f.r); m.setPosition(f.x, 0.03, f.z); im.setMatrixAt(i, m); });
    im.userData.superficie = true; grupo.add(im);
  }
  return grupo;
}

// S11: calidad baja dibuja solo el 60 % de las instancias del decorado.
export function escalarDecor(grupo, baja) {
  for (const im of grupo.children) if (im.userData.n) im.count = baja ? Math.ceil(im.userData.n * 0.6) : im.userData.n;
}

// Chevrones en el exterior de las curvas cerradas (cambio de tangente > 25° en 40 u). Función pura de datos + malla.
export function detectarCurvas(track) {
  const L = track.length, a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), out = []; let libre = 0; // un chevrón por curva: tras emitir uno se saltan 60 u
  for (let s = 20; s < L - 60; s += 20) {
    if (s < libre) continue;
    const t0 = s / L, t1 = (s + 40) / L;
    track.tangentAt(t0, a); track.tangentAt(t1, b);
    const ang = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    if (ang > (25 * Math.PI) / 180) {
      const nx = -a.z, nz = a.x, dentro = (b.x - a.x) * nx + (b.z - a.z) * nz;
      track.pointAt(t0, p);
      libre = s + 60;
      out.push({ x: p.x, z: p.z, side: dentro > 0 ? -1 : 1, nx, nz, heading: Math.atan2(a.x, a.z) });
    }
  }
  return out;
}
export function buildChevrones(track) {
  const cs = detectarCurvas(track); if (!cs.length) return null;
  const geo = new THREE.ConeGeometry(1.4, 2.2, 3); geo.rotateX(Math.PI / 2); // punta hacia +z
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd800 }), cs.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
  cs.forEach((c, i) => {
    const off = track.ancho / 2 + 2.5; pos.set(c.x + c.nx * off * c.side, 1.6, c.z + c.nz * off * c.side);
    e.set(0, c.heading, 0); q.setFromEuler(e); m.compose(pos, q, one); im.setMatrixAt(i, m);
  });
  return im;
}
