import { arcoSalida, arcoMetaGigante, lineaSalida, materialCamino } from '../render/escenarioBloque.js';
import * as THREE from 'three';
import { buildMeta } from '../render/meta.js';
import { buildBordeMundo } from '../render/bordeBloque.js';
import { buildVados, lineaBanderas } from '../render/sinCaminoBloque.js';
import { construirRios, construirPozos } from './terrain.js';
import { materialAgua } from '../render/agua.js';

const N = 400;
const AGUA_COLOR = d => (d === 'pantano' ? [0x3d7a68, { claro: 0x9ac8a0, flujo: 0.6 }] : d === 'ciudad' ? [0x2f6f98, { claro: 0x86bcd8 }] : [0x238fd8, { claro: 0x86defa }]);
export class Track {
  constructor(stage) {
    this.stage = stage;
    this.ancho = stage.ancho;
    this.sinCamino = !!stage.sinCamino; // N1a: eje recto interno e invisible (0,0)→(0,largo); no hay camino
    this.curve = new THREE.CatmullRomCurve3(this.sinCamino ? [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, stage.largo)] : stage.puntos.map(([x, z]) => new THREE.Vector3(x * (stage.escala || 1), 0, z * (stage.escala || 1))));
    this.pts = this.curve.getSpacedPoints(N);
    this.length = this.curve.getLength();
    // Longitud de arco acumulada hasta cada muestra, meta y radio de llegada.
    this.acum = [0];
    for (let i = 1; i <= N; i++) this.acum.push(this.acum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.meta = this.pts[N];
    // Límites del mundo: bbox del trazado + 250 u (A3).
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of this.pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    this.limites = this.sinCamino ? { xMin: -stage.anchoMapa / 2, xMax: stage.anchoMapa / 2, zMin: -40, zMax: stage.largo + 120 } : { xMin: x0 - 250, xMax: x1 + 250, zMin: z0 - 250, zMax: z1 + 250 };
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
    const hw = this.ancho / 2, pos = [], idx = [], uv = [];
    const tan = new THREE.Vector3(), q = new THREE.Vector3();
    if (!this.sinCamino) for (let i = 0; i <= N; i++) {
      const p = this.pts[i];
      this.tangentAt(i / N, tan);
      const nx = -tan.z, nz = tan.x;
      // O21: bordes algo irregulares (solo visual, ±0,7 u; la colisión sigue usando `ancho`)
      const a1 = hw + 0.4 * Math.sin(i * 1.7) + 0.3 * Math.sin(i * 0.53 + 2), a2 = hw + 0.4 * Math.sin(i * 1.3 + 1) + 0.3 * Math.sin(i * 0.41);
      pos.push(p.x + nx * a1, 0.05, p.z + nz * a1, p.x - nx * a2, 0.05, p.z - nz * a2);
      const v = i * this.length / N / 8; uv.push(0, v, 1, v);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    if (!this.sinCamino) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const ribbon = new THREE.Mesh(geo, materialCamino(this.stage)); // O21: textura pixelada por etapa
    g.add(ribbon);

    // Postes en los bordes cada ~20 u (InstancedMesh)
    const count = Math.floor(this.length / 20) * 2;
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 5),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
    const m = new THREE.Matrix4();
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
    } // N1a: sin camino no hay cinta ni postes

