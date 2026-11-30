import * as THREE from 'three';
import { toonMesh } from './toon.js';
import { humanoideBloque, B, piv, fusionar } from './bloque.js';
import { raptorBloque } from './criaturasBloque.js';
// Figuras fantasmales de Stands (spec stands-figuras.md G6-G7). Cada figura: grupo con origen en el suelo, mirando a +z.
// O15 (directiva estilo bloque): todas en cubos de aristas limpias, a juego con los jinetes y `humanoideBloque`.
// Las piezas que se animan (uña giratoria) se añaden DESPUÉS de `fusionar` para que sigan siendo mallas propias.
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), torus = (r, t) => new THREE.TorusGeometry(r, t, 6, 16);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };
const R45 = Math.PI / 4, EST = 0xffe070, BOCA = 0x401020;
const uña = (p, y, r = 0.13) => add(p, cyl(r, r, 0.04, 8), 0xf0f0ff, 0, y, 0, false);
// ojos de bloque: blanco grande + pupila negra
function ojos(p, x, y, z, w = 0.16, h = 0.2) { for (const s of [-1, 1]) { B(p, w, h, 0.04, 0xffffff, s * x, y, z); B(p, w * 0.5, h * 0.5, 0.02, 0x101010, s * x, y - h * 0.1, z + 0.025); } }
// marco cuadrado de 4 barras (anillos de giro, portal)
function marco(p, lado, grosor, col, x, y, z, rx = 0) { const f = piv(p, x, y, z); f.rotation.x = rx; for (const [w, h, dx, dy] of [[lado, grosor, 0, lado / 2], [lado, grosor, 0, -lado / 2], [grosor, lado, lado / 2, 0], [grosor, lado, -lado / 2, 0]]) B(f, w, h, grosor, col, dx, dy, 0); return f; }

