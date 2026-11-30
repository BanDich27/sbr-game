// O13/O14 (estilo bloque, directiva 2026-11-30): criaturas de bloques por código que sustituyen a los GLB Quaternius
// (raptor de Scary Monsters y bisonte de la estampida). Mismas reglas que bloque.js: cajas limpias, color liso, fusionadas.
import * as THREE from 'three';
import { B, piv, fusionar } from './bloque.js';
import { hornearPiezas } from './ciudadBloque.js';

// ---- O13: velociraptor de Scary Monsters. Mira a +Z, origen en la cadera. Opciones:
// montado: piernas abiertas a horcajadas (Diego sobre su caballo); casco: color del casco de jockey de Diego (o null);
// cuerpo/vientre/oscuro: colores (la figura de Stand usa los del Stand).
// userData.mixer.update(dt) anima cola, mandíbula y cabeza (misma interfaz que el AnimationMixer del GLB al que sustituye).
export function raptorBloque({ montado = false, casco = null, cuerpo = 0x3fa04a, vientre = 0x8fdc6a, oscuro = 0x23662c, garra = 0xf4f0e0, extra = null } = {}) {
  const g = new THREE.Group(), r = piv(g, 0, 0, 0);
  // tronco: pelvis + pecho algo más alto (postura horizontal con el pecho erguido)
  B(r, 0.62, 0.6, 0.9, cuerpo, 0, 0.12, 0.05, -0.12);
  B(r, 0.56, 0.62, 0.62, cuerpo, 0, 0.3, 0.68, -0.3);
  B(r, 0.5, 0.16, 1.1, vientre, 0, -0.14, 0.35, -0.2);
  for (let i = 0; i < 4; i++) B(r, 0.14, 0.1, 0.22, oscuro, 0, 0.45 + i * 0.05, -0.25 + i * 0.3, -0.2); // franjas del lomo
  // cuello y cabeza
  B(r, 0.32, 0.6, 0.34, cuerpo, 0, 0.72, 1.0, 0.55);
  B(r, 0.24, 0.5, 0.06, vientre, 0, 0.64, 1.14, 0.55);
  const cab = piv(r, 0, 1.02, 1.18);
  B(cab, 0.44, 0.38, 0.58, cuerpo, 0, 0, 0.14);
  B(cab, 0.34, 0.24, 0.42, cuerpo, 0, -0.04, 0.6);
  B(cab, 0.36, 0.06, 0.5, oscuro, 0, 0.17, 0.3); // ceja/cresta
  for (const s of [-1, 1]) {
    B(cab, 0.03, 0.12, 0.14, 0xffd23a, s * 0.225, 0.05, 0.22); B(cab, 0.035, 0.08, 0.05, 0x101010, s * 0.23, 0.05, 0.25); // ojo amarillo
    B(cab, 0.03, 0.04, 0.04, 0x101010, s * 0.1, 0.02, 0.81); // narina
    for (let i = 0; i < 4; i++) B(cab, 0.04, 0.07, 0.04, 0xf4f0e0, s * 0.15, -0.18, 0.45 + i * 0.1); // dientes de arriba
  }
  const mand = piv(cab, 0, -0.15, 0.05);
  B(mand, 0.3, 0.1, 0.68, vientre, 0, -0.04, 0.38);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(mand, 0.04, 0.06, 0.04, 0xf4f0e0, s * 0.12, 0.04, 0.45 + i * 0.1);
  if (casco != null) { // casco de jockey de Diego encogido sobre el cráneo, con visera y la "D" en bloques
    B(cab, 0.48, 0.16, 0.42, casco, 0, 0.26, 0.04); B(cab, 0.4, 0.04, 0.16, casco, 0, 0.2, 0.32);
    B(cab, 0.03, 0.12, 0.02, 0xffffff, -0.03, 0.27, 0.26); B(cab, 0.05, 0.03, 0.02, 0xffffff, 0, 0.32, 0.26); B(cab, 0.05, 0.03, 0.02, 0xffffff, 0, 0.22, 0.26); B(cab, 0.03, 0.08, 0.02, 0xffffff, 0.03, 0.27, 0.26);
  }
  // cola en 3 segmentos (pivotes encadenados para el vaivén)
  const colas = []; let p = r, z = -0.4;
  [[0.42, 0.42], [0.3, 0.3], [0.18, 0.18]].forEach(([w, h], i) => {
    const c = piv(p, 0, i ? 0 : 0.16, z); c.rotation.x = i ? 0.08 : 0.12; colas.push(c);
    B(c, w, h, 0.7, cuerpo, 0, 0, -0.35); B(c, w * 0.5, 0.06, 0.5, oscuro, 0, h / 2, -0.35);
    p = c; z = -0.7;
  });
  B(colas[2], 0.1, 0.1, 0.3, oscuro, 0, 0, -0.82);
  // brazos cortos con garras
  for (const s of [-1, 1]) {
    const h = piv(r, s * 0.3, 0.32, 0.9); h.rotation.set(0.6, 0, s * 0.15);
    B(h, 0.12, 0.3, 0.14, cuerpo, 0, -0.14, 0);
    const c = piv(h, 0, -0.28, 0); c.rotation.x = -1.1;
    B(c, 0.11, 0.26, 0.12, cuerpo, 0, -0.12, 0);
    for (let i = 0; i < 3; i++) B(c, 0.03, 0.12, 0.03, garra, (i - 1) * 0.035, -0.3, 0.03);
  }
  // patas: muslo -> espinilla -> metatarso + pie con garra en hoz
  for (const s of [-1, 1]) {
    const cad = piv(r, s * 0.3, -0.02, 0.05);
    if (montado) cad.rotation.set(-1.0, 0, s * 0.55); else cad.rotation.x = -0.6;
    B(cad, 0.26, 0.5, 0.36, cuerpo, 0, -0.22, 0);
    const rod = piv(cad, 0, -0.46, 0); rod.rotation.x = montado ? 1.5 : 1.15;
    B(rod, 0.16, 0.48, 0.18, cuerpo, 0, -0.22, 0);
    const tob = piv(rod, 0, -0.46, 0); tob.rotation.x = montado ? -0.4 : -0.55;
    B(tob, 0.24, 0.07, 0.36, oscuro, 0, -0.03, 0.1);
    B(tob, 0.05, 0.14, 0.05, garra, 0, 0.05, 0.12); // garra en hoz
    for (let i = 0; i < 3; i++) B(tob, 0.05, 0.05, 0.08, garra, (i - 1) * 0.08, -0.04, 0.3);
  }
  extra?.(r, cab); fusionar(g); // extra: piezas propias antes de fusionar (corona de Scary Monsters)
  // anim: vaivén de cola, mordisco y cabeceo
  const st = { t: Math.random() * 6 }, c0 = colas.map(c => c.rotation.x);
  g.userData.mixer = { update(dt) {
    const t = (st.t += dt);
    colas.forEach((c, i) => { c.rotation.y = Math.sin(t * 3 - i * 0.7) * (0.12 + i * 0.08); c.rotation.x = c0[i] + Math.sin(t * 6 + i) * 0.04; });
    mand.rotation.x = Math.max(0, Math.sin(t * 2.2)) ** 3 * 0.45; cab.rotation.x = Math.sin(t * 1.4) * 0.06;
  } };
  return g;
}