    // Arcos de salida y meta (O18: arcos de bloques por etapa, render/escenarioBloque.js)
    for (const t of [0.003, 0.997]) {
      this.pointAt(t, q); this.tangentAt(t, tan);
      const emb = t > 0.5 && this.stage.embudo; // M1e2: meta de lado a lado del embudo, justo en el plano de llegada de cruzaMeta
      if (emb) { const P = this.pts, N = P.length - 1; q.set(this.meta.x, 0, this.meta.z); tan.set(P[N].x - P[N - 3].x, 0, P[N].z - P[N - 3].z).normalize(); }
      const arch = emb ? arcoMetaGigante(this.stage, emb.ancho) : arcoSalida(this.stage, this.sinCamino ? Math.max(this.ancho, 50) : this.ancho, { meta: t > 0.5, linea: t > 0.5, gente: !this.sinCamino }); // R10: sin camino, arco ancho: la parrilla (±17.5) ya no atraviesa el público ni los postes
      arch.position.copy(q); arch.position.y = 0; arch.rotation.y = Math.atan2(tan.x, tan.z);
      if (t < 0.5) { const ln = lineaSalida(this.sinCamino ? this.stage.anchoMapa : this.ancho); ln.position.copy(arch.position); ln.rotation.y = arch.rotation.y; g.add(ln); if (this.sinCamino) g.add(lineaBanderas('salida', this.stage.anchoMapa, 14, 22)); arch.position.addScaledVector(tan, 14); } // N1o: mástiles con bandera a cuadros de lado a lado // X12: el arco de salida queda 14 u por delante de la parrilla: no tapa el HUD durante la cuenta
      g.add(arch);
    }
    g.add(buildBordeMundo(this.stage, this.limites)); // MC7: borde del mundo por bioma (antes cubos gigantes de R1 y mar por los 4 lados)
    // Oasis: disco de agua con borde
    this.pozos ||= construirPozos(this.stage, this);
    for (const w of this.pozos) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(w.r, 20), materialAgua(0x2f9ae0, { claro: 0x9fe8ff, escala: 1.6, flujo: 0.3 })); d.rotation.x = -Math.PI / 2; d.position.set(w.x, 0.04, w.z); g.add(d);
      const a = new THREE.Mesh(new THREE.RingGeometry(w.r, w.r + 1.6, 20), new THREE.MeshLambertMaterial({ color: 0x3f9a3a })); a.rotation.x = -Math.PI / 2; a.position.set(w.x, 0.045, w.z); g.add(a);
    }
    // Meta gigante: monumento temático + baliza (render/meta.js), visible desde todo el mapa.
    this.pointAt(0.997, q); this.tangentAt(0.997, tan);
    this.monumento = buildMeta(this.stage, this.stage.embudo ? { x: this.meta.x + tan.x * 45, z: this.meta.z + tan.z * 45 } : this.meta, tan, this.ancho); g.add(this.monumento); // M1e2: en el embudo, el monumento va detrás de la línea
    // Ríos (el camino pasa por encima como puente: la cinta está a y=0.05)
    this.rios ||= construirRios(this.stage, this);
    for (const r of this.rios) {
      let { ax, az, bx, bz } = r; // MC2c: en la playa el río se prolonga por el lado del mar (oeste) hasta la costa y acaba en una ría de 1.5× ancho
      const ria = this.sinCamino && this.stage.decor === 'playa' && !!r.banda;
      if (ria) { const oeste = ax < bx ? 'a' : 'b', l0 = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l0, uz = (bz - az) / l0, EXT = 70; if (oeste === 'a') { ax -= ux * EXT; az -= uz * EXT; } else { bx += ux * EXT; bz += uz * EXT; } }
      const len = Math.hypot(bx - ax, bz - az);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(r.ancho, len, r.banda?.helado ? Math.ceil(r.ancho / 4) : 2, Math.ceil(len / 4)), r.banda?.helado ? materialAgua(0xb8dcf0, { claro: 0xeefaff, escala: 0.7, hielo: true }) : materialAgua(...AGUA_COLOR(this.stage.decor)));
      w.rotation.x = -Math.PI / 2; w.rotation.z = Math.atan2(bx - ax, bz - az) + Math.PI; w.userData.rio = { ax, az, bx, bz, ancho: r.ancho, hielo: !!r.banda?.helado }; // MC13: el agua se asienta al nivel de las orillas (no al fondo del cauce)
      w.position.set((ax + bx) / 2, r.banda?.helado ? 0.05 : 0.03, (az + bz) / 2); g.add(w);
      if (ria) { const oeste = ax < bx ? [ax, az, (bx - ax) / len, (bz - az) / len] : [bx, bz, (ax - bx) / len, (az - bz) / len], L = 60, m = new THREE.Mesh(new THREE.PlaneGeometry(r.ancho * 1.5, L, 1, 4), materialAgua(...AGUA_COLOR(this.stage.decor))); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(bx - ax, bz - az) + Math.PI; m.userData.rio = { ax: oeste[0], az: oeste[1], bx: oeste[0] + oeste[2] * L, bz: oeste[3] * L + oeste[1], ancho: r.ancho * 1.5 }; m.position.set(oeste[0] + oeste[2] * L / 2, 0.035, oeste[1] + oeste[3] * L / 2); g.add(m); }
      for (const gr of r.banda?.grietas || []) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r.ancho, gr.ancho), materialAgua(0x1c5f9a, { claro: 0x5ab0e0 })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(r.bx - r.ax, r.bz - r.az) + Math.PI; m.position.set(r.banda.cx + r.banda.dx * gr.u, 0.07, r.banda.cz + r.banda.dz * gr.u); g.add(m); }
    }
    if (this.sinCamino) { const v = buildVados(this); if (v) g.add(v); } // N1o: pisaderas y espuma en los vados
    return g;
  }
}

