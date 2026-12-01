import * as THREE from 'three';
import { toonMat } from './toon.js';
import { geoObstaculo, MATERIAL_MOVIL } from './modelos.js';
import { arbolDecorGeo } from './escenarioBloque.js';
// Un InstancedMesh por tipo de obstáculo; geometrías low-poly compartidas.
const GEO = {
  roca: [() => new THREE.IcosahedronGeometry(1, 0), 0x8a8a90, 0.7], roca_grande: [() => new THREE.IcosahedronGeometry(1, 1), 0x70707a, 0.8],
  cactus: [() => new THREE.CylinderGeometry(0.45, 0.55, 3, 6), 0x3f8f3a, 1.5], tronco: [() => new THREE.CylinderGeometry(0.4, 0.4, 2.6, 6).rotateZ(Math.PI / 2), 0x6a4a2a, 0.4],
  arbol: [() => new THREE.ConeGeometry(1.2, 4, 6), 0x2f7a3a, 2], valla: [() => new THREE.BoxGeometry(3, 0.8, 0.3), 0xb88a50, 0.5],
  carro: [() => new THREE.BoxGeometry(2.4, 1.6, 3.4), 0x7a3a2a, 0.8],
};
export const TROZO = 150;
// Tinte (multiplica el color por vértice) de las rocas grises según la etapa: arenisca roja en el desierto, ocre en la playa, fría en la nieve.
const TONO_ROCA = { desierto: 0xffa070, playa: 0xffe0b0, invierno: 0xe0ecff };
export function buildObstacles(obs) {
  const g = new THREE.Group(), por = {};
  // T7: un InstancedMesh por tipo y por trozo de 150 u (cuadrícula), con esfera envolvente para el frustum culling
  obs.forEach(o => !o.oculto && (por[o.tipo + '|' + Math.floor(o.x / TROZO) + '|' + Math.floor(o.z / TROZO)] ||= []).push(o));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [clave, lista] of Object.entries(por)) {
    const tipo = clave.split('|')[0];
    const glb = tipo === 'arbol' ? arbolDecorGeo(obs.decor) : geoObstaculo(tipo), [mk, color, y0] = GEO[tipo], y = glb ? 0 : y0; // GLB CC0 (O10) con base en el suelo, o primitiva
    const im = new THREE.InstancedMesh(glb || mk(), glb ? MATERIAL_MOVIL : toonMat(color), lista.length);
    const arbol = tipo === 'arbol', c = new THREE.Color(); // N1o: bosque variado: altura, grosor y tono de cada árbol
    lista.forEach((o, i) => { const h = ((o.x * 12.9898 + o.z * 78.233) % 1 + 1) % 1, k = arbol ? 0.85 + h * 0.6 : 1; e.set(0, (o.x * 13 + o.z * 7) % 6.28, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(o.x, y * o.r, o.z), q, new THREE.Vector3(o.r * (arbol ? 0.9 + h * 0.25 : 1), o.r * k, o.r * (arbol ? 0.9 + h * 0.25 : 1))); im.setMatrixAt(i, m); if (arbol) im.setColorAt(i, c.setHSL(0, 0, 0.75 + h * 0.4).lerp(new THREE.Color(h > 0.66 ? 0xd8ffb0 : h < 0.25 ? 0xb0c8b0 : 0xffffff), 0.5)); });
    const tono = /^roca/.test(tipo) && TONO_ROCA[obs.decor]; if (tono) { const c = new THREE.Color(tono); for (let i = 0; i < lista.length; i++) im.setColorAt(i, c); } // revisión visual: rocas del color del terreno
    im.computeBoundingSphere(); g.add(im);
  }
  return g;
}
