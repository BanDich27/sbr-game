// MC10: agua estancada de las charcas del pantano: 1 malla (abanicos de triángulos por charca) con el contorno de race/charcas.js.
import * as THREE from 'three';
import { radioCharca } from '../race/charcas.js';
export function buildCharcas(track, alt = () => 0) {
  const cs = track.rios?.charcas; if (!cs?.length) return null;
  const pos = [], N = 28, orilla = [];
  for (const c of cs) {
    const borde = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, R = radioCharca(c, a); borde.push([c.cx + Math.cos(a) * R, c.cz + Math.sin(a) * R]); }
    const y = borde.reduce((m, [x, z]) => m + alt(x, z), 0) / N - 0.12; // la superficie queda justo bajo la orilla
    for (let i = 0; i < N; i++) { const p = borde[i], q = borde[(i + 1) % N]; pos.push(c.cx, y, c.cz, q[0], y, q[1], p[0], y, p[1]); }
    // MC-E5: orilla de barro (anillo de R−1.5 a R+4 pegado al terreno) para que la charca se lea como agua estancada y no como mancha
    const anillo = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, R = radioCharca(c, a), ca = Math.cos(a), sa = Math.sin(a);
      const ix = c.cx + ca * (R - 1.5), iz = c.cz + sa * (R - 1.5), ox = c.cx + ca * (R + 4), oz = c.cz + sa * (R + 4); anillo.push([ix, Math.max(y + 0.04, alt(ix, iz) + 0.06), iz, ox, alt(ox, oz) + 0.06, oz]); }
    for (let i = 0; i < N; i++) { const a = anillo[i], b = anillo[(i + 1) % N]; orilla.push(a[0], a[1], a[2], b[0], b[1], b[2], a[3], a[4], a[5], a[3], a[4], a[5], b[0], b[1], b[2], b[3], b[4], b[5]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x34503f, transparent: true, opacity: 0.93, side: THREE.DoubleSide })); m.name = 'charcas';
  const go = new THREE.BufferGeometry(); go.setAttribute('position', new THREE.Float32BufferAttribute(orilla, 3)); go.computeVertexNormals();
  m.add(new THREE.Mesh(go, new THREE.MeshLambertMaterial({ color: 0x5c4a30, side: THREE.DoubleSide }))); return m;
}
