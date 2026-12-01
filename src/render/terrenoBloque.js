// M1d: terreno 3D del mapa abierto por trozos (spec docs/specs/mapa-abierto.md §6). Altura de `track.relieve`
// (rejilla de 4 u: los vértices cercanos caen justo en sus nodos, así lo que se ve coincide con la física).
// Estilo bloque: cada celda de un solo tono (4 tonos escalonados, sin degradado), roca en pendiente, tierra en hondonadas.
// LOD por trozo (THREE.LOD): 4 u de paso cerca, 20 u lejos; faldón vertical en el borde para tapar grietas entre niveles.
import * as THREE from 'three';
import { CELDA } from '../race/relieve.js';
import { materialSuelo, pinoGeo } from './escenarioBloque.js';

export const TROZO = 200, LOD_LEJOS = 300;
const TONOS = [0.86, 0.94, 1.02, 1.1];
const ROCA = { desierto: 0xa86a44, invierno: 0x9aa4ae, montana: 0x80848c }, TIERRA = 0x8a6a40, NIEVE = 0xf2f6fa;
const hash = (i, j) => { let h = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, z, c) { const fx = x / c, fz = z / c, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; }

// Color de una celda como factor sobre el color base del suelo (la textura pixelada ya lleva `stage.suelo`).
function colorCelda(stage, base, x, z, h, pend, out) {
  let objetivo = null;
  if (pend > 0.7) objetivo = ROCA[stage.decor] ?? 0x8a8070;
  else if ((stage.decor === 'montana' || stage.decor === 'invierno') && h > 12) objetivo = NIEVE;
  else if (h < -2) objetivo = TIERRA;
  const k = TONOS[Math.min(3, Math.floor((0.7 * ruido(x, z, 36) + 0.3 * hash(Math.floor(x / 8), Math.floor(z / 8))) * 4))];
  if (objetivo === null) return out.setRGB(k, k, k);
  const c = new THREE.Color(objetivo);
  return out.setRGB(k * c.r / Math.max(0.03, base.r), k * c.g / Math.max(0.03, base.g), k * c.b / Math.max(0.03, base.b));
}

