import * as THREE from 'three';
// Decoración procedural por etapa: InstancedMesh, semilla fija, a > ancho/2 + 4 u de la pista (<= ~300 instancias).
const lam = c => new THREE.MeshLambertMaterial({ color: c });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s);
// Cada tipo: lista de {geo, color, n, y (centro), sc:[min,max], dist:[min,max] extra, sxz?}
const TIPOS = {
  playa: [{ geo: cyl(0.3, 0.45, 5), color: 0x7a5230, n: 90, y: 2.5, g: 'palma' }, { geo: cone(2.6, 0.7), color: 0x2e9a4a, n: 90, y: 5.2, g: 'palma' }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0x8a8070, n: 70, y: 0.5, sc: [0.5, 1.5] }],
  desierto: [{ geo: cyl(0.5, 0.6, 6), color: 0x3a8a3a, n: 70, y: 3, g: 'cactus' }, { geo: cyl(0.3, 0.3, 2.5), color: 0x3a8a3a, n: 70, y: 4, g: 'cactus', dx: 0.9 }, { geo: box(12, 10, 12), color: 0xb04a2a, n: 40, y: 5, sc: [0.8, 2], dist: [20, 80] }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0xa06a40, n: 60, y: 0.5, sc: [0.5, 1.5] }],
  montana: [{ geo: cyl(0.3, 0.4, 3), color: 0x5a3a20, n: 100, y: 1.5, g: 'pino' }, { geo: cone(2.2, 6, 7), color: 0x1f6a3a, n: 100, y: 5.5, g: 'pino' }, { geo: cone(25, 50, 5), color: 0x8a8f98, n: 14, y: 25, sc: [0.8, 1.6], dist: [60, 160] }, { geo: new THREE.DodecahedronGeometry(1.2), color: 0x777777, n: 60, y: 0.5, sc: [0.5, 1.8] }],
  llanura: [{ geo: cone(0.4, 1.6, 4), color: 0xb0c050, n: 120, y: 0.8, sc: [0.8, 1.6] }, { geo: box(8, 4, 6), color: 0xa03a2a, n: 10, y: 2, dist: [25, 70], g: 'granja' }, { geo: box(8.5, 1.5, 6.5), color: 0x6a3a2a, n: 10, y: 4.5, dist: [25, 70], g: 'granja' }, { geo: cyl(0.4, 0.8, 12), color: 0xe8e8e8, n: 8, y: 6, dist: [30, 90], g: 'molino' }, { geo: box(0.3, 9, 1.5), color: 0xdddddd, n: 8, y: 12, dist: [30, 90], g: 'molino' }],
  ciudad: [{ geo: box(10, 1, 10), color: 0x8a8a96, n: 60, y: 0.5, g: 'edif', alt: [12, 40] }, { geo: box(10.4, 1, 10.4), color: 0x4a6a9a, n: 60, y: 0.5, g: 'edif', alt: [12, 40], ventana: true }],
};
export function buildDecor(stage, track) {
  const grupo = new THREE.Group(), defs = TIPOS[stage.decor] || [];
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), tan = new THREE.Vector3(), mp = {};
  let seed = 7 + stage.id; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const share = {}; // semilla compartida por grupo: mismas posiciones para las piezas de un mismo objeto
  for (const d of defs) {
    const im = new THREE.InstancedMesh(d.geo, lam(d.color), d.n);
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
    grupo.add(im);
  }
  return grupo;
}
