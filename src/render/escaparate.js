// Decorado del menú: un trozo de paisaje de la etapa alrededor del corredor.
import * as THREE from 'three';
import { materialSuelo, pinoGeo, palmeraGeo, cactusGeo, rocaGeo, mesaGeo, montanaGeo, arbolDecorGeo } from './escenarioBloque.js';
import { vallaGeo } from './piezasBloque.js';
import { tribunaGeo, gente, ESTILOS, FILAS, FONDO, ALTO, LARGO } from './gradas.js';
export function escaparate(scene, stage) {
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(140, 40).rotateX(-Math.PI / 2), materialSuelo(stage, 280)); suelo.receiveShadow = true; scene.add(suelo);
  const vc = new THREE.MeshLambertMaterial({ vertexColors: true }), pon = (g, x, z, s = 1, r = 0) => { const m = new THREE.Mesh(g, vc); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = r; m.castShadow = m.receiveShadow = true; scene.add(m); };
  const d = stage.decor, arbol = d === 'playa' ? palmeraGeo() : d === 'desierto' ? cactusGeo() : d === 'llanura' ? arbolDecorGeo('llanura') : pinoGeo(d === 'invierno' ? 0x1f5a3a : 0x2a7a44, 0x5a3a20, d === 'invierno'), monte = d === 'montana' || d === 'invierno' ? montanaGeo(0x8a93a0, true) : d === 'desierto' ? mesaGeo() : null;
  for (const [x, z, s] of [ [-24, -26, 1.5], [27, -28, 1.4], [6, -30, 1.2], [-6, -38, 1.1], [-34, -14, 1.2], [38, -18, 1.3]]) pon(arbol, x, z, s, x);
  if (monte) for (const [x, z, s] of d === 'desierto' ? [[-34, -62, 1.7], [-10, -96, 1.9], [34, -78, 2], [70, -70, 2.1], [-78, -66, 1.9]] : [[-62, -112, 0.75], [-26, -122, 0.6], [24, -124, 0.7], [66, -108, 0.8], [-104, -96, 0.8]]) pon(monte, x, z, s, z);
  for (const [x, z, s] of [[-5.5, -4, 0.8], [6.5, -5, 1], [8, 2, 0.6], [-8, 2.5, 0.7]]) pon(rocaGeo(d === 'desierto' ? 0xb0683c : 0x8f8878, d === 'invierno'), x, z, s, x);
  { // tribunas llenas a los lados, en curva: el corredor posa delante de su público
    const geo = tribunaGeo(ESTILOS[d] || ESTILOS.llanura, ALTO), sitios = []; for (const [x, z, a] of [[-20.5, -15, 0.95], [-10.5, -22, 0.32], [10.5, -22, -0.32], [20.5, -15, -0.95]]) { const g = Math.PI / 2 + a, c = Math.cos(g), s = Math.sin(g); pon(geo, x, z, 1, g); let sd = 3 + x * x | 0; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let f = 0; f < FILAS; f++) for (let k = 0; k < 14; k++) { if (r() < 0.12) continue; const lx = 0.75 + f * FONDO, lz = -LARGO / 2 + 0.6 + k * 0.83 + (f % 2) * 0.35; sitios.push({ x: x + lx * c + lz * s, y: 1.3 + f * ALTO, z: z - lx * s + lz * c, rumbo: g }); } }
    scene.add(gente(sitios, 17)); }
  pon(vallaGeo(d, 11), -13, -6, 1, 0.35); pon(vallaGeo(d, 11), 13.5, -6.5, 1, -0.3);
}
