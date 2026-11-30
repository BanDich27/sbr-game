// Modelos 3D CC0 (.glb, Quaternius) que quedan: obstáculos (O10). Ver public/models/README.md y CREDITS.md.
// Se precargan una vez (precargarModelos) antes de construir escenas; si algo falla, obstaclesFx usa la primitiva
// de respaldo. En Node (tests) no se carga nada. También: utilidades de animación del rig (zancada, girar, POSES).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { caballoBloque, animarCaballoBloque } from './caballoBloque.js';
import { carroGeo, carruajeGeo } from './ciudadBloque.js';
import { bisonteGeo } from './criaturasBloque.js';
import { toonMat } from './toon.js';

// Directiva estilo bloque: jinetes, caballos, figuras de Stand, raptor, bisonte y carros se hacen por código (bloque.js,
// caballoBloque.js, criaturasBloque.js, ciudadBloque.js); sus GLB se retiraron (O12-O16). Solo quedan los obstáculos.
const RUTAS = {
  ob_cactus: 'models/obstaculos/cactus.glb', ob_roca: 'models/obstaculos/roca.glb', ob_pino: 'models/obstaculos/pino.glb', ob_tronco: 'models/obstaculos/tronco.glb', ob_valla: 'models/obstaculos/valla.glb' };
export const MODELOS = {};
let promesa = null;

export function precargarModelos(timeout = 10000, onProgreso) {
  if (promesa) return promesa;
  if (typeof window === 'undefined' || new URLSearchParams(location.search).has('procedural')) return (promesa = Promise.resolve(MODELOS));
  const base = import.meta.env?.BASE_URL ?? './', loader = new GLTFLoader();
  const total = Object.keys(RUTAS).length; let hechos = 0, fallos = 0;
  const avance = () => { hechos++; onProgreso?.(hechos, total); };
  let tm;
  const todo = Promise.all(Object.entries(RUTAS).map(([k, r]) => loader.loadAsync(base + r)
    .then(g => { g.scene.traverse(o => { if (o.geometry) o.geometry.userData.compartida = true; }); MODELOS[k] = g; })
    .catch(e => { fallos++; console.warn('Modelo no cargado (se usa respaldo):', r, e?.message); })
    .then(avance))).then(() => { clearTimeout(tm); MODELOS.incompleto = fallos > 0; });
  return (promesa = Promise.race([todo, new Promise(res => { tm = setTimeout(res, timeout); })]).then(() => { MODELOS.incompleto = fallos > 0 || hechos < total; return MODELOS; }));
}

// Gira un hueso con una rotación expresada en el espacio del modelo (raíz sin padre).
const _pq = new THREE.Quaternion(), _q = new THREE.Quaternion(), EJE = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
// Zancada: gira la pierna `ang` rad sobre el eje X del modelo desde su pose de reposo.
export function zancada(pr, ang) {
  _q.setFromAxisAngle(EJE.x, ang);
  pr.hueso.quaternion.copy(pr.q0).premultiply(pr.pq).premultiply(_q).premultiply(_pq.copy(pr.pq).invert());
}

