// VELOCIDAD: chispas de derrape por color, estela del turbo y líneas de velocidad en los bordes. Pools fijos, sin crear nada por fotograma.
import * as THREE from 'three';
export const COLOR_NIVEL = [0xffffff, 0x4ac8ff, 0xff9a2a, 0xd05aff];
export class Chispas {
  constructor(scene, n = 120) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ t: 0 })); this.im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false, fog: false }), n); this.im.frustumCulled = false; this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.o.scale.setScalar(0); this.o.updateMatrix(); for (let k = 0; k < n; k++) { this.im.setMatrixAt(k, this.o.matrix); this.im.setColorAt(k, this.c.set(0xffffff)); } scene.add(this.im);
  }
  emitir(x, y, z, vx, vy, vz, color, tam = 0.22, vida = 0.45) { const k = this.i++ % this.n; Object.assign(this.p[k], { t: vida, d: vida, x, y, z, vx, vy, vz, s: tam, y0: y - 0.4 }); this.im.setColorAt(k, this.c.set(color)); this.im.instanceColor.needsUpdate = true; }
  update(dt) { let v = false; for (let k = 0; k < this.n; k++) { const p = this.p[k]; if (!(p.t > 0)) continue; v = true; p.t -= dt; p.vy -= 18 * dt; p.x += p.vx * dt; p.y = Math.max(p.y0, p.y + p.vy * dt); p.z += p.vz * dt; const o = this.o, s = Math.max(0, p.t / p.d) * p.s; o.position.set(p.x, p.y, p.z); o.rotation.set(p.t * 9, p.t * 7, 0); o.scale.setScalar(s); o.updateMatrix(); this.im.setMatrixAt(k, o.matrix); } if (v) this.im.instanceMatrix.needsUpdate = true; }
}
// Cinta de luz tras el caballo mientras dura el turbo.
export class Estela {
  constructor(scene, n = 26, ancho = 0.42, alfa = 0.45) {
    this.ancho = ancho; this.alfa = alfa;
    this.n = n; this.h = []; this.g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 2 * 3); this.col = new Float32Array(n * 2 * 4); const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); this.g.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage)); this.g.setIndex(idx);
    this.m = new THREE.Mesh(this.g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m); this.c = new THREE.Color(); this.k = 0;
  }
  update(dt, r, x, y, z, activa, color) {
    this.k += ((activa ? 1 : 0) - this.k) * Math.min(1, dt * (activa ? 14 : 5)); if (this.k < 0.02) { this.m.visible = false; this.h.length = 0; return; } this.m.visible = true; this.h.unshift({ x, y, z, h: r.heading }); if (this.h.length > this.n) this.h.pop(); this.c.set(color);
    for (let i = 0; i < this.n; i++) { const q = this.h[Math.min(i, this.h.length - 1)], f = 1 - i / (this.n - 1), w = this.ancho * Math.min(1, i / 4) * f * this.k, cx = Math.cos(q.h) * w, cz = -Math.sin(q.h) * w; for (const s of [0, 1]) { const a = (i * 2 + s) * 3, b = (i * 2 + s) * 4; this.pos[a] = q.x + (s ? cx : -cx); this.pos[a + 1] = q.y + 0.35 + 0.5 * f; this.pos[a + 2] = q.z + (s ? cz : -cz); this.col[b] = this.c.r; this.col[b + 1] = this.c.g; this.col[b + 2] = this.c.b; this.col[b + 3] = this.alfa * f * f * this.k; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
// Líneas de velocidad: corona de trazos pegada a la cámara; solo en los bordes, nunca sobre el centro.
export class Lineas {
  constructor(camera, scene, n = 46) { this.n = n; this.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false }), n); this.im.frustumCulled = false; this.im.renderOrder = 20; this.im.scale.setScalar(3); /* por delante del plano cercano de la cámara (2,3) */ this.im.visible = false; camera.add(this.im); scene.add(camera); this.a = Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283 + Math.random() * 0.1, f: Math.random() })); this.o = new THREE.Object3D(); this.k = 0; }
  update(dt, fuerza, aspecto) {
    this.k += (fuerza - this.k) * Math.min(1, dt * 7); this.im.visible = this.k > 0.03; if (!this.im.visible) return; this.im.material.opacity = 0.34 * this.k; const o = this.o;
    this.a.forEach((l, i) => { l.f += dt * (2.2 + (i % 5) * 0.35); if (l.f > 1) { l.f -= 1; l.a = (i + Math.random()) / this.n * 6.283; } const r = 0.62 + l.f * 0.75, x = Math.cos(l.a) * r * Math.max(0.72, aspecto * 0.72), y = Math.sin(l.a) * r * 0.8; o.position.set(x, y, -1); o.rotation.set(0, 0, Math.atan2(y, x)); o.scale.set(0.16 + 0.3 * l.f, 0.006 * (1 - l.f * 0.4), 1); o.updateMatrix(); this.im.setMatrixAt(i, o.matrix); }); this.im.instanceMatrix.needsUpdate = true;
  }
}
