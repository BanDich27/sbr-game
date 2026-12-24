// PRADERA: matas, flores, piedrecitas y juncos alrededor del jugador, con viento. Una rejilla que se recicla: solo se recolocan las filas
// que entran al avanzar (coste por fotograma casi nulo) y todo se dibuja en 2-3 llamadas. Da escala, vida y sensación de velocidad.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';
const hash = (i, j, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const hoja = (n, alto, ancho, c1, c2, abre = 0.45) => { // n hojas en abanico, punta más clara
  const pos = [], col = [], nor = [], a = new THREE.Color(c1), b = new THREE.Color(c2);
  for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2 + (i % 2) * 0.5, h = alto * (0.7 + 0.3 * ((i * 7) % 5) / 4), dx = Math.cos(g), dz = Math.sin(g), px = -dz * ancho / 2, pz = dx * ancho / 2, ox = dx * 0.08, oz = dz * 0.08;
    pos.push(ox - px, 0, oz - pz, ox + px, 0, oz + pz, ox + dx * abre * h, h, oz + dz * abre * h); for (const q of [a, a, b]) col.push(q.r, q.g, q.b); for (let k = 0; k < 3; k++) nor.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
};
const flor = (petalo, centro = 0xffe070) => hornear([[0.07, 0.62, 0.07, 0x5a9a3a, 0, 0.31, 0], [0.42, 0.1, 0.16, petalo, 0, 0.64, 0], [0.16, 0.1, 0.42, petalo, 0, 0.65, 0], [0.16, 0.14, 0.16, centro, 0, 0.68, 0], [0.05, 0.4, 0.05, 0x5a9a3a, 0.28, 0.2, 0.2], [0.26, 0.08, 0.26, petalo, 0.28, 0.42, 0.2]]);
const piedra = c => hornear([[0.5, 0.26, 0.4, c, 0, 0.1, 0, 0.4], [0.26, 0.18, 0.24, c, 0.36, 0.06, 0.2, 1]]);
// capas por bioma: { g: geometría, d: densidad 0..1, s: [escala mín, máx], v: viento }
const CAPAS = {
  playa: () => [{ g: hoja(7, 0.8, 0.13, 0x9a9a50, 0xd8d08a), d: 0.3, s: [0.7, 1.3], v: 1 }, { g: piedra(0xf2e2c8), d: 0.14, s: [0.4, 0.9], v: 0 }],
  desierto: () => [{ g: hoja(8, 0.75, 0.1, 0x9a7a3a, 0xe0c070, 0.8), d: 0.24, s: [0.7, 1.5], v: 0.7 }, { g: piedra(0xb06238), d: 0.3, s: [0.5, 1.6], v: 0 }],
  montana: () => [{ g: hoja(7, 0.68, 0.13, 0x3f7a34, 0x9ccc5a), d: 0.72, s: [0.7, 1.4], v: 1 }, { g: flor(0xffffff), d: 0.1, s: [0.8, 1.2], v: 0.6 }, { g: flor(0x9a7af0), d: 0.08, s: [0.8, 1.2], v: 0.6 }],
  llanura: () => [{ g: hoja(8, 0.78, 0.13, 0x6a9a34, 0xd8e070), d: 0.82, s: [0.7, 1.5], v: 1.2 }, { g: flor(0xffd23a, 0xa86a20), d: 0.13, s: [0.8, 1.3], v: 0.8 }, { g: flor(0xf06a5a), d: 0.07, s: [0.8, 1.2], v: 0.8 }],
  pantano: () => [{ g: hoja(8, 0.9, 0.12, 0x3a5a2a, 0x9ab84a, 0.3), d: 0.66, s: [0.7, 1.5], v: 0.7 }, { g: hornear([[0.05, 1.7, 0.05, 0x6a8a3a, 0, 0.85, 0], [0.16, 0.42, 0.16, 0x6a3f22, 0, 1.6, 0], [0.05, 1.3, 0.05, 0x7a9a40, 0.25, 0.65, 0.1]]), d: 0.12, s: [0.8, 1.3], v: 0.6 }],
  invierno: () => [{ g: hoja(5, 0.7, 0.09, 0xa89878, 0xe8ecf0), d: 0.2, s: [0.6, 1.2], v: 0.8 }, { g: hornear([[0.8, 0.3, 0.7, 0xffffff, 0, 0.08, 0, 0.3], [0.45, 0.26, 0.4, 0xeaf2fb, 0.35, 0.05, 0.25, 0.9]]), d: 0.24, s: [0.6, 1.7], v: 0 }],
  ciudad: () => [{ g: hoja(7, 0.8, 0.13, 0x5a8a3a, 0xb0c860), d: 0.6, s: [0.7, 1.3], v: 1, zMax: 0.13 }, { g: flor(0xffffff), d: 0.1, s: [0.8, 1.1], v: 0.6, zMax: 0.13 }],
};
export class Pradera {
  constructor(scene, stage, track, { lado = 46, paso = 2.7 } = {}) {
    this.R = track.relieve; this.stage = stage; this.track = track; this.lado = lado; this.paso = paso; this.uT = { value: 0 }; this.uP = { value: new THREE.Vector3() }; this.uC = { value: new THREE.Vector3() }; this.grupo = new THREE.Group(); scene.add(this.grupo);
    this.capas = (CAPAS[stage.decor] || CAPAS.llanura)().map((c, k) => { // las capas ralas y con muchos triángulos (flores, piedras) usan una rejilla más ancha: mismo aspecto con la sexta parte de instancias
      const f = c.d < 0.35 ? 2.4 : 1; c.lado = Math.round(lado / f); c.paso = paso * f; c.d = Math.min(0.95, c.d * f * f * 0.8); c.i0 = null;
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      mat.onBeforeCompile = s => { s.uniforms.uT = this.uT; s.uniforms.uP = this.uP; s.uniforms.uC = this.uC; // viento + las matas se apartan al pasar el caballo + crecen al acercarse (sin aparecer de golpe)
        s.vertexShader = 'uniform float uT; uniform vec3 uP, uC;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 iw = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float alt = transformed.y; float dd = distance(iw.xz, uP.xz);
          transformed *= 1.0 - smoothstep(${(lado * paso * 0.36).toFixed(1)}, ${(lado * paso * 0.48).toFixed(1)}, distance(iw.xz, uC.xz));
          transformed *= smoothstep(3.0, 9.0, distance(iw.xz, cameraPosition.xz)); // nada de matas gigantes pegadas a la cámara
          transformed.x += sin(uT * 2.1 + iw.x * 0.35 + iw.z * 0.22) * 0.16 * alt * ${c.v.toFixed(2)}; vec2 ap = iw.xz - uP.xz; float em = (1.0 - smoothstep(0.6, 2.6, dd)) * 0.7 * ${c.v > 0 ? '1.0' : '0.0'}; transformed.xz += normalize(ap + 0.001) * em * alt; transformed.y *= 1.0 - em * 0.6;`); };
      const im = new THREE.InstancedMesh(c.g, mat, c.lado * c.lado); im.frustumCulled = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.grupo.add(im); return { ...c, im, k };
    });
    this.o = new THREE.Object3D();
  }
  celda(c, i, j) {
    const n = c.lado, p = c.paso, idx = (((i % n) + n) % n) * n + (((j % n) + n) % n), o = this.o, R = this.R, L = this.track.limites;
    const h1 = hash(i, j, 11 + c.k * 7), h2 = hash(i, j, 3 + c.k * 5), h3 = hash(i, j, 23 + c.k), x = (i + 0.15 + h2 * 0.7) * p, z = (j + 0.15 + h3 * 0.7) * p, manchas = 0.55 + 0.9 * hash(Math.floor(x / 13), Math.floor(z / 13), 5 + c.k); // manchas: ni uniforme ni ruido puro
    let ok = h1 < c.d * manchas && (c.zMax === undefined || z < c.zMax * this.stage.largo) && x > L.xMin && x < L.xMax && z > L.zMin && z < L.zMax; let y = 0;
    if (ok && R) { y = R.altura(x, z); if (R.muro(x, z) || (y < -0.55 && this.stage.decor === 'pantano')) ok = false; else for (const b of this.track.bandas || []) if (b.tipo === 'rio' || b.tipo === 'barranco') { const v = (x - b.cx) * b.nx + (z - b.cz) * b.nz; if (Math.abs(v) < (b.ancho || 20) / 2 + 2.5) { ok = false; break; } } }
    const e = ok ? c.s[0] + h3 * (c.s[1] - c.s[0]) : 0; o.position.set(x, y - 0.03, z); o.rotation.set(0, h2 * 6.28, 0); o.scale.setScalar(e); o.updateMatrix(); c.im.setMatrixAt(idx, o.matrix);
  }
  update(t, x, y, z, foco) {
    this.uT.value = t; this.uC.value.set(x, y, z); this.uP.value.set(foco?.x ?? x, y, foco?.z ?? z); if (!this.grupo.visible) return;
    for (const c of this.capas) {
      const n = c.lado, i0 = Math.floor(x / c.paso) - (n >> 1), j0 = Math.floor(z / c.paso) - (n >> 1); if (i0 === c.i0 && j0 === c.j0) continue;
      const todo = c.i0 === null || Math.abs(i0 - c.i0) >= n || Math.abs(j0 - c.j0) >= n;
      for (let i = i0; i < i0 + n; i++) { const nuevaI = todo || i < c.i0 || i >= c.i0 + n; for (let j = j0; j < j0 + n; j++) if (nuevaI || j < c.j0 || j >= c.j0 + n) this.celda(c, i, j); }
      c.i0 = i0; c.j0 = j0; c.im.instanceMatrix.needsUpdate = true;
    }
  }
}
