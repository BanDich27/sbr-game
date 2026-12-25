// Dibujo del coso de la Arena: monumento central con la bola de acero, columnas de barriles con banderas y herraduras de oro que giran.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';
import { COLUMNAS } from '../race/arenaCosas.js';
const cil = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), G = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => ({ g, c, p: [x, y, z], r: [rx, ry, rz] });
function centro() { const P = 0xd8b088, Q = 0xb88a5c, p = [G(cil(3.2, 3.5, 0.7, 10), Q, 0, 0.35, 0), G(cil(2.6, 2.9, 0.7, 10), P, 0, 1.05, 0), [2.9, 2.2, 2.9, P, 0, 2.5, 0], [3.3, 0.4, 3.3, Q, 0, 3.7, 0], G(cil(1.1, 1.4, 0.7, 10), 0x8a3a2a, 0, 4.2, 0), G(new THREE.SphereGeometry(1.75, 18, 14), 0xc8ced8, 0, 6, 0), ...[0, 1, 2].map(i => G(new THREE.TorusGeometry(1.78, 0.16, 6, 22), 0xffc93c, 0, 6, 0, i * 1.05, i * 0.7, 0))]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; p.push([1.9, 1.3, 0.14, 0xe8402c, Math.sin(a) * 1.5, 2.6, Math.cos(a) * 1.5, a], [0.9, 0.5, 0.18, 0xfff6e2, Math.sin(a) * 1.53, 2.6, Math.cos(a) * 1.53, a]); } return p; }
function columna(i) { const M = 0x9a6232, H = 0x3a3036, B = [0xe8402c, 0x2b6fd4, 0xffc93c, 0x38b07a][i % 4], p = []; for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [0, 0.8]]) p.push(G(cil(0.72, 0.72, 1.5, 9), M, x, 0.75, z), G(cil(0.75, 0.75, 0.14, 9), H, x, 0.35, z), G(cil(0.75, 0.75, 0.14, 9), H, x, 1.15, z)); p.push(G(cil(0.72, 0.72, 1.5, 9), 0xb07238, 0, 2.25, 0), G(cil(0.75, 0.75, 0.14, 9), H, 0, 1.85, 0), G(cil(0.75, 0.75, 0.14, 9), H, 0, 2.65, 0), [0.16, 4.2, 0.16, 0x5a3a20, 0, 5, 0], [0.1, 1.5, 2.1, B, 0, 6.2, 1.1], [0.12, 0.5, 2.1, 0xfff6e2, 0, 6.2, 1.1]); return p; }
export class ArenaFx {
  constructor(scene) {
    this.g = new THREE.Group(); scene.add(this.g); const mt = new THREE.MeshLambertMaterial({ vertexColors: true });
    COLUMNAS.forEach((c, i) => { const m = new THREE.Mesh(hornear(c.centro ? centro() : columna(i)), mt); m.position.set(c.x, 0, c.z); m.rotation.y = i * 1.3; if (!c.centro) m.scale.setScalar(c.r / 1.6); m.castShadow = m.receiveShadow = true; this.g.add(m); });
    const h = []; for (let i = 0; i < 9; i++) { const a = -0.45 + (Math.PI + 0.9) * i / 8; h.push([0.62, 0.5, 0.5, i % 2 ? 0xffc93c : 0xffe080, Math.cos(a) * 1.25, Math.sin(a) * 1.4, 0, 0, 0, a]); }
    const geo = hornear(h); this.hs = [0, 1].map(() => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7a4a00 })); m.castShadow = true; m.visible = false; this.g.add(m); return m; }); this.t = 0;
  }
  update(dt, cosas, vfx) { this.t += dt; this.hs.forEach((m, i) => { const q = cosas.lista[i]; m.visible = !!q; if (!q) return; m.position.set(q.x, 2 + Math.sin(this.t * 3 + i) * 0.25, q.z); m.rotation.y = this.t * 2.4; m.scale.setScalar(Math.min(1, (16 - q.t) * 4) * (q.t < 3 && Math.sin(q.t * 14) < 0 ? 0.7 : 1)); if (!(q._c > this.t)) { q._c = this.t + 0.5; vfx?.columna(q.x, q.z, 1.5, 9, 0.6, 0xffd24a, { alfa: 0.45 }); vfx?.marca('halo', q.x, q.z, 3, 0.6, 0xffd24a, { alfa: 0.6 }); } }); }
}