// Malla de un trozo con paso `paso` (non-indexed: cada celda lleva su color y su normal plana).
function geoTrozo(stage, base, R, x0, z0, paso, cx, cz) {
  const n = Math.round(TROZO / paso), pos = [], col = [], uv = [], c = new THREE.Color();
  const H = (x, z) => R.altura(x, z);
  const quad = (ax, az, bx, bz, ha, hb, hc, hd, color) => { // a(x0,z0) b(x1,z0) c(x1,z1) d(x0,z1)
    const v = [[ax, ha, az], [ax, hd, bz], [bx, hb, az], [bx, hb, az], [ax, hd, bz], [bx, hc, bz]];
    for (const [x, y, z] of v) { pos.push(x - cx, y, z - cz); col.push(color.r, color.g, color.b); uv.push(x / 8, z / 8); }
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const ax = x0 + i * paso, az = z0 + j * paso, bx = ax + paso, bz = az + paso;
    const ha = H(ax, az), hb = H(bx, az), hc = H(bx, bz), hd = H(ax, bz);
    const pend = Math.max(Math.abs(ha - hc), Math.abs(hb - hd)) / (paso * 1.414), hm = (ha + hb + hc + hd) / 4;
    colorCelda(stage, base, ax + paso / 2, az + paso / 2, hm, paso > CELDA ? pend * 1.3 : pend, c);
    quad(ax, az, bx, bz, ha, hb, hc, hd, c);
  }
  // Faldón: borde bajado 6 u (las dos caras) para que no se vea el cielo entre trozos de distinto nivel.
  c.setRGB(0.7, 0.7, 0.7);
  const faldon = (x1, z1, x2, z2) => { const h1 = H(x1, z1), h2 = H(x2, z2);
    const v = [[x1, h1, z1], [x2, h2, z2], [x1, h1 - 6, z1], [x2, h2, z2], [x2, h2 - 6, z2], [x1, h1 - 6, z1]];
    for (const t of [v, [v[0], v[2], v[1], v[3], v[5], v[4]]]) for (const [x, y, z] of t) { pos.push(x - cx, y, z - cz); col.push(c.r, c.g, c.b); uv.push(x / 8, z / 8); } };
  for (let i = 0; i < n; i++) { const a = x0 + i * paso, b = a + paso; faldon(a, z0, b, z0); faldon(a, z0 + TROZO, b, z0 + TROZO); }
  for (let j = 0; j < n; j++) { const a = z0 + j * paso, b = a + paso; faldon(x0, a, x0, b); faldon(x0 + TROZO, a, x0 + TROZO, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

export function buildTerreno(stage, track, R) {
  const grupo = new THREE.Group(), L = track.limites, base = new THREE.Color(stage.suelo);
  const mat = materialSuelo(stage, 8); mat.vertexColors = true; mat.needsUpdate = true; // textura con repetición 1 por UV (uv = mundo / 8)
  const nx = Math.ceil((L.xMax - L.xMin) / TROZO), nz = Math.ceil((L.zMax - L.zMin) / TROZO);
  for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
    const x0 = L.xMin + a * TROZO, z0 = L.zMin + b * TROZO, cx = x0 + TROZO / 2, cz = z0 + TROZO / 2;
    const lod = new THREE.LOD(); lod.position.set(cx, 0, cz);
    lod.addLevel(new THREE.Mesh(geoTrozo(stage, base, R, x0, z0, CELDA, cx, cz), mat), 0);
    lod.addLevel(new THREE.Mesh(geoTrozo(stage, base, R, x0, z0, CELDA * 5, cx, cz), mat), LOD_LEJOS);
    grupo.add(lod);
  }
  grupo.userData.trozos = nx * nz;
  return grupo;
}

// M1g: caras de roca de bloques en los muros del relieve (acantilados y paredes del embudo; celdas `muro` con pendiente):
// una caja por celda de 4 u desde debajo del suelo hasta el punto más alto de la celda (escalones tipo bloque), con estratos
// horizontales de 3 tonos de roca. Un solo InstancedMesh (1 draw call). Devuelve null si no hay celdas empinadas.
export const PEND_CARA = 0.3, MAX_CARAS = 6000;
export function buildCaras(stage, track, R) {
  const L = track.limites, celdas = [], arboles = [], bosque = !!stage.embudo && ['llanura', 'pantano'].includes(stage.decor); // M3d: en llanura/pantano las paredes del embudo son bosque
  const roca = new THREE.Color(stage.decor === 'playa' ? new THREE.Color(stage.suelo).multiplyScalar(0.85) : ROCA[stage.decor] ?? 0x8a8070);
  for (let z = L.zMin; z < L.zMax - CELDA; z += CELDA) for (let x = L.xMin; x < L.xMax - CELDA; x += CELDA) {
    const hs = [R.altura(x, z), R.altura(x + CELDA, z), R.altura(x, z + CELDA), R.altura(x + CELDA, z + CELDA)];
    const lo = Math.min(...hs), hi = Math.max(...hs);
    if (bosque && R.muro(x + CELDA / 2, z + CELDA / 2)) {
      const rs = track.restante(x, z, 0, true);
      if (rs.i >= stage.embudo.desde * (track.pts.length - 1)) { // franja de 50 u de pared, ~1 árbol cada 3 celdas, máx. 1000 (presupuesto de triángulos)
        if (rs.dist < stage.embudo.ancho / 2 + 50 && hash(Math.round(x), Math.round(z)) < 0.33 && arboles.length < 1000) arboles.push([x + CELDA / 2, z + CELDA / 2, hs[0]]);
        continue;
      }
    }
    if ((hi - lo) / CELDA > PEND_CARA && R.muro(x + CELDA / 2, z + CELDA / 2) && celdas.length < MAX_CARAS) celdas.push([x + CELDA / 2, z + CELDA / 2, lo, hi]); // solo muros: no tapan cuestas por las que se puede subir
  }
  if (!celdas.length && !arboles.length) return null;
  const bosqueIm = arboles.length ? (() => {
    const t = new THREE.InstancedMesh(pinoGeo(stage.decor === 'pantano' ? 0x2f5a30 : 0x1f6a3a), new THREE.MeshLambertMaterial({ vertexColors: true }), arboles.length), mm = new THREE.Matrix4();
    arboles.forEach(([x, z, y], i) => { const k = 1.2 + hash(Math.round(x), Math.round(z)) * 0.6; mm.makeScale(k, k, k); mm.setPosition(x, y, z); t.setMatrixAt(i, mm); });
    t.userData.arboles = arboles.length; t.computeBoundingSphere(); return t;
  })() : null;
  if (!celdas.length) return bosqueIm;
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), celdas.length);
  const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), p = new THREE.Vector3(), e = new THREE.Vector3();
  celdas.forEach(([x, z, lo, hi], i) => {
    const r = hash(Math.round(x), Math.round(z)), top = hi + r * 0.25, bot = lo - 1.5, w = CELDA * (1.02 + r * 0.16);
    m.compose(p.set(x, (top + bot) / 2, z), q, e.set(w, top - bot, w)); im.setMatrixAt(i, m);
    const estrato = [0.82, 1, 0.9][((Math.floor(hi / 3) % 3) + 3) % 3] * (0.94 + 0.12 * hash(Math.round(z), Math.round(x)));
    im.setColorAt(i, c.copy(roca).multiplyScalar(estrato));
  });
  im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.caras = celdas.length;
  if (bosqueIm) im.add(bosqueIm);
  return im;
}

