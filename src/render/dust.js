import * as THREE from 'three';
// Polvo bajo los cascos: pool fijo de partículas (Points), sin crear objetos por frame.
export class Dust {
  constructor(scene, color = 0xd8c8a0, n = 80, subida = 1.2) {
    this.subida = subida; this.n = n; this.i = 0; this.pos = new Float32Array(n * 3).fill(-999); this.life = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 1.4, transparent: true, opacity: 0.6, depthWrite: false }));
    this.pts.frustumCulled = false; scene.add(this.pts);
  }
  emit(x, z, heading, y = 0.3, lado = 0) {
    const k = this.i++ % this.n;
    this.pos[k * 3] = x - Math.sin(heading) * 1.5 + (Math.random() - 0.5); this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z - Math.cos(heading) * 1.5 + (Math.random() - 0.5);
    if (lado) { this.pos[k * 3] -= Math.cos(heading) * lado; this.pos[k * 3 + 2] += Math.sin(heading) * lado; }
    this.life[k] = 0.8;
  }
  update(dt) {
    for (let k = 0; k < this.n; k++) {
      if (this.life[k] <= 0) { this.pos[k * 3 + 1] = -999; continue; }
      this.life[k] -= dt; this.pos[k * 3 + 1] += dt * this.subida;
    }
    this.pts.geometry.attributes.position.needsUpdate = true;
  }
}