// O5: gira un hueso preparado (`{hueso, q0, pq}`) desde su reposo con ángulos de Euler en el espacio del modelo.
const _e = new THREE.Euler();
export function girar(pr, x = 0, y = 0, z = 0) {
  if (!pr) return;
  _q.setFromEuler(_e.set(x, y, z));
  pr.hueso.quaternion.copy(pr.q0).premultiply(pr.pq).premultiply(_q).premultiply(_pq.copy(pr.pq).invert());
}
// Poses de Stand (deltas sobre la pose montada): [brazoD x,y,z, antebrazoD x, brazoI x,y,z, antebrazoI x, pecho x,y].
// Brazo derecho del personaje = lado -X del modelo. Montado, el brazo apunta al frente: x negativo lo sube (y lo lleva atrás).
export const POSES = {
  brazo: [-0.75, 0.25, 0, 0.75, 0, 0, 0, 0, -0.1, -0.25],   // Johnny: apunta el dedo (Tusk) al frente
  esfera: [-2.3, 0, 0, -0.8, 0, 0, 0, 0, 0, 0.45],      // Gyro: echa atrás el brazo para lanzar la esfera
  felina: [-0.7, 0, 0, 0.5, -0.7, 0, 0, 0.5, 0.35, 0],    // Diego: garras al frente, encorvado
  generica: [-1.8, 0, 0, 0.3, 0, 0, 0, 0, 0, 0],           // brazo en alto
  lazo: [-2.5, 0, 0.35, 0.5, 0, 0, 0, 0, -0.1, -0.2],      // Mountain Tim: voltea el lazo por encima de la cabeza
  spray: [-0.35, -0.35, 0, 0.1, 0, 0, 0, 0, 0.05, -0.35],   // Hot Pants: brazo estirado al frente con el spray
  bola: [-1.4, 0.7, 0, -0.2, 0, 0, 0, 0, 0.05, 0.55],      // Wekapipo: lanzamiento lateral de la bola de acero
  guardia: [-0.5, 0.5, 0, 1.4, -0.5, -0.5, 0, 1.4, 0.4, 0], // Magent: brazos cruzados, encogido dentro de la armadura
  alegre: [-2.6, 0, 0.4, 0.2, -2.6, 0, -0.4, 0.2, -0.2, 0], // Pocoloco: celebra con los dos brazos en alto
  sereno: [0, 0, 0, 0, -0.6, -0.25, 0, 0.9, -0.15, 0.15],   // Norisuke: mano en alto, calmado y erguido
  presidente: [-0.4, 0.9, 0, 1.6, 0, 0, 0, 0, -0.2, 0],     // Valentine: mano al pecho, pecho fuera
  arena: [0.7, 0, 0, -0.6, 0.7, 0, 0, -0.6, 0.45, 0],       // Sandman: brazos atrás, se lanza hacia delante
};

// ---- O9: LOD intermedio. Agrupamiento de vértices en rejilla (celda = alto/celdas en unidades del modelo): cada vértice
// se sustituye por el primero de su celda (conserva sus pesos de esqueleto y colores) y se quitan los triángulos degenerados.
// Cada malla con esqueleto pasa a un THREE.LOD [completa, reducida desde `dist` u] que comparte esqueleto y material;
// el renderer elige el nivel por distancia a la cámara. Geometría reducida cacheada y compartida.
const _reducidas = new WeakMap();
export function reducirGeo(geo, celda) {
  const k = Math.round(celda * 1e6), c = _reducidas.get(geo); if (c?.k === k) return c.g;
  const P = geo.attributes.position, rep = new Map(), map = new Uint32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    const key = Math.floor(P.getX(i) / celda) + ',' + Math.floor(P.getY(i) / celda) + ',' + Math.floor(P.getZ(i) / celda);
    let r = rep.get(key); if (r === undefined) rep.set(key, r = i); map[i] = r;
  }
  const idx = geo.index ? geo.index.array : Array.from({ length: P.count }, (_, i) => i), out = [];
  for (let i = 0; i < idx.length; i += 3) { const a = map[idx[i]], b = map[idx[i + 1]], d = map[idx[i + 2]]; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  const g = geo.clone(); g.setIndex(out); g.clearGroups(); g.userData.compartida = true;
  _reducidas.set(geo, { k, g }); return g;
}
// Hornea un GLB a UNA geometría estática con color por vértice (para `InstancedMesh` con `MATERIAL_MOVIL`).
const _v3 = new THREE.Vector3();
function hornear(root, mapa, matriz) {
  root.updateMatrixWorld(true);
  const gs = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const I = o.geometry.index, P = o.geometry.attributes.position, n = I ? I.count : P.count; // sin índices: 3 vértices por triángulo
    const pos = new Float32Array(n * 3), colA = new Float32Array(n * 3), c = new THREE.Color(mapa[o.material.name] ?? o.material.color.getHex());
    for (let i = 0; i < n; i++) {
      const k = I ? I.getX(i) : i;
      _v3.fromBufferAttribute(P, k);
      if (o.isSkinnedMesh) o.applyBoneTransform(k, _v3); // posa el vértice con el esqueleto
      _v3.applyMatrix4(o.matrixWorld).applyMatrix4(matriz).toArray(pos, i * 3); c.toArray(colA, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    gs.push(g);
  });
  const m = gs.length ? mergeGeometries(gs) : null; if (!m) return null;
  m.computeVertexNormals(); m.userData.compartida = true; // sin índices: normales planas (low-poly)
  return m;
}
// ---- O6: móviles de F6b (bisontes y carruajes) de bloques horneados: 1 draw call por tipo. Origen en el suelo, mira a +Z.
const _moviles = {};
export const MATERIAL_MOVIL = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: toonMat(0).gradientMap });
export function geoMovil(tipo) {
  if (tipo in _moviles) return _moviles[tipo];
  let geo = null;
  if (tipo === 'bisonte') geo = bisonteGeo(); // O14: bisonte de bloques (~3.4 u de largo)
  else if (tipo === 'carruaje') {
    // O12: carruaje y caballo de bloques horneados (antes carro GLB ×2.8 + caballo GLB, ~5k tris)
    const cab = caballoBloque({ color: 0x2a2020, crin: 0x111111 }); for (let i = 0; i < 12; i++) animarCaballoBloque(cab, 1, 0.03, null);
    geo = carruajeGeo(cab);
  }
  return (_moviles[tipo] = geo);
}

