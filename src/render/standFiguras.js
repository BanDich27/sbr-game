import * as THREE from 'three';
import { toonMesh } from './toon.js';
import { figuraGLB, estaticoGLB } from './modelos.js';
import { humanoideBloque } from './bloque.js';
// Figuras fantasmales de Stands (spec stands-figuras.md G6-G7). Cada figura: grupo con origen en el suelo, mirando a +z.
const cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), torus = (r, t) => new THREE.TorusGeometry(r, t, 6, 14);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };

// Tusk según el Act (1-4): criatura pequeña -> humanoide alto con casco de remates.
function ojos(g, x, y, z, r, s = 1) { // ojo grande blanco con pupila negra
  for (const sd of [-1, 1]) { add(g, ico(r, 1), 0xffffff, sd * x, y, z, false).scale.set(s, 1, 0.6); add(g, ico(r * 0.45, 0), 0x101010, sd * x, y, z + r * 0.5, false); }
}
function tusk(v, act = 1) {
  const g = new THREE.Group(), c = v.color, est = 0xffe070;
  if (act === 1) { // criatura en gota con ojos grandes y antenas
    const s = 0.6;
    add(g, ico(0.5 * s, 1), c, 0, 1.6, 0); add(g, cone(0.3 * s, 0.8 * s, 6), c, 0, 2.15, 0);
    for (const x of [-1, 1]) { add(g, ico(0.14 * s, 1), 0xffffff, x * 0.2 * s, 1.7, 0.4 * s, false); add(g, cone(0.04, 0.3, 4), c, x * 0.15, 2.5, 0, false); }
    add(g, cone(0.12 * s, 0.5 * s, 4), est, 0, 1.4, 0.45 * s, false).rotation.x = Math.PI / 2;
  } else if (act === 2) { // O8: cuerpo en pera con cola en espiral, cuerno-gorro echado atrás, brazos cortos que disparan uñas
    add(g, ico(0.5, 1), c, 0, 1.6, 0).scale.set(1, 1.1, 0.95);
    add(g, cone(0.34, 0.8, 6), c, 0, 0.95, -0.05).rotation.x = Math.PI - 0.3; // cola que se afila hacia abajo
    for (let i = 0; i < 2; i++) add(g, torus(0.2 - i * 0.07, 0.035), est, 0, 0.75 - i * 0.18, -0.15, false).rotation.x = Math.PI / 2; // estela de giro
    const cu = add(g, cone(0.3, 0.95, 6), c, 0, 2.3, -0.2); cu.rotation.x = -0.55; // cuerno-gorro
    add(g, ico(0.1, 0), est, 0, 2.66, -0.48, false); // estrella en la punta
    ojos(g, 0.19, 1.78, 0.38, 0.14); add(g, box(0.18, 0.04, 0.04), 0x401020, 0, 1.52, 0.47, false); // boca
    add(g, cone(0.1, 0.06, 5), est, 0, 2.0, 0.42, false).rotation.x = Math.PI / 2; // estrella en la frente
    for (const sd of [-1, 1]) {
      add(g, cone(0.05, 0.05, 5), est, sd * 0.36, 1.55, 0.36, false).rotation.x = Math.PI / 2; // estrellas de las mejillas
      const b = add(g, cyl(0.09, 0.07, 0.4, 5), c, sd * 0.48, 1.45, 0.18, false); b.rotation.set(-1.0, 0, -sd * 0.6);
      add(g, cone(0.04, 0.12, 4), est, sd * 0.6, 1.4, 0.4, false).rotation.x = Math.PI / 2; // uña en la punta del dedo
    }
    g.userData.uña = add(g, cyl(0.1, 0.1, 0.03, 8), est, 0.6, 1.4, 0.55, false);
  } else if (act === 3) { // O8: humanoide pequeño sin piernas (cola de genio), cabeza grande de cresta barrida y agujero de gusano detrás
    add(g, cone(0.26, 0.9, 6), c, 0, 0.75, 0).rotation.x = Math.PI; // cola
    add(g, cyl(0.34, 0.2, 0.75, 6), c, 0, 1.55, 0); // torso
    add(g, cone(0.1, 0.07, 5), est, 0, 1.6, 0.3, false).rotation.x = Math.PI / 2; // estrella del pecho
    add(g, ico(0.36, 1), c, 0, 2.2, 0).scale.set(1, 1.05, 0.95); // cabeza
    add(g, cone(0.2, 0.85, 5), c, 0, 2.55, -0.35).rotation.x = -1.0; // cresta barrida hacia atrás
    add(g, ico(0.08, 0), est, 0, 2.78, -0.75, false);
    for (const sd of [-1, 1]) { const o = add(g, cone(0.09, 0.4, 4), c, sd * 0.3, 2.45, -0.05, false); o.rotation.z = -sd * 0.7; } // orejas
    ojos(g, 0.15, 2.22, 0.27, 0.13, 1.2); add(g, box(0.16, 0.03, 0.04), 0x401020, 0, 2.02, 0.33, false);
    for (const sd of [-1, 1]) add(g, ico(0.12, 0), est, sd * 0.38, 1.9, 0, false); // hombreras
    const bi = add(g, cyl(0.08, 0.07, 0.6, 5), c, -0.42, 1.55, 0.05, false); bi.rotation.z = 0.25; // brazo izquierdo caído
    const bd = add(g, cyl(0.08, 0.07, 0.6, 5), c, 0.42, 1.82, 0.3, false); bd.rotation.x = Math.PI / 2; // brazo derecho apunta
    add(g, ico(0.09, 0), c, 0.42, 1.82, 0.62, false);
    g.userData.uña = add(g, cyl(0.12, 0.12, 0.03, 8), est, 0.42, 1.82, 0.78, false);
    const ag = add(g, cyl(0.6, 0.6, 0.03, 16), 0x10101a, 0, 1.5, -0.55, false); ag.rotation.x = Math.PI / 2; // agujero de gusano
    add(g, torus(0.6, 0.05), est, 0, 1.5, -0.54, false);
  } else { // Act 4 de respaldo (sin GLB): humanoide alto con casco de remates
    const h = 2.4 / 1.7;
    add(g, cyl(0.35 * h, 0.25 * h, 0.9 * h, 6), c, 0, 0.9 * h + 0.5, 0); // torso
    add(g, ico(0.3 * h, 1), c, 0, 1.75 * h + 0.5, 0); // cabeza
    for (let i = 0; i < 3; i++) add(g, cone(0.08 * h, 0.35 * h, 4), est, (i - 1) * 0.15 * h, 2.1 * h + 0.5, 0, false); // remates del casco
    for (const x of [-1, 1]) { const b = add(g, cyl(0.1 * h, 0.08 * h, 0.8 * h, 5), c, x * 0.5 * h, 1.1 * h + 0.5, 0); if (x > 0) { b.position.y += 0.5 * h; b.rotation.z = -0.2; } else b.rotation.z = x * 0.3; }
    for (const x of [-1, 1]) add(g, cyl(0.12 * h, 0.1 * h, 0.7 * h, 5), c, x * 0.2 * h, 0.35 * h + 0.2, 0, false);
    for (let i = 0; i < 2; i++) add(g, cone(0.06 * h, 0.15 * h, 4), est, (i - 0.5) * 0.3 * h, 1.2 * h + 0.5, 0.33 * h, false).rotation.x = Math.PI / 2; // estrellas/pecho
    g.userData.uña = add(g, cyl(0.12 * h, 0.12 * h, 0.04, 8), 0xf0f0ff, 0.5 * h, 2.2 * h + 0.5, 0.1, false);
  }
  return g;
}
// O4: figuras sobre humanoides CC0 (Quaternius Suit / Knight). Si el modelo no cargó, devuelven null y se usa la procedural.
const GLB = {
  // D4C: humanoide esbelto azul con orejas de conejo quebradas, rombos en el pecho y brazos cruzados
  d4c: v => { const g = figuraGLB('hombre', { Suit: v.color, Tie: 0xffffff, White: v.color, Skin: v.color, Hair: v.color, Eyebrows: v.color, Eye: 0xffffff, Black: v.color }, 'cruzados', 4.6); if (!g) return null;
    const c = g.userData.cabeza; for (const s of [-1, 1]) { add(c, cone(0.05, 0.42, 4), v.color, s * 0.07, 1.98, 0).rotation.z = -s * 0.15; add(c, cone(0.04, 0.22, 4), v.color, s * 0.15, 2.25, 0, false).rotation.z = -s * 0.9; }
    for (let i = 0; i < 6; i++) add(g.userData.pecho, box(0.07, 0.07, 0.02), i % 2 ? 0xffffff : v.aura, (i % 3 - 1) * 0.1, 1.25 + Math.floor(i / 3) * 0.12, 0.13, false).rotation.z = Math.PI / 4;
    return g; },
  // Tusk Act 4: humanoide rosa con casco de remates dorados, estrellas en el pecho y uña giratoria en la mano que apunta
  tusk4: v => { const g = figuraGLB('hombre', { Suit: v.color, Tie: 0xffe070, White: v.color, Skin: v.color, Hair: v.color, Eyebrows: v.color, Eye: 0xffffff, Black: v.color }, 'apunta', 3.4); if (!g) return null;
    for (let i = 0; i < 3; i++) add(g.userData.cabeza, cone(0.04, 0.2, 4), 0xffe070, (i - 1) * 0.07, 1.86, 0, false);
    for (const x of [-1, 1]) add(g.userData.pecho, cone(0.04, 0.08, 4), 0xffe070, x * 0.08, 1.3, 0.13, false).rotation.x = Math.PI / 2;
    const mp = g.userData.manoPos; g.userData.uña = add(g.userData.manoD, cyl(0.07, 0.07, 0.02, 8), 0xf0f0ff, mp.x, mp.y, mp.z + 0.12, false); g.userData.uña.rotation.x = Math.PI / 2;
    return g; },
  // Ball Breaker: caballero dorado de casco cerrado con esfera de acero en el pecho y anillo de aura
  ball_breaker: v => { const g = figuraGLB('caballero', { Armor: v.color, Boots: 0x6a5010, Skin: 0xe8c860 }, 'guardia', 4.4); if (!g) return null;
    add(g.userData.pecho, ico(0.5, 1), 0xe0e0e8, 0, 3.1, 0.75); add(g.userData.pecho, torus(0.7, 0.07), v.aura, 0, 3.1, 0.7, false);
    add(g.userData.cabeza, cone(0.18, 0.8, 4), v.aura, 0, 5.9, 0, false); add(g.userData.cabeza, box(0.9, 0.12, 0.12), 0x201810, 0, 4.65, 0.5, false); return g; },
  // 20th Century Boy: armadura gris acero con visor de aura que envuelve al jinete
  twentieth_century_boy: v => { const g = figuraGLB('caballero', { Armor: 0x7a8aa0, Boots: v.color, Skin: 0x5a6478 }, 'guardia', 5.2); if (!g) return null;
    add(g.userData.cabeza, box(1.0, 0.18, 0.12), v.aura, 0, 4.65, 0.5, false); add(g.userData.cabeza, cone(0.15, 0.7, 4), v.aura, 0, 5.9, 0, false);
    g.userData.offset = [0, 0, 0]; return g; },
};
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
  tusk: (v, act = 1) => (act === 4 && BLQ.tusk4(v)) || tusk(v, act),
  // G10: figura dorada cuadrada con casco de caballero y esfera en el pecho, emergiendo de la esfera de Gyro
  ball_breaker: v => { const G = BLQ.ball_breaker(v); if (G) return G; const g = new THREE.Group(); add(g, box(1.8, 1.7, 0.9), v.color, 0, 2.3, 0); add(g, ico(0.45, 1), 0xe0e0e8, 0, 2.4, 0.55); add(g, torus(0.6, 0.06), v.aura, 0, 2.4, 0.5, false);
    add(g, box(0.9, 0.8, 0.8), v.color, 0, 3.55, 0); add(g, box(0.7, 0.1, 0.1), 0x201810, 0, 3.6, 0.42, false); add(g, cone(0.1, 0.5, 4), v.aura, 0, 4.2, 0, false); add(g, box(2.6, 0.45, 0.8), v.color, 0, 3.0, 0);
    for (const x of [-1, 1]) { add(g, box(0.5, 1.2, 0.6), v.color, x * 0.55, 0.8, 0, false); add(g, ico(0.28, 0), v.aura, x * 1.4, 3.0, 0, false); } return g; },
  scary_monsters: v => estaticoGLB('raptor', { LightBrown: 0xb8f090, Brown: v.color, Black: 0x14200f }, 0.5, 'Velociraptor_Idle') || (() => { const g = new THREE.Group(); add(g, box(1.2, 1.4, 2.4), v.color, 0, 2.2, 0); add(g, box(0.8, 0.8, 1.2), v.color, 0, 3.4, 1.4); add(g, cone(0.5, 2.6, 5), v.color, 0, 2.0, -2).rotation.x = -1.9; for (let i = 0; i < 4; i++) add(g, cone(0.15, 0.35, 4), 0xffffff, (i - 1.5) * 0.18, 3.0, 2.0).rotation.x = Math.PI; return g; })(),
  // G10: humanoide de cuerda, troceado en discos unidos por una línea; sombrero de cuerda
  oh_lonesome_me: v => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const d = add(g, cyl(0.4 - i * 0.02, 0.4 - i * 0.02, 0.18, 8), v.color, Math.sin(i * 1.3) * 0.25, 0.7 + i * 0.5, 0); d.rotation.x = Math.sin(i) * 0.3; }
    add(g, cyl(0.04, 0.04, 3.2, 4), v.aura, 0, 2.2, 0, false); add(g, cyl(0.7, 0.7, 0.06, 10), v.color, 0, 3.8, 0); add(g, cyl(0.35, 0.4, 0.35, 8), v.color, 0, 4.0, 0); return g; },
  // G10: lata de spray con brazo y nube rosada de carne
  cream_starter: v => { const g = new THREE.Group(); add(g, cyl(0.3, 0.3, 1.2), v.color, 0, 1.6, 0); add(g, cone(0.3, 0.5, 6), v.aura, 0, 2.5, 0); add(g, cyl(0.1, 0.1, 0.8, 5), v.color, 0.4, 1.8, 0.3).rotation.x = Math.PI / 2.4;
    for (let i = 0; i < 8; i++) add(g, ico(0.22 + (i % 3) * 0.06), v.aura, 0.4 + Math.sin(i * 2) * 0.25, 2.1 + (i % 3) * 0.2, 0.9 + i * 0.22, false); return g; },
  // G10: animador pequeño (~0.5 u) con cabeza grande, brazos en alto y pompones; se sienta en el hombro de Pocoloco
  hey_ya: v => { const g = new THREE.Group(); add(g, ico(0.4, 1), v.color, 0, 0.9, 0); add(g, cyl(0.2, 0.25, 0.5), v.color, 0, 0.45, 0);
    for (const s of [-1, 1]) { const a = add(g, cyl(0.05, 0.05, 0.5, 4), v.color, s * 0.35, 0.65, 0, false); a.rotation.z = -s * 0.8; g.userData['b' + s] = a; add(g, ico(0.12, 0), v.aura, s * 0.6, 0.9, 0, false); add(g, ico(0.07, 0), 0xffffff, s * 0.15, 1.0, 0.36, false); }
    add(g, new THREE.TorusGeometry(0.14, 0.03, 5, 10, Math.PI), 0x401020, 0, 0.84, 0.36, false).rotation.z = Math.PI; // sonrisa
    g.userData.offset = [0.5, 0.2, 1.95]; g.scale.setScalar(0.9); return g; }, // O8: 1.5× (antes 0.6)
  // G9: armadura completa que envuelve al jinete: placas en pecho, brazos, piernas y casco con visor
  twentieth_century_boy: v => { const G = BLQ.twentieth_century_boy(v); if (G) return G; const g = new THREE.Group(), pl = 0x7a8aa0;
    add(g, box(1.7, 1.3, 1.1), pl, 0, 2.9, 0); add(g, box(1.2, 0.5, 0.9), v.color, 0, 2.2, 0); add(g, box(1.0, 1.0, 1.0), pl, 0, 4.0, 0); add(g, box(0.8, 0.14, 0.1), v.aura, 0, 4.05, 0.52, false); add(g, cone(0.12, 0.5, 4), v.aura, 0, 4.8, 0, false);
    for (const x of [-1, 1]) { add(g, box(0.5, 1.2, 0.5), pl, x * 1.15, 2.8, 0); add(g, box(0.6, 0.4, 0.6), v.aura, x * 1.15, 3.6, 0, false); add(g, box(0.6, 1.4, 0.6), pl, x * 0.6, 0.9, 0.5); add(g, box(0.5, 1.3, 0.7), pl, x * 0.7, 1.0, -0.8); }
    g.userData.offset = [0, 0, 0]; g.scale.setScalar(1.4); return g; },
  // G9: humanoide esbelto con orejas de conejo con quiebro, patrón de cruces/rombos y brazos cruzados
  d4c: v => { const G = BLQ.d4c(v); if (G) return G; const g = new THREE.Group(); add(g, cyl(0.5, 0.35, 1.6), v.color, 0, 2.2, 0); add(g, ico(0.45, 1), v.color, 0, 3.3, 0);
    for (const s of [-1, 1]) { add(g, cone(0.1, 1.0, 4), v.color, s * 0.22, 4.05, 0).rotation.z = -s * 0.15; add(g, cone(0.08, 0.5, 4), v.color, s * 0.38, 4.7, 0, false).rotation.z = -s * 0.7; add(g, ico(0.07, 0), 0xffffff, s * 0.18, 3.4, 0.4, false); }
    add(g, box(1.0, 0.25, 0.3), v.color, 0, 2.7, 0.4); for (let i = 0; i < 6; i++) add(g, box(0.18, 0.18, 0.05), i % 2 ? 0xffffff : v.aura, (i % 3 - 1) * 0.28, 2.0 + Math.floor(i / 3) * 0.4, 0.42, false).rotation.z = Math.PI / 4; return g; },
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
