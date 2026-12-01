// MC10: agua estancada de las charcas del pantano: 1 malla (abanicos de triángulos por charca) con el contorno de race/charcas.js.
import * as THREE from 'three';
import { radioCharca } from '../race/charcas.js';
export function buildCharcas(track, alt = () => 0) {
  const cs = track.rios?.charcas; if (!cs?.length) return null;
  const pos = [], N = 28;
  for (const c of cs) {
    const borde = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, R = radioCharca(c, a); borde.push([c.cx + Math.cos(a) * R, c.cz + Math.sin(a) * R]); }
    const y = borde.reduce((m, [x, z]) => m + alt(x, z), 0) / N - 0.12; // la superficie queda justo bajo la orilla
    for (let i = 0; i < N; i++) { const p = borde[i], q = borde[(i + 1) % N]; pos.push(c.cx, y, c.cz, q[0], y, q[1], p[0], y, p[1]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x3f6b57, transparent: true, opacity: 0.88, side: THREE.DoubleSide })); m.name = 'charcas'; return m;
}
