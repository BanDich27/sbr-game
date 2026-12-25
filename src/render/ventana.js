// VENTANA: las mallas repetidas que no se mueven (árboles, rocas, balizas…) solo dibujan lo que cae cerca del jugador, y solo dan sombra las que están al lado.
// Se ordenan de cerca a lejos: el dibujo usa las primeras `n` y la pasada de sombras, las primeras `ns`.
const CERCA = 72, DETRAS = 46, PASO = 9;
export class Ventanas {
  constructor(grupos, lejos = 250) {
    this.l = []; this.lejos = lejos; this.x = this.z = 1e9;
    for (const g of grupos) g?.traverse(m => {
      if (!m.isInstancedMesh || m.count < 16 || m.userData.dinamico || m.userData.ventana) return; for (const k in m.geometry.attributes) if (m.geometry.attributes[k].isInstancedBufferAttribute) return;
      m.updateMatrixWorld(true); const e = m.matrixWorld.elements; if (Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) > 1e-6) return; // solo grupos sin mover: las matrices ya están en el mundo
      const n = m.count, M = m.instanceMatrix.array.slice(0, n * 16), C = m.instanceColor?.array.slice(0, n * 3), vale = []; for (let i = 0; i < n; i++) if (M[i * 16] || M[i * 16 + 1] || M[i * 16 + 2]) vale.push(i); // las de escala cero sobran
      if (!m.boundingSphere) m.computeBoundingSphere(); m.userData.ventana = true; m.userData.nTotal = n; const q = { m, M, C, vale, n: 0, ns: 0 }; this.l.push(q); m.onBeforeShadow = () => { m.count = q.ns; }; m.onAfterShadow = () => { m.count = q.n; };
    });
  }
  update(x, z, ya = false) {
    if (!ya && Math.hypot(x - this.x, z - this.z) < PASO) return; this.x = x; this.z = z; const L2 = this.lejos * this.lejos, C2 = CERCA * CERCA;
    for (const q of this.l) {
      const a = q.m.instanceMatrix.array, c = q.m.instanceColor?.array; let n = 0; const lejos = this._t ||= []; lejos.length = 0;
      const pon = i => { const s = i * 16, d = n * 16; for (let k = 0; k < 16; k++) a[d + k] = q.M[s + k]; if (c) { c[n * 3] = q.C[i * 3]; c[n * 3 + 1] = q.C[i * 3 + 1]; c[n * 3 + 2] = q.C[i * 3 + 2]; } n++; };
      const T = q.m.userData.nTotal; for (const i of q.vale) { if (i >= T) break; const dx = q.M[i * 16 + 12] - x, dz = q.M[i * 16 + 14] - z, d = dx * dx + dz * dz; if (d < C2) pon(i); else if (d < L2 && dz > -DETRAS) lejos.push(i); } q.ns = n; for (const i of lejos) pon(i);
      q.n = q.m.count = n; q.m.instanceMatrix.needsUpdate = true; if (c) q.m.instanceColor.needsUpdate = true;
    }
  }
}
