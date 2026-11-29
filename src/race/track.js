import * as THREE from 'three';
import { construirRios, construirPozos } from './terrain.js';

const N = 400;
export class Track {
  constructor(stage) {
    this.stage = stage;
    this.ancho = stage.ancho;
    this.curve = new THREE.CatmullRomCurve3(stage.puntos.map(([x, z]) => new THREE.Vector3(x * (stage.escala || 1), 0, z * (stage.escala || 1))));
    this.pts = this.curve.getSpacedPoints(N);
    this.length = this.curve.getLength();
    // Longitud de arco acumulada hasta cada muestra, meta y radio de llegada.
    this.acum = [0];
    for (let i = 1; i <= N; i++) this.acum.push(this.acum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.meta = this.pts[N];
    // Límites del mundo: bbox del trazado + 250 u (A3).
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of this.pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    this.limites = { xMin: x0 - 250, xMax: x1 + 250, zMin: z0 - 250, zMax: z1 + 250 };
    this.radioMeta = this.ancho * 1.5;
  }
  // Progreso en mundo abierto: punto del camino más cercano (local ±12 salvo `global`) y distancia restante a meta.
  restante(x, z, hint, global) {
    const p = this.pts;
    let lo = Math.max(0, hint - 12), hi = Math.min(N, hint + 12);
    let r = this._scan(x, z, lo, hi);
    if (global || r.dist > this.ancho * 2) r = this._scan(x, z, 0, N);
    r.restante = r.dist + (this.acum[N] - this.acum[r.i]);
    return r;
  }
  _scan(x, z, lo, hi) {
    const p = this.pts;
    let best = lo, bd = Infinity;
    for (let i = lo; i <= hi; i++) {
      const dx = p[i].x - x, dz = p[i].z - z, d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    return { i: best, dist: Math.sqrt(bd) };
  }
  // Busca localmente alrededor de `hint` (índice). Devuelve {i, t, dist}.
  nearest(x, z, hint) {
    const p = this.pts;
    const lo = Math.max(0, hint - 12), hi = Math.min(N, hint + 12);
    let best = hint, bd = Infinity;
    for (let i = lo; i <= hi; i++) {
      const dx = p[i].x - x, dz = p[i].z - z, d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    return { i: best, t: best / N, dist: Math.sqrt(bd) };
  }
  pointAt(t, out) { return this.curve.getPointAt(Math.min(1, Math.max(0, t)), out); }
  tangentAt(t, out) { return this.curve.getTangentAt(Math.min(1, Math.max(0, t)), out); }

  buildMesh() {
    const g = new THREE.Group();
    const hw = this.ancho / 2, pos = [], idx = [];
    const tan = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const p = this.pts[i];
      this.tangentAt(i / N, tan);
      const nx = -tan.z, nz = tan.x;
      pos.push(p.x + nx * hw, 0.05, p.z + nz * hw, p.x - nx * hw, 0.05, p.z - nz * hw);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const ribbon = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: this.stage.pista, side: THREE.DoubleSide }));
    g.add(ribbon);

    // Postes en los bordes cada ~20 u (InstancedMesh)
    const count = Math.floor(this.length / 20) * 2;
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 5),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
    const m = new THREE.Matrix4(), q = new THREE.Vector3();
    let k = 0;
    for (let s = 0; s < count / 2; s++) {
      const t = s / (count / 2);
      this.pointAt(t, q); this.tangentAt(t, tan);
      for (const side of [1, -1]) {
        m.makeTranslation(q.x - tan.z * hw * side, 0.6, q.z + tan.x * hw * side);
        poles.setMatrixAt(k++, m);
      }
    }
    g.add(poles);

    // Arcos de salida y meta
    for (const t of [0.003, 0.997]) {
      this.pointAt(t, q); this.tangentAt(t, tan);
      const arch = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: t < 0.5 ? 0x2b7bd4 : 0xc0182a });
      for (const s of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7, 0.8), mat);
        post.position.set(s * (hw + 0.5), 3.5, 0); arch.add(post);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(this.ancho + 2, 1.2, 0.8), mat);
      bar.position.y = 7; arch.add(bar);
      arch.position.copy(q); arch.rotation.y = Math.atan2(tan.x, tan.z);
      g.add(arch);
    }
    // Borde natural del mundo: mar (playa/ciudad) o acantilados (resto)
    const L = this.limites, mar = ['playa', 'ciudad'].includes(this.stage.decor), grosor = 400, alto = mar ? 0.3 : 45;
    const matB = mar ? new THREE.MeshLambertMaterial({ color: 0x2f8fd0 }) : new THREE.MeshLambertMaterial({ color: 0x6b5a48 });
    const cx = (L.xMin + L.xMax) / 2, cz = (L.zMin + L.zMax) / 2, w = L.xMax - L.xMin, h = L.zMax - L.zMin;
    for (const [bx, bz, sx, sz] of [[cx, L.zMin - grosor / 2, w + 2 * grosor, grosor], [cx, L.zMax + grosor / 2, w + 2 * grosor, grosor], [L.xMin - grosor / 2, cz, grosor, h], [L.xMax + grosor / 2, cz, grosor, h]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, alto, sz), matB); m.position.set(bx, alto / 2 - (mar ? 0 : 0), bz); g.add(m);
    }
    // Oasis: disco de agua con borde
    this.pozos ||= construirPozos(this.stage, this);
    for (const w of this.pozos) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(w.r, 20), new THREE.MeshLambertMaterial({ color: 0x3aa0e8 })); d.rotation.x = -Math.PI / 2; d.position.set(w.x, 0.04, w.z); g.add(d);
      const a = new THREE.Mesh(new THREE.RingGeometry(w.r, w.r + 1.6, 20), new THREE.MeshLambertMaterial({ color: 0x3f9a3a })); a.rotation.x = -Math.PI / 2; a.position.set(w.x, 0.045, w.z); g.add(a);
    }
    // Baliza de meta: columna de luz aditiva + bandera alta, visible desde lejos.
    const col = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 80, 10, 1, true), new THREE.MeshBasicMaterial({ color: this.stage.cielo ?? 0xffffff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    col.position.set(this.meta.x, 40, this.meta.z); g.add(col);
    const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 22, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    mastil.position.set(this.meta.x, 11, this.meta.z); g.add(mastil);
    const bandera = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshLambertMaterial({ color: 0xc0182a, side: THREE.DoubleSide }));
    bandera.position.set(this.meta.x + 4.5, 19, this.meta.z); g.add(bandera);
    // Ríos (el camino pasa por encima como puente: la cinta está a y=0.05)
    this.rios ||= construirRios(this.stage, this);
    for (const r of this.rios) {
      const len = Math.hypot(r.bx - r.ax, r.bz - r.az);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(r.ancho, len), new THREE.MeshLambertMaterial({ color: 0x2a7fd4 }));
      w.rotation.x = -Math.PI / 2; w.rotation.z = Math.atan2(r.bx - r.ax, r.bz - r.az) + Math.PI;
      w.position.set((r.ax + r.bx) / 2, 0.03, (r.az + r.bz) / 2); g.add(w);
    }
    return g;
  }
}
