import * as THREE from 'three';
// V9: polvo, nieve y salpicaduras en cubitos que giran, suben, se encogen y desaparecen. Un InstancedMesh por sistema (1 draw call),
// pool fijo sin crear objetos por frame. `raya: true` = rebufo en rayas finas orientadas al rumbo. update(dt, cam) oculta lo que nace a < 3 u de la cámara.
const _o = new THREE.Object3D();
export class Dust {
  constructor(scene, color = 0xd8c8a0, n = 80, subida = 1.2, { raya = false, vertical = false } = {}) {
    this.subida = subida; this.n = n; this.i = 0; this.raya = raya; this.vertical = vertical;
    this.x = new Float32Array(n); this.y = new Float32Array(n).fill(-999); this.z = new Float32Array(n); this.h = new Float32Array(n);
    this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.sz = new Float32Array(n).fill(0.25); this.rot = new Float32Array(n);
    const geo = vertical ? new THREE.BoxGeometry(0.04, 1.2, 0.04) : raya ? new THREE.BoxGeometry(0.04, 0.04, 1.2) : new THREE.BoxGeometry(1, 1, 1);
    this.pts = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: raya ? 0.5 : 0.75, depthWrite: false }), n);
    this.pts.frustumCulled = false; this.pts.count = n; scene.add(this.pts);
    for (let k = 0; k < n; k++) { _o.position.set(0, -999, 0); _o.scale.setScalar(0); _o.updateMatrix(); this.pts.setMatrixAt(k, _o.matrix); }
  }
  emit(x, z, heading, y = 0.3, lado = 0) {
    const k = this.i++ % this.n;
    this.x[k] = x - Math.sin(heading) * 1.5 + (Math.random() - 0.5); this.y[k] = y; this.z[k] = z - Math.cos(heading) * 1.5 + (Math.random() - 0.5);
    if (lado) { this.x[k] -= Math.cos(heading) * lado; this.z[k] += Math.sin(heading) * lado; }
    this.activo = true; this.h[k] = heading; this.life[k] = this.max[k] = this.raya ? 0.35 : 0.5 + Math.random() * 0.4; this.sz[k] = this.raya ? 1 : 0.15 + Math.random() * 0.2; this.rot[k] = Math.random() * 6.28;
  }
  update(dt, cam) {
    if (!this.activo) return; // QA-66: sin partículas vivas no se reescriben matrices
    let vivas = false;
    for (let k = 0; k < this.n; k++) {
      if (this.life[k] <= 0) { if (this.y[k] > -900) { this.y[k] = -999; _o.scale.setScalar(0); _o.position.set(0, -999, 0); _o.updateMatrix(); this.pts.setMatrixAt(k, _o.matrix); } continue; }
      vivas = true; this.life[k] -= dt; this.y[k] += dt * this.subida; this.rot[k] += dt * 4;
      const f = Math.max(0, this.life[k] / this.max[k]), cerca = cam && Math.hypot(this.x[k] - cam.x, this.z[k] - cam.z) < 6; // Y9: nada de bloques enormes delante de la cámara
      _o.position.set(this.x[k], this.y[k], this.z[k]); _o.rotation.set(this.raya ? 0 : this.rot[k], this.raya ? (this.vertical ? 0 : this.h[k]) : this.rot[k] * 0.7, 0);
      _o.scale.setScalar(cerca ? 0 : this.sz[k] * f); _o.updateMatrix(); this.pts.setMatrixAt(k, _o.matrix);
    }
    this.pts.instanceMatrix.needsUpdate = true; this.activo = vivas;
  }
}
