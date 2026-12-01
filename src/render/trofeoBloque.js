// R6: trofeo de bloques del campeonato (gran final): peana de madera oscura con placa dorada, copa dorada con asas
// y una bola de acero encima (las esferas de acero dan nombre a la carrera). Una geometría con color por vértice (1 draw call).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

let _geo;
export function trofeoGeo() {
  if (_geo) return _geo;
  const ORO = 0xe8b830, ORO2 = 0xb8860b, MADERA = 0x3a2416, ACERO = 0xc8ccd4;
  const piezas = [];
  const add = (g, col, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.translate(x, y, z);
    const c = new THREE.Color(col), a = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < a.length; k += 3) a.set([c.r, c.g, c.b], k);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); piezas.push(g); };
  const caja = (w, h, d, col, x, y, z) => add(new THREE.BoxGeometry(w, h, d), col, x, y, z);
  caja(1.5, 0.35, 1.5, MADERA, 0, 0.175, 0); caja(1.2, 0.35, 1.2, MADERA, 0, 0.525, 0); // peana en dos escalones
  caja(0.7, 0.22, 0.04, ORO, 0, 0.525, 0.61); // placa
  caja(0.7, 0.12, 0.7, ORO2, 0, 0.76, 0); caja(0.26, 0.55, 0.26, ORO, 0, 1.08, 0); caja(0.5, 0.12, 0.5, ORO2, 0, 1.4, 0); // pie y tallo
  caja(0.75, 0.25, 0.75, ORO, 0, 1.58, 0); caja(1.0, 0.55, 1.0, ORO, 0, 1.98, 0); caja(1.15, 0.14, 1.15, ORO2, 0, 2.3, 0); // copa que se abre
  for (const s of [-1, 1]) { caja(0.14, 0.14, 0.5, ORO, s * 0.66, 2.15, 0); caja(0.14, 0.14, 0.5, ORO, s * 0.66, 1.75, 0); caja(0.14, 0.54, 0.5, ORO, s * 0.79, 1.95, 0); } // asas en «C»
  caja(0.18, 0.18, 0.04, ORO2, 0, 1.98, 0.52); // estrella/medallón del frente
  add(new THREE.IcosahedronGeometry(0.36, 1), ACERO, 0, 2.66, 0); // bola de acero
  _geo = mergeGeometries(piezas); _geo.computeVertexNormals(); _geo.userData.compartida = true;
  return _geo;
}
export function buildTrofeo() {
  return new THREE.Mesh(trofeoGeo(), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x886622 }));
}
