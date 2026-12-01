// N1o: assets de las etapas sin camino en estilo bloque (spec docs/specs/sin-camino.md §4). Todo horneado con color por vértice:
// puentes (1 malla para todos), vados (1 InstancedMesh), banderas de salida y banderines de sprint (1 InstancedMesh por línea).
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';

const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const TABLA = [0x8a6a40, 0x9a7848, 0x7a5c36], VIGA = 0x5a3a20, CUERDA = 0xc8b07a, PIEDRA = 0x6a6258;
const hash = (a, b) => { let h = Math.imul(Math.round(a * 7) ^ 0x9e3779b9, 374761393) + Math.imul(Math.round(b * 13), 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// Puentes largos de tablas: tablero de tablas sueltas, largueros, barandillas con postes, torres en los extremos con cuerdas
// colgantes, y pilares de madera arriostrados hasta el fondo (`hondo` = profundidad bajo y = 0). Todo en UNA malla.
export function buildPuentes(puentes) {
  const p = [];
  for (const b of puentes || []) {
    const rot = Math.atan2(b.tx, b.tz), hondo = b.hondo ?? 1.5, L = b.largo, W = b.ancho;
    const P = (w, h, d, c, u, v, y) => p.push([w, h, d, c, b.x + b.tx * u - b.tz * v, y, b.z + b.tz * u + b.tx * v, rot]);
    const G = (g, c, u, v, y) => p.push({ g: g.rotateY(rot), c, p: [b.x + b.tx * u - b.tz * v, y, b.z + b.tz * u + b.tx * v] });
    const n = Math.round(L / 0.9);
    for (let i = 0; i < n; i++) { const u = -L / 2 + (i + 0.5) * L / n; P(W + (hash(u, b.x) - 0.5) * 0.5, 0.22, L / n - 0.05, TABLA[i % 3], u, (hash(b.z, u) - 0.5) * 0.2, 0.57); } // tablas (cara a 0.68, sobre el relieve a 0.6)
    for (const v of [-W / 2 + 0.6, 0, W / 2 - 0.6]) P(0.4, 0.35, L, VIGA, 0, v, 0.2); // largueros bajo las tablas
    for (const s of [-1, 1]) {
      const v = s * (W / 2 - 0.15);
      P(0.22, 0.22, L, VIGA, 0, v, 1.7); P(0.18, 0.18, L, VIGA, 0, v, 1.1); // pasamanos y travesaño
      for (let u = -L / 2 + 1; u <= L / 2 - 0.5; u += 3) P(0.32, 1.4, 0.32, VIGA, u, v, 1.2);
      for (const e of [-1, 1]) { // torres de los extremos (más altas) y cuerda colgante hasta el centro
        const ue = e * (L / 2 - 0.4); P(0.6, 4.2, 0.6, VIGA, ue, v, 2.6); P(0.8, 0.3, 0.8, 0x3a2414, ue, v, 4.8);
        const K = 6; for (let k = 0; k < K; k++) { // catenaria en tramos rectos: de lo alto de la torre (4.6) a 1.8 en el centro
          const a = k / K, c = (k + 1) / K, ua = ue * (1 - a), uc = ue * (1 - c), ya = 1.8 + 2.8 * (1 - a) ** 2, yc = 1.8 + 2.8 * (1 - c) ** 2;
          const du = uc - ua, dy = (yc - ya) * Math.sign(du || 1), lg = Math.hypot(du, dy);
          G(new THREE.BoxGeometry(0.12, 0.12, lg).rotateX(-Math.atan2(dy, Math.abs(du))), CUERDA, (ua + uc) / 2, v, (ya + yc) / 2);
        }
      }
    }
    if (hondo > 3) { // pilares hasta el fondo con aspas (cada 6 u, dentro del tajo)
      const span = Math.max(0, L / 2 - 6);
      for (let u = -span; u <= span + 0.01; u += 6) {
        for (const s of [-1, 1]) P(0.7, hondo + 0.4, 0.7, VIGA, u, s * (W / 2 - 1), -hondo / 2 + 0.2);
        for (let y = -2.5; y > -hondo + 1; y -= 4) P(W - 1.4, 0.3, 0.3, VIGA, u, 0, y);
        for (const [y, sg] of [[-hondo * 0.35, 1], [-hondo * 0.75, -1]]) G(new THREE.BoxGeometry(Math.hypot(W - 2, 3), 0.22, 0.22).rotateZ(sg * Math.atan2(3, W - 2)), 0x6a4a2a, u, 0, y); // aspas
      }
    } else for (const u of [-L / 2 + 2, 0, L / 2 - 2]) P(W + 0.4, 0.2, 0.6, VIGA, u, 0, -0.2); // río: vigas bajo el tablero
  }
  if (!p.length) return new THREE.Group();
  const m = new THREE.Mesh(hornear(p), MAT); m.castShadow = true; m.receiveShadow = true; m.name = 'puentes'; return m;
}

// Vados: piedras planas en hilera de orilla a orilla (pisaderas) y espuma blanca aguas abajo. 1 InstancedMesh (color por instancia).
export function buildVados(track) {
  const items = [];
  for (const b of track.bandas || []) if (b.tipo === 'rio') for (const h of b.huecos) if (h.tipo === 'vado') {
    const at = (u, v) => [b.cx + b.dx * u + b.nx * v, b.cz + b.dz * u + b.nz * v], hw = (b.ancho || 16) / 2;
    for (let u = h.u - h.ancho / 2 + 1.5; u <= h.u + h.ancho / 2 - 1.5; u += 2.6) for (let v = -hw + 1; v <= hw - 1; v += 2.4) {
      const r = hash(u, v); if (r < 0.25) continue;
      const [x, z] = at(u + (r - 0.5) * 1.2, v + (hash(v, u) - 0.5) * 1);
      items.push({ x, z, y: 1.68, sx: 1.4 + r * 0.9, sy: 0.35, sz: 1.1 + hash(v, u) * 0.8, g: r * 3, c: r > 0.7 ? 0x8a8278 : PIEDRA });
    }
    for (let u = h.u - h.ancho / 2; u <= h.u + h.ancho / 2; u += 1.8) for (const s of [-1, 1]) { // espuma en los bordes del vado (cambio de corriente)
      const [x, z] = at(u, s * (hw - 0.6 - hash(u, s) * 1.5)); items.push({ x, z, y: 1.72, sx: 1.2 + hash(s, u), sy: 0.08, sz: 0.5, g: Math.atan2(b.dx, b.dz), c: 0xf4f8fc });
    }
  }
  if (!items.length) return null;
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), items.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pp = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  items.forEach((it, i) => { m.compose(pp.set(it.x, it.y - 1.5, it.z), q.setFromEuler(e.set(0, it.g, 0)), s.set(it.sx, it.sy, it.sz)); im.setMatrixAt(i, m); im.setColorAt(i, c.setHex(it.c)); });
  im.name = 'vados'; return im;
}

// Mástil con bandera (origen en el suelo). tipo 'salida': bandera a cuadros; 'sprint': banderín triangular amarillo y rojo.
const _geo = {};
function mastilGeo(tipo) {
  if (_geo[tipo]) return _geo[tipo];
  const p = [[0.5, 0.3, 0.5, 0x3a3a40, 0, 0.15, 0]];
  for (let i = 0; i < 5; i++) p.push([0.22, 1, 0.22, i % 2 ? 0xf0f0f0 : (tipo === 'sprint' ? 0xe02030 : 0x1e3a8a), 0, 0.3 + i + 0.5, 0]);
  p.push([0.34, 0.2, 0.34, 0xffd800, 0, 5.4, 0]);
  if (tipo === 'sprint') { const tri = new THREE.ConeGeometry(0.9, 2.4, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.12); p.push({ g: tri, c: 0xffd800, p: [1.3, 4.6, 0] }, [2.0, 0.18, 0.1, 0xe02030, 1.1, 4.0, 0]); }
  else for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) p.push([0.5, 0.5, 0.06, (a + b) % 2 ? 0x111111 : 0xffffff, 0.36 + a * 0.5, 5.0 - b * 0.5, 0]);
  return (_geo[tipo] = hornear(p));
}
// Línea de mástiles de lado a lado (x de -ancho/2 a ancho/2, cada `paso` u) a z = 0 en local; deja libre |x| < hueco (arco/puerta).
// `alt(x, z)` opcional: altura del suelo (si no, se asienta después con `asentar`).
export function lineaBanderas(tipo, ancho, paso = 16, hueco = 0, alt = null, z0 = 0) {
  const xs = []; for (let x = -ancho / 2 + 2; x <= ancho / 2 - 2; x += paso) if (Math.abs(x) >= hueco && !(alt && alt(x, z0) < -1)) xs.push(x); // ni dentro de un tajo o lecho
  const im = new THREE.InstancedMesh(mastilGeo(tipo), MAT, xs.length), m = new THREE.Matrix4();
  xs.forEach((x, i) => { m.makeRotationY(i % 2 ? 0.25 : -0.25); m.setPosition(x, alt ? alt(x, z0) : 0, z0); im.setMatrixAt(i, m); });
  im.frustumCulled = false; im.name = 'banderas-' + tipo; return im;
}
