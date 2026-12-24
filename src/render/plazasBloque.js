// MC11: plazas de la ciudad (render de race/plazas.js): adoquín circular, alcorques con árbol y farolas. Todo en 1 malla horneada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { plazas } from '../race/plazas.js';
const col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
export function buildPlazas(stage, track, alt = () => 0) {
  const ps = track.plazas ||= plazas(stage, track); if (!ps.length) return null;
  const gs = [];
  for (const p of ps) {
    const y = alt(p.x, p.z);
    gs.push(col(new THREE.CylinderGeometry(p.r, p.r, 0.3, 24).translate(p.x, y + 0.1, p.z), 0x8a8478));
    gs.push(col(new THREE.CylinderGeometry(p.r * 0.45, p.r * 0.45, 0.35, 16).translate(p.x, y + 0.14, p.z), 0xb0a48a)); // centro más claro
    for (const t of p.arboles) { const ty = alt(t.x, t.z); gs.push(col(new THREE.BoxGeometry(2.6, 0.5, 2.6).translate(t.x, ty + 0.25, t.z), 0x5a4a3a), col(new THREE.CylinderGeometry(0.35, 0.45, 3, 6).translate(t.x, ty + 2, t.z), 0x6a4a2a), col(new THREE.IcosahedronGeometry(2.2, 0).translate(t.x, ty + 4.6, t.z), 0x3f8a3a)); }
    for (const f of p.farolas) { const fy = alt(f.x, f.z); gs.push(col(new THREE.CylinderGeometry(0.12, 0.16, 4.2, 6).translate(f.x, fy + 2.1, f.z), 0x2a2a30), col(new THREE.BoxGeometry(0.6, 0.6, 0.6).translate(f.x, fy + 4.5, f.z), 0xffe8a0)); }
  }
  const m = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshLambertMaterial({ vertexColors: true })); m.userData.solidos = ps.flatMap(p => p.farolas.map(f => [f.x, f.z, 0.3])); m.name = 'plazas'; return m;
}