// ---- O10: obstáculos con modelos CC0 (Quaternius Ultimate Nature / Medieval Village) horneados a una geometría
// estática con color por vértice (1 InstancedMesh por tipo, `MATERIAL_MOVIL`). Se normalizan: base en y=0, centrados
// en XZ y escalados para que su medida `eje` valga `medida` (igual que las primitivas de respaldo, para r = 1).
// Devuelve null si el modelo no cargó (obstaclesFx usa entonces la primitiva).
const OBST = {
  cactus: ['ob_cactus', 'y', 3.2, { Green: 0x3f8f3a, LightOrange: 0xe0a040 }],
  roca: ['ob_roca', 'xz', 2.2, { Rock: 0x8a8a90 }, 1.5], // [modelo, eje, medida, colores, alto máx. (aplasta en Y)]
  roca_grande: ['ob_roca', 'xz', 2.3, { Rock: 0x70707a }, 2.1],
  arbol: ['ob_pino', 'y', 4.6, { Wood: 0x6a4a2a, Green: 0x2f7a3a }],
  tronco: ['ob_tronco', 'xz', 2.8, { Wood: 0x6a4a2a, Mushroom_Top: 0xb04030, Mushroom_Bottom: 0xe8d8c0 }],
  valla: ['ob_valla', 'xz', 3.2, { Wood: 0xb88a50 }],
  carro: ['carro', 'xz', 3.6, { Wood: 0x7a3a2a, DarkWood: 0x4a2a1a, Red: 0x9a2a2a, Beige: 0xd8c8a0, Stone_Dark: 0x3a3a3a }],
};
const _obst = {};
export function geoObstaculo(tipo) {
  if (tipo in _obst) return _obst[tipo];
  if (tipo === 'carro') return (_obst[tipo] = carroGeo().clone().translate(-0.4, 0, 0)); // O12: carro de bloques (~200 tris)
  const d = OBST[tipo], g = d && MODELOS[d[0]];
  let geo = g ? hornear(g.scene.clone(), d[3], new THREE.Matrix4()) : null;
  if (geo) {
    geo.computeBoundingBox();
    const b = geo.boundingBox, sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
    if (d[1] === 'xz' && sz > sx) geo.rotateY(Math.PI / 2); // eje largo sobre X, como el tronco/valla de respaldo
    geo.computeBoundingBox();
    const c = new THREE.Vector3(); geo.boundingBox.getCenter(c);
    geo.translate(-c.x, -geo.boundingBox.min.y, -c.z);
    const s = d[2] / (d[1] === 'y' ? sy : Math.max(sx, sz));
    const sy2 = d[4] ? Math.min(s, d[4] / sy) : s; // las rocas del pack son lajas altas: se aplastan
    geo.scale(s, sy2, s); if (sy2 !== s) geo.computeVertexNormals(); geo.userData.compartida = true;
    if (tipo === 'arbol') geo = reducirGeo(geo, 0.22); // pino: 2.2k -> ~1k triángulos (hay decenas por etapa); el carro se rompe al reducir
  }
  return (_obst[tipo] = geo);
}