// Tusk según el Act (1-4): criatura pequeña -> humanoide alto con casco de remates.
function tusk(v, act = 1) {
  const g = new THREE.Group(), c = v.color, c2 = 0xc05090;
  if (act === 1) { // criatura en gota: cuerpo cuadrado, punta escalonada con estrella, ojos enormes y antenas
    B(g, 0.5, 0.5, 0.44, c, 0, 1.6, 0); B(g, 0.32, 0.18, 0.3, c, 0, 1.94, 0); B(g, 0.16, 0.16, 0.16, c, 0, 2.1, 0);
    B(g, 0.12, 0.12, 0.06, EST, 0, 2.24, 0, 0, 0, R45);
    ojos(g, 0.12, 1.66, 0.23); B(g, 0.1, 0.1, 0.03, EST, 0, 1.45, 0.23, 0, 0, R45);
    for (const s of [-1, 1]) { B(g, 0.04, 0.3, 0.04, c, s * 0.16, 2.05, 0, 0, 0, -s * 0.5); B(g, 0.08, 0.2, 0.08, c, s * 0.3, 1.52, 0.05, 0, 0, s * 0.5); }
    B(g, 0.22, 0.16, 0.22, c, 0, 1.28, -0.02); B(g, 0.1, 0.12, 0.1, c, 0, 1.14, -0.04);
    fusionar(g);
  } else if (act === 2) { // pera con cola en espiral (anillos cuadrados), cuerno-gorro escalonado echado atrás y brazos que disparan uñas
    B(g, 0.8, 0.6, 0.7, c, 0, 1.45, 0); B(g, 0.66, 0.5, 0.6, c, 0, 1.98, 0);
    B(g, 0.5, 0.3, 0.46, c, 0, 1.0, -0.05); B(g, 0.3, 0.26, 0.3, c, 0, 0.74, -0.1); B(g, 0.14, 0.2, 0.14, c, 0, 0.54, -0.14);
    marco(g, 0.62, 0.05, EST, 0, 0.86, -0.08, Math.PI / 2); marco(g, 0.42, 0.04, EST, 0, 0.64, -0.12, Math.PI / 2);
    const cu = piv(g, 0, 2.2, -0.05); cu.rotation.x = -0.55;
    B(cu, 0.5, 0.3, 0.5, c, 0, 0.15, 0); B(cu, 0.34, 0.3, 0.34, c, 0, 0.42, 0); B(cu, 0.18, 0.26, 0.18, c, 0, 0.68, 0); B(cu, 0.16, 0.16, 0.06, EST, 0, 0.88, 0, 0, 0, R45);
    ojos(g, 0.14, 2.02, 0.31, 0.18, 0.22); B(g, 0.2, 0.05, 0.03, BOCA, 0, 1.8, 0.31); B(g, 0.1, 0.1, 0.03, EST, 0, 2.18, 0.31, 0, 0, R45);
    const brazos = [-1, 1].map(s => { B(g, 0.08, 0.08, 0.03, EST, s * 0.3, 1.55, 0.36, 0, 0, R45);
      const b = piv(g, s * 0.42, 1.6, 0.1); b.rotation.set(-1.0, 0, -s * 0.4); B(b, 0.14, 0.4, 0.14, c, 0, -0.2, 0); B(b, 0.06, 0.12, 0.06, EST, 0, -0.46, 0); return b; });
    fusionar(g); g.userData.uña = uña(brazos[1], -0.58);
  } else if (act === 3) { // humanoide pequeño sin piernas (cola de genio), cabeza grande con cresta barrida y portal cuadrado detrás
    B(g, 0.4, 0.3, 0.36, c, 0, 1.05, 0); B(g, 0.26, 0.26, 0.26, c, 0, 0.8, -0.03); B(g, 0.14, 0.22, 0.14, c, 0, 0.58, -0.06);
    B(g, 0.62, 0.66, 0.4, c, 0, 1.55, 0); B(g, 0.5, 0.16, 0.36, c2, 0, 1.22, 0); B(g, 0.1, 0.1, 0.03, EST, 0, 1.65, 0.21, 0, 0, R45);
    for (const s of [-1, 1]) B(g, 0.2, 0.2, 0.2, EST, s * 0.42, 1.86, 0);
    const cab = piv(g, 0, 2.2, 0); B(cab, 0.62, 0.58, 0.54, c, 0, 0, 0);
    B(cab, 0.3, 0.2, 0.7, c, 0, 0.32, -0.25, 0.35); B(cab, 0.16, 0.14, 0.5, c, 0, 0.42, -0.65, 0.5); B(cab, 0.12, 0.12, 0.05, EST, 0, 0.48, -0.95, 0, 0, R45);
    for (const s of [-1, 1]) B(cab, 0.1, 0.34, 0.1, c, s * 0.36, 0.3, 0, 0, 0, -s * 0.6);
    ojos(cab, 0.14, 0.02, 0.28, 0.18, 0.24); B(cab, 0.16, 0.04, 0.03, BOCA, 0, -0.18, 0.28);
    B(g, 0.16, 0.6, 0.18, c, -0.44, 1.5, 0.02, 0, 0, 0.2); B(g, 0.18, 0.16, 0.2, c, -0.5, 1.15, 0.02);
    const bd = piv(g, 0.42, 1.82, 0.05); bd.rotation.x = -Math.PI / 2;
    B(bd, 0.16, 0.55, 0.18, c, 0, -0.27, 0); B(bd, 0.18, 0.16, 0.2, c, 0, -0.6, 0); B(bd, 0.05, 0.14, 0.05, c, 0, -0.74, 0);
    B(g, 1.2, 1.2, 0.04, 0x10101a, 0, 1.5, -0.55); B(g, 0.8, 0.8, 0.05, 0x40205a, 0, 1.5, -0.53, 0, 0, R45); marco(g, 1.24, 0.07, EST, 0, 1.5, -0.54);
    fusionar(g); g.userData.uña = uña(bd, -0.84, 0.15);
  }
  return g;
}
// R4 (directiva estilo juego): figuras humanoides de bloques, a juego con los jinetes. Sustituyen a los GLB realistas.
// Coordenadas de las piezas: relativas a los pivotes (cabeza: centro de la caja 0.62×0.6×0.56; pecho: cintura, alto 0.78).
const BLQ = {
  // D4C: azul, orejas de conejo con quiebro, rombos blancos/aura en el pecho y brazos cruzados
  d4c: v => { const g = humanoideBloque(v.color, { col2: 0x2a3a9a, pose: 'cruzados', alto: 4.4, ojos: 0xfff0a0 }), c = g.userData.cabeza;
    for (const s of [-1, 1]) { add(c, box(0.12, 0.6, 0.12), v.color, s * 0.18, 0.55, 0, false).rotation.z = -s * 0.12; const p = add(c, box(0.1, 0.36, 0.1), v.color, s * 0.36, 0.98, 0, false); p.rotation.z = -s * 0.85; }
    for (let i = 0; i < 6; i++) add(g.userData.pecho, box(0.12, 0.12, 0.03), i % 2 ? 0xffffff : v.aura, (i % 3 - 1) * 0.18, 0.3 + Math.floor(i / 3) * 0.22, 0.21, false).rotation.z = Math.PI / 4;
    add(c, box(0.5, 0.06, 0.03), 0x1a1a3a, 0, -0.16, 0.29, false); return g; },
  // Tusk Act 4: rosa con casco de remates dorados, estrellas en el pecho y uña giratoria en la mano que apunta
  tusk4: v => { const g = humanoideBloque(v.color, { col2: 0xc05090, pose: 'apunta', alto: 3.4, ojos: 0xffffff }), c = g.userData.cabeza;
    for (let i = 0; i < 3; i++) add(c, box(0.1, 0.34 - Math.abs(i - 1) * 0.1, 0.1), 0xffe070, (i - 1) * 0.18, 0.42, 0, false);
    add(c, box(0.7, 0.1, 0.62), 0xffe070, 0, 0.26, 0, false);
    for (const x of [-1, 1]) add(g.userData.pecho, cone(0.08, 0.12, 4), 0xffe070, x * 0.16, 0.55, 0.22, false).rotation.x = Math.PI / 2;
    g.userData.uña = add(g.userData.manoD, cyl(0.16, 0.16, 0.04, 8), 0xf0f0ff, 0, -0.12, 0, false); return g; },
  // Ball Breaker: caballero dorado ancho con yelmo cerrado, esfera de acero en el pecho y anillo de aura
  ball_breaker: v => { const g = humanoideBloque(v.color, { col2: 0x8a6a18, pose: 'guardia', alto: 4.4, ancho: 1.25, ojos: v.aura }), c = g.userData.cabeza;
    add(c, box(0.72, 0.1, 0.66), 0x8a6a18, 0, 0.2, 0, false); add(c, box(0.6, 0.06, 0.04), 0x201810, 0, 0.04, 0.3, false); add(c, box(0.1, 0.4, 0.1), v.aura, 0, 0.48, 0, false);
    add(g.userData.pecho, ico(0.26, 1), 0xe0e0e8, 0, 0.45, 0.28); add(g.userData.pecho, torus(0.36, 0.04), v.aura, 0, 0.45, 0.26, false);
    for (const s of [-1, 1]) add(g.userData.pecho, box(0.36, 0.2, 0.46), 0x8a6a18, s * 0.6, TORSO_F, 0, false); return g; },
  // 20th Century Boy: armadura gris acero, visor de aura y hombreras; envuelve al jinete
  twentieth_century_boy: v => { const g = humanoideBloque(0x7a8aa0, { col2: v.color, pose: 'guardia', alto: 5.0, ancho: 1.3, ojos: v.aura }), c = g.userData.cabeza;
    add(c, box(0.7, 0.66, 0.64), 0x7a8aa0, 0, 0.02, 0, false); add(c, box(0.58, 0.1, 0.04), v.aura, 0, 0.04, 0.33, false); add(c, box(0.1, 0.3, 0.5), v.aura, 0, 0.45, 0, false);
    for (const s of [-1, 1]) add(g.userData.pecho, box(0.4, 0.24, 0.5), v.aura, s * 0.66, TORSO_F, 0, false);
    g.userData.offset = [0, 0, 0]; return g; },
};
const TORSO_F = 0.78;
// Figura de cada Stand (grupo con origen en el suelo, mirando a +z). v = stand.visual
export const FIGURAS = {
  tusk: (v, act = 1) => act === 4 ? BLQ.tusk4(v) : tusk(v, act),
  ball_breaker: v => BLQ.ball_breaker(v),
  // O13: velociraptor de bloques con los colores del Stand, de pie
  scary_monsters: v => { const g = new THREE.Group(), r = raptorBloque({ cuerpo: v.color, vientre: 0xb8f090, oscuro: 0x23662c }); r.position.y = 0.95; g.add(r); g.scale.setScalar(1.35); return g; },
  // O15: humanoide de cuerda troceado en bloques separados, unidos por una cuerda de aura, con sombrero de vaquero
  oh_lonesome_me: v => { const g = new THREE.Group(), c = v.color, o = 0x6a4a20, tr = i => Math.sin(i * 1.7) * 0.06;
    for (const s of [-1, 1]) { B(g, 0.26, 0.36, 0.28, c, s * 0.18 + tr(s), 0.2, 0); B(g, 0.28, 0.36, 0.3, c, s * 0.18, 0.66, tr(s + 2)); B(g, 0.3, 0.1, 0.36, o, s * 0.18, 0.03, 0.04); }
    B(g, 0.66, 0.22, 0.36, c, 0, 1.0, 0); B(g, 0.62, 0.3, 0.36, c, tr(3), 1.33, 0, 0, 0.1); B(g, 0.72, 0.34, 0.38, c, 0, 1.72, 0);
    for (const s of [-1, 1]) { B(g, 0.22, 0.3, 0.24, c, s * 0.56, 1.66, 0); B(g, 0.2, 0.3, 0.22, c, s * 0.62, 1.28, tr(s)); B(g, 0.2, 0.14, 0.24, c, s * 0.64, 1.02, 0.02); }
    B(g, 0.5, 0.44, 0.46, c, 0, 2.2, 0); ojos(g, 0.1, 2.24, 0.23, 0.1, 0.1); B(g, 0.2, 0.04, 0.03, BOCA, 0, 2.08, 0.23);
    B(g, 1.0, 0.07, 0.9, o, 0, 2.46, 0); B(g, 0.54, 0.3, 0.5, o, 0, 2.64, 0); B(g, 0.56, 0.07, 0.52, 0x2a1a0a, 0, 2.53, 0); for (const s of [-1, 1]) B(g, 0.16, 0.07, 0.8, o, s * 0.5, 2.52, 0, 0, 0, -s * 0.35);
    B(g, 0.05, 2.5, 0.05, v.aura, 0, 1.2, 0.2); B(g, 1.3, 0.05, 0.05, v.aura, 0, 1.72, 0.2); for (const s of [-1, 1]) B(g, 0.05, 0.9, 0.05, v.aura, s * 0.18, 0.5, 0.16);
    fusionar(g); g.scale.setScalar(1.3); return g; },
  // O15: lata de spray cuadrada agarrada por una mano, con chorro de carne en cubos rosados
  cream_starter: v => { const g = new THREE.Group(), c = v.color, piel = 0xf0c8a0;
    B(g, 0.56, 1.0, 0.56, c, 0, 1.5, 0); B(g, 0.6, 0.36, 0.6, 0xff80b0, 0, 1.5, 0); B(g, 0.44, 0.14, 0.44, c, 0, 2.07, 0); B(g, 0.3, 0.2, 0.3, v.aura, 0, 2.24, 0); B(g, 0.1, 0.1, 0.16, 0x404040, 0, 2.3, 0.18);
    B(g, 0.12, 0.12, 0.12, 0xffffff, 0.12, 1.5, 0.31, 0, 0, R45);
    for (let i = 0; i < 4; i++) B(g, 0.1, 0.1, 0.12, piel, 0.3, 1.3 + i * 0.12, 0.2 - i * 0.02); B(g, 0.2, 0.5, 0.36, piel, 0.36, 1.4, -0.02); B(g, 0.08, 0.2, 0.08, piel, 0.06, 2.42, 0.06, 0.4);
    for (let i = 0; i < 8; i++) { const t = 0.14 + i * 0.045; B(g, t, t, t, i % 2 ? v.aura : 0xff9cc0, Math.sin(i * 2) * 0.15, 2.3 + Math.sin(i) * 0.12, 0.42 + i * 0.26, i * 0.5, i * 0.7, 0); }
    fusionar(g); return g; },
  // O15: animador pequeño de bloques con cabeza grande, sonrisa y pompones en alto; se sienta en el hombro de Pocoloco
  hey_ya: v => { const g = new THREE.Group(), c = v.color;
    B(g, 0.7, 0.62, 0.6, c, 0, 0.95, 0); B(g, 0.4, 0.36, 0.32, c, 0, 0.45, 0); B(g, 0.46, 0.12, 0.38, v.aura, 0, 0.3, 0); for (const s of [-1, 1]) B(g, 0.12, 0.22, 0.12, c, s * 0.1, 0.13, 0);
    ojos(g, 0.15, 1.02, 0.3, 0.16, 0.2); B(g, 0.26, 0.05, 0.03, BOCA, 0, 0.8, 0.31); for (const s of [-1, 1]) B(g, 0.05, 0.08, 0.03, BOCA, s * 0.14, 0.84, 0.31);
    B(g, 0.14, 0.2, 0.14, v.aura, 0, 1.34, 0, 0, R45, 0);
    for (const s of [-1, 1]) { const a = piv(g, s * 0.24, 0.6, 0); a.rotation.z = s * 2.4; B(a, 0.1, 0.34, 0.1, c, 0, -0.17, 0); for (let i = 0; i < 3; i++) B(a, 0.14, 0.14, 0.14, v.aura, (i - 1) * 0.07, -0.42 - (i % 2) * 0.06, (i % 2) * 0.06, i, i, 0); g.userData['b' + s] = a; }
    fusionar(g); g.userData.offset = [0.5, 0.2, 1.95]; g.scale.setScalar(0.9); return g; },
  twentieth_century_boy: v => BLQ.twentieth_century_boy(v),
  d4c: v => BLQ.d4c(v),
};

// Convierte una figura en fantasmal: materiales propios semitransparentes con brillo del color de aura.
export function fantasma(g, aura) {
  const mats = [];
  g.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const m = o.material.clone(); m.userData.propio = true; m.transparent = true; m.depthWrite = false;
    const base = m.isMeshBasicMaterial ? 0.5 : 0.6;
    if (m.emissive) { m.emissive.setHex(aura); m.emissiveIntensity = 0.6; }
    m.opacity = base; o.material = m; mats.push([m, base]);
  });
  g.userData.mats = mats; return g;
}
export function setOpacidad(g, k) { for (const [m, b] of g.userData.mats || []) m.opacity = b * k; }
export function dispose(g) { g.traverse(c => { if (c.material?.dispose) c.material.dispose(); }); }