// Coloca a la altura del suelo lo que se construyó sobre y = 0 (hijos directos de `grupo`, en coordenadas de mundo).
// InstancedMesh: cada instancia sube; mallas planas (alto < 0.5: cinta, ríos, pozos): se pliegan vértice a vértice; resto: se trasladan.
const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _inv = new THREE.Matrix4();
// Altura mínima del suelo en el centro y 4 puntos del borde de una huella de radio r (objetos grandes no flotan por el lado bajo).
function alturaHuella(R, x, z, r) {
  let h = R.altura(x, z);
  if (r > 3) for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) h = Math.min(h, R.altura(x + dx, z + dz));
  return r > 3 ? h - 0.3 : h;
}
export function asentar(grupo, R, dy = 0.1, ocultarEnMuro = false) {
  grupo.updateMatrixWorld(true);
  for (const o of grupo.children) {
    if (o.isInstancedMesh) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox, hx = Math.max(bb.max.x, -bb.min.x), hz = Math.max(bb.max.z, -bb.min.z);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, _m); _v.setFromMatrixPosition(_m);
        const e = _m.elements, sx = Math.hypot(e[0], e[1], e[2]), sz = Math.hypot(e[8], e[9], e[10]), r = Math.max(hx * sx, hz * sz);
        if (ocultarEnMuro && r > 3 && R.muro && R.muro(_v.x, _v.z)) { for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) e[k] = 0; }
        else e[13] += alturaHuella(R, _v.x, _v.z, r);
        o.setMatrixAt(i, _m);
      }
      o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); continue;
    }
    if (o.isMesh && o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox, plano = (o.rotation.x !== 0 ? bb.max.z - bb.min.z : bb.max.y - bb.min.y) < 0.5;
      if (plano) { // pliega la malla al relieve
        const p = o.geometry.attributes.position, mw = o.matrixWorld; _inv.copy(mw).invert();
        for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(mw); _v.y += R.altura(_v.x, _v.z) + dy; _v.applyMatrix4(_inv); p.setXYZ(i, _v.x, _v.y, _v.z); }
        p.needsUpdate = true; o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); continue;
      }
    }
    o.getWorldPosition(_v);
    let r = 0;
    if (o.isMesh && o.geometry?.boundingBox) { const bb = o.geometry.boundingBox; r = Math.max(bb.max.x, -bb.min.x) * Math.abs(o.scale.x), r = Math.max(r, Math.max(bb.max.z, -bb.min.z) * Math.abs(o.scale.z)); }
    o.position.y += alturaHuella(R, _v.x, _v.z, r);
  }
}

// QA-134: puentes de tablas con barandillas y postes (horneados en 3 mallas por puente). Los tableros están a PUENTE_ALTO sobre y = 0 (R.altura ya los pone ahí).
export function buildPuentes(puentes) {
  const g = new THREE.Group(), tabla = new THREE.MeshLambertMaterial({ color: 0x8a6a40 }), viga = new THREE.MeshLambertMaterial({ color: 0x5a3a20 });
  for (const b of puentes || []) {
    const rot = Math.atan2(b.tx, b.tz), add = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = rot; g.add(m); };
    const loc = (u, v, y) => [b.x + b.tx * u - b.tz * v, y, b.z + b.tz * u + b.tx * v]; // u a lo largo (tangente), v transversal
    const P = (w, h, d, mat, u, v, y) => add(w, h, d, mat, ...loc(u, v, y));
    P(b.ancho, 0.3, b.largo, tabla, 0, 0, 0.45); // tablero: cara superior a 0.6
    for (const v of [-b.ancho / 2 + 0.15, b.ancho / 2 - 0.15]) { P(0.25, 0.25, b.largo, viga, 0, v, 1.5); for (let u = -b.largo / 2 + 1; u <= b.largo / 2; u += 4) P(0.35, 1.2, 0.35, viga, u, v, 1.2); }
    for (const u of [-b.largo / 2 + 2, 0, b.largo / 2 - 2]) P(b.ancho + 0.4, 0.2, 0.6, viga, u, 0, -0.2); // vigas bajo el tablero
  }
  return g;
}