// Raptor para el modelo del corredor (Diego transformado). Origen = el de `rider` (0,4 sobre las caderas del jinete).
export function raptorJinete(montado, casco) {
  const g = raptorBloque({ montado, casco });
  g.position.set(0, montado ? -0.32 : -0.18, montado ? -0.3 : 0); g.scale.setScalar(montado ? 0.68 : 0.9); // montado: más pequeño y atrás, sin tapar la cabeza del caballo
  g.visible = false; return g;
}

// ---- O14: bisonte de bloques horneado (1 geometría con color por vértice para InstancedMesh). Mira a +Z, base en y=0,
// ~3.4 u de largo, al galope (patas abiertas). Joroba y melena oscuras, cuernos cortos claros.
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
let _bisonte = null;
export function bisonteGeo() {
  if (_bisonte) return _bisonte;
  const pelo = 0x7a5030, melena = 0x4a2c18, hocico = 0x2a1a10, casco = 0x1a1410, cuerno = 0xd8ccb0;
  const P = [
    [box(1.05, 1.0, 1.5), pelo, 0, 1.2, -0.55],               // cuartos traseros
    [box(1.3, 1.45, 1.2), melena, 0, 1.4, 0.55],              // joroba y pecho lanudo
    [box(1.1, 0.5, 0.9), melena, 0, 2.15, 0.35, -0.25],       // cresta de la joroba
    [box(1.36, 0.5, 0.9), melena, 0, 0.75, 0.7],              // barba del pecho
    [box(0.86, 0.8, 0.7), melena, 0, 1.05, 1.35, 0.35],       // cabeza baja y lanuda
    [box(0.6, 0.45, 0.4), hocico, 0, 0.78, 1.72, 0.35],       // hocico
    [box(0.5, 0.35, 0.3), melena, 0, 0.5, 1.45],              // barba
    [box(0.12, 0.25, 0.12), pelo, 0, 1.25, -1.35, -0.6],       // cola
    [box(0.18, 0.25, 0.18), melena, 0, 1.05, -1.48, -0.6],     // borla de la cola
  ];
  for (const s of [-1, 1]) {
    P.push([box(0.36, 0.14, 0.14), cuerno, s * 0.55, 1.42, 1.32], [box(0.12, 0.26, 0.12), cuerno, s * 0.7, 1.58, 1.32, 0, 0, -s * 0.3]); // cuernos
    P.push([box(0.04, 0.1, 0.12), 0xffffff, s * 0.44, 1.12, 1.5], [box(0.05, 0.07, 0.07), 0x101010, s * 0.445, 1.12, 1.53]); // ojos
  }
  // patas al galope: [x, cadera y, cadera z, ángulo (+ = pie hacia delante)]
  for (const [x, hy, hz, a] of [[-0.36, 0.95, 0.75, 0.55], [0.36, 0.95, 0.75, 0.15], [-0.32, 0.85, -0.8, -0.5], [0.32, 0.85, -0.8, -0.15]]) {
    const L = 0.85, cx = Math.sin(a) * L / 2, cy = Math.cos(a) * L / 2;
    P.push([box(0.3, L, 0.32), hz > 0 ? melena : pelo, x, hy - cy, hz + cx, -a]);
    P.push([box(0.32, 0.16, 0.34), casco, x, hy - 2 * cy - 0.04, hz + 2 * cx, -a]);
  }
  _bisonte = hornearPiezas(P); _bisonte.computeBoundingBox(); _bisonte.translate(0, -_bisonte.boundingBox.min.y, 0); return _bisonte; // pezuñas en y=0
}
