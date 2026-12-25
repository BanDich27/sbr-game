// M1d: terreno 3D del mapa abierto por trozos (spec docs/specs/mapa-abierto.md §6). Altura de `track.relieve`
// (rejilla de 4 u: los vértices cercanos caen justo en sus nodos, así lo que se ve coincide con la física).
// MC6: color por vértice con mezclas suaves (antes: cada celda de un solo tono escalonado).
// LOD por trozo (THREE.LOD): 4 u de paso cerca, 20 u lejos; faldón vertical en el borde para tapar grietas entre niveles.
import * as THREE from 'three';
import { CELDA } from '../race/relieve.js';
import { materialSuelo, pinoGeo } from './escenarioBloque.js';

export const TROZO = 200, LOD_LEJOS = 300;
const ROCA = { desierto: 0xa86a44, invierno: 0x9aa4ae, montana: 0xa09080, llanura: 0xa08a6a, pantano: 0x7a7058 }, TIERRA = 0x8a6a40, NIEVE = 0xf2f6fa;
const hash = (i, j) => { let h = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// MC6: color por VÉRTICE (se interpola entre celdas: sin escalones de 8 u) como factor sobre el color base del suelo (la textura
// pixelada ya lleva `stage.suelo`). Mezclas suaves con borde irregular por ruido: roca por pendiente, nieve por altura,
// hondonadas algo más oscuras (sin manchas de tierra; en invierno sigue la nieve: nada de manchas marrones sobre nieve).
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ruidoS = (x, z, c) => { const fx = x / c, fz = z / c, i = Math.floor(fx), j = Math.floor(fz), u = sm(0, 1, fx - i), v = sm(0, 1, fz - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const _o = new THREE.Color();
function mezcla(out, base, k, hex, w) { if (w <= 0) return; _o.set(hex); out.r += (k * _o.r / Math.max(0.03, base.r) - out.r) * w; out.g += (k * _o.g / Math.max(0.03, base.g) - out.g) * w; out.b += (k * _o.b / Math.max(0.03, base.b) - out.b) * w; }
export function colorVertice(stage, base, x, z, h, pend, out) {
  const n1 = ruidoS(x, z, 36), n2 = ruidoS(x + 517, z - 211, 11), k = 0.88 + 0.16 * n1 + 0.08 * n2;
  out.setRGB(k, k, k);
  const d = stage.decor;
  const hond = sm(-1.0, -3.2, h + (n2 - 0.5) * 1.6); // hondonadas y fondos de barranco
  if (d === 'playa') { const W = (stage.anchoMapa || 440) / 2; const lado = (x + W) / (2 * W), v = 0.92 * sm(0.52, 0.6, n1 * 0.75 + n2 * 0.1 + lado * 0.34 - 0.06); mezcla(out, base, k, 0xa6c455, v); mezcla(out, base, k, 0xd9a860, 0.5 * (1 - v) * sm(0.45, 0.2, n2)); } // MC-E1: arena dorada con calvas de hierba viva, más cuanto más lejos del mar
  else if (d === 'pantano') { const w = 0.8 * sm(0.46, 0.66, n1); mezcla(out, base, k, 0x4f7f3a, 0.7 * sm(0.42, 0.2, n1)); mezcla(out, base, k, 0x7a6236, w * sm(0.25, 0.6, n2)); } // MC-E5: manchas de musgo y de fango (no pradera uniforme)
  else if (d === 'ciudad' && stage.largo) { const w = 0.9 * (1 - sm(0.17, 0.235, z / stage.largo + (n1 - 0.5) * 0.04)); mezcla(out, base, k, 0x7f9450, w); mezcla(out, base, k, 0x8a7a52, w * 0.6 * sm(0.4, 0.8, n1)); } // MC-E7: afueras de hierba y tierra (t < 0.3) → adoquín gris de la ciudad
  if (d !== 'invierno' && hond > 0) { const f = 1 - 0.16 * hond; out.r *= f; out.g *= f * 1.02; out.b *= f; }
  mezcla(out, base, k, ROCA[d] ?? 0x8a8070, d === 'montana' ? sm(0.62, 1.0, pend + (n1 - 0.5) * 0.25) : sm(0.45, 0.9, pend + (n1 - 0.5) * 0.25)); // en montaña las laderas del relieve (amp 22) siguen verdes
  if (d === 'invierno') mezcla(out, base, k, NIEVE, sm(9, 15, h + (n1 - 0.5) * 6)); // N3i: en montaña los puertos (alto ≤ 16) no salen nevados
  else if (d === 'montana') mezcla(out, base, k, NIEVE, sm(26, 32, h + (n1 - 0.5) * 6) * (1 - sm(0.9, 1.3, pend)));
  return out;
}

// Malla de un trozo con paso `paso` (non-indexed: normal plana por celda, color por vértice).
function geoTrozo(stage, base, R, x0, z0, paso, cx, cz) {
  const n = Math.round(TROZO / paso), pos = [], col = [], uv = [], c = new THREE.Color();
  const hp = paso / 2, H = paso <= CELDA ? (x, z) => R.altura(x, z) : (x, z) => { // MC12: en el LOD lejano los valles poco profundos (ríos, lecho a −1.5) se conservan: el nodo toma la altura mínima de su entorno, si no el agua queda tapada
    const h = R.altura(x, z); let m = h; for (const [dx, dz] of [[hp, 0], [-hp, 0], [0, hp], [0, -hp]]) m = Math.min(m, R.altura(x + dx, z + dz));
    return m < h - 0.6 && h - m < 2.2 && h < 1.5 ? m : h; }, e = Math.max(2, paso / 2), cols = new Float32Array((n + 1) * (n + 1) * 3);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { // color de cada nodo una sola vez
    const x = x0 + i * paso, z = z0 + j * paso, pend = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e);
    colorVertice(stage, base, x, z, H(x, z), paso > CELDA ? pend * 1.3 : pend, c); const q = (j * (n + 1) + i) * 3; cols[q] = c.r; cols[q + 1] = c.g; cols[q + 2] = c.b;
  }
  const quad = (i, j, ax, az, bx, bz, ha, hb, hc, hd) => { // a(x0,z0) b(x1,z0) c(x1,z1) d(x0,z1)
    const v = [[ax, ha, az, i, j], [ax, hd, bz, i, j + 1], [bx, hb, az, i + 1, j], [bx, hb, az, i + 1, j], [ax, hd, bz, i, j + 1], [bx, hc, bz, i + 1, j + 1]];
    for (const [x, y, z, a, b] of v) { const q = (b * (n + 1) + a) * 3; pos.push(x - cx, y, z - cz); col.push(cols[q], cols[q + 1], cols[q + 2]); uv.push(x / 24, z / 24); }
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const ax = x0 + i * paso, az = z0 + j * paso, bx = ax + paso, bz = az + paso;
    quad(i, j, ax, az, bx, bz, H(ax, az), H(bx, az), H(bx, bz), H(ax, bz));
  }
  // Faldón: borde bajado 6 u (las dos caras) para que no se vea el cielo entre trozos de distinto nivel.
  c.setRGB(0.7, 0.7, 0.7);
  const faldon = (x1, z1, x2, z2) => { const h1 = H(x1, z1), h2 = H(x2, z2);
    const v = [[x1, h1, z1], [x2, h2, z2], [x1, h1 - 6, z1], [x2, h2, z2], [x2, h2 - 6, z2], [x1, h1 - 6, z1]];
    for (const t of [v, [v[0], v[2], v[1], v[3], v[5], v[4]]]) for (const [x, y, z] of t) { pos.push(x - cx, y, z - cz); col.push(c.r, c.g, c.b); uv.push(x / 24, z / 24); } };
  for (let i = 0; i < n; i++) { const a = x0 + i * paso, b = a + paso; faldon(a, z0, b, z0); faldon(a, z0 + TROZO, b, z0 + TROZO); }
  for (let j = 0; j < n; j++) { const a = z0 + j * paso, b = a + paso; faldon(x0, a, x0, b); faldon(x0 + TROZO, a, x0 + TROZO, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

export function buildTerreno(stage, track, R) {
  const grupo = new THREE.Group(), L = track.limites, base = new THREE.Color(stage.suelo);
  const matCiudad = materialSuelo(stage, 24); matCiudad.vertexColors = true; matCiudad.needsUpdate = true; // textura con repetición 1 por UV (uv = mundo / 24)
  const nx = Math.ceil((L.xMax - L.xMin) / TROZO), nz = Math.ceil((L.zMax - L.zMin) / TROZO);
  let matAfueras = null; if (stage.decor === 'ciudad' && stage.largo) { matAfueras = materialSuelo({ ...stage, id: stage.id + 'afueras', decor: 'llanura' }, 8); matAfueras.vertexColors = true; } // MC-E7: las afueras con textura de hierba, no losas teñidas
  for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
    const x0 = L.xMin + a * TROZO, z0 = L.zMin + b * TROZO, cx = x0 + TROZO / 2, cz = z0 + TROZO / 2, mat = matAfueras && z0 + TROZO <= stage.largo * 0.25 ? matAfueras : matCiudad;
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
// N3i: estratos horizontales en las caras de roca según la altura de mundo (bandas de 2.4 u con junta oscura), sin texturas.
let _matRoca = null;
function matRoca() {
  if (_matRoca) return _matRoca;
  _matRoca = new THREE.MeshLambertMaterial({ color: 0xffffff });
  _matRoca.onBeforeCompile = sh => {
    sh.vertexShader = 'varying float vYRoca;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvYRoca = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;\n#else\nvYRoca = (modelMatrix * vec4(transformed, 1.0)).y;\n#endif');
    sh.fragmentShader = 'varying float vYRoca;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat fR = fract(vYRoca / 2.4), bR = fract(floor(vYRoca / 2.4) * 0.618);\ndiffuseColor.rgb *= (fR < 0.1 ? 0.72 : 1.0) * (0.86 + 0.2 * bR);');
  };
  _matRoca.customProgramCacheKey = () => 'roca-estratos';
  return _matRoca;
}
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
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matRoca(), celdas.length);
  const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), p = new THREE.Vector3(), e = new THREE.Vector3();
  celdas.forEach(([x, z, lo, hi], i) => {
    const r = hash(Math.round(x), Math.round(z)), top = hi - (hi - lo) * 0.12 + r * 0.2, bot = lo - 1.5, w = CELDA * (1.0 + r * 0.06); // N3i: sin voladizo (antes hi + r·0.25 y ancho +18 %: losas flotantes vistas desde abajo)
    m.compose(p.set(x, (top + bot) / 2, z), q, e.set(w, top - bot, w)); im.setMatrixAt(i, m);
    const estrato = [0.72, 1, 0.86][((Math.floor(hi / 3) % 3) + 3) % 3] * (0.94 + 0.12 * hash(Math.round(z), Math.round(x)));
    im.setColorAt(i, c.copy(roca).multiplyScalar(estrato));
  });
  im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.caras = celdas.length;
  const nevadas = stage.decor === 'invierno' ? celdas : stage.decor === 'montana' ? celdas.filter(([x, z, lo, hi]) => hi > 30 + hash(Math.round(z), Math.round(x)) * 6) : []; // MC6: en montaña, nieve solo en las cimas altas de las sierras
  if (nevadas.length) { // N1o: losa de nieve encima de cada cara de roca (cimas y bordes de gargantas/puertos)
    const nv = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: NIEVE }), nevadas.length);
    nevadas.forEach(([x, z, lo, hi], i) => { const r = hash(Math.round(x), Math.round(z)), w = CELDA * (1.08 + r * 0.16); m.compose(p.set(x, hi + r * 0.25 + 0.2, z), q, e.set(w, 0.5, w)); nv.setMatrixAt(i, m); });
    nv.computeBoundingSphere(); im.add(nv);
  }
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
        if (ocultarEnMuro && r > 3 && R.muro && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dz]) => R.muro(_v.x + dx, _v.z + dz))) { /* N2: ni con parte de la huella en un muro */ for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) e[k] = 0; }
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
        const rio = o.userData.rio, dx = rio ? rio.bx - rio.ax : 0, dz = rio ? rio.bz - rio.az : 0, l2 = dx * dx + dz * dz || 1, l = Math.sqrt(l2), nx = -dz / l, nz = dx / l;
        for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(mw); if (rio) { /* nivel del agua: por debajo de la orilla que tiene al lado (antes seguía a la loma de detrás y el río flotaba) */ const u = Math.max(0, Math.min(1, ((_v.x - rio.ax) * dx + (_v.z - rio.az) * dz) / l2)), cx = rio.ax + dx * u, cz = rio.az + dz * u, m = rio.ancho / 2; let y = -0.28; if (rio.hielo) y = R.altura(_v.x, _v.z) + 0.2; else for (const o of [m + 8, m + 14]) y = Math.min(y, R.altura(cx + nx * o, cz + nz * o), R.altura(cx - nx * o, cz - nz * o)); _v.y += y + dy - 0.07; } else _v.y += R.altura(_v.x, _v.z) + dy; _v.applyMatrix4(_inv); p.setXYZ(i, _v.x, _v.y, _v.z); }
        p.needsUpdate = true; o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); continue;
      }
    }
    o.getWorldPosition(_v);
    let r = 0;
    if (o.isMesh && o.geometry?.boundingBox) { const bb = o.geometry.boundingBox; r = Math.max(bb.max.x, -bb.min.x) * Math.abs(o.scale.x), r = Math.max(r, Math.max(bb.max.z, -bb.min.z) * Math.abs(o.scale.z)); }
    o.position.y += alturaHuella(R, _v.x, _v.z, r);
  }
}

// QA-134/N1o: puentes (tablas, barandillas, torres con cuerdas y pilares hasta el fondo) horneados en una sola malla: render/sinCaminoBloque.js
export { buildPuentes } from './sinCaminoBloque.js';
