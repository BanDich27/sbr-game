import * as THREE from 'three';
import { toonMesh } from './toon.js';
import { humanoideBloque, B, piv, fusionar, mesh, estrella } from './bloque.js';
import { raptorBloque } from './criaturasBloque.js';
// Figuras de Stands (spec stands-figuras.md G6-G7). Cada figura: grupo con origen en el suelo, mirando a +z.
// P1 (directiva 2026-11-30, parecido real): rehechas una a una mirando la ficha Infobox del manga
// (`referencias/<id>_N.png`, ver docs/specs/fichas-visuales.md). Estilo bloque, pero con la silueta y los colores de cada Stand.
// Las piezas que se animan (uña giratoria) se añaden DESPUÉS de `fusionar` para que sigan siendo mallas propias.
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };
const R45 = Math.PI / 4, BOCA = 0x401020, NEGRO = 0x141018;
const uña = (p, y, r = 0.13) => add(p, new THREE.CylinderGeometry(r, r, 0.04, 8), 0xf0f0ff, 0, y, 0, false);
// geometrías redondeadas compartidas (esferas lisas para hombreras, cabezas de bola, discos)
const _g = new Map(), geo = (k, f) => { let g = _g.get(k); if (!g) { g = f(); g.userData.compartida = true; _g.set(k, g); } return g; };
const bola = (p, rx, ry, rz, c, x, y, z) => { const m = mesh(geo('bola', () => new THREE.SphereGeometry(1, 14, 10)), c, p, x, y, z); m.scale.set(rx, ry, rz); return m; };
const disco = (p, r, h, c, x, y, z, rx = 0, ry = 0, rz = 0) => mesh(geo(`d${r}|${h}`, () => new THREE.CylinderGeometry(r, r, h, 18)), c, p, x, y, z, rx, ry, rz);
const pico = (p, r, h, c, x, y, z, rx = 0, ry = 0, rz = 0) => mesh(geo(`p${r}|${h}`, () => new THREE.ConeGeometry(r, h, 6)), c, p, x, y, z, rx, ry, rz);
const arco = (p, r, t, a, c, x, y, z, rx = 0, ry = 0, rz = 0) => mesh(geo(`a${r}|${t}|${a}`, () => new THREE.TorusGeometry(r, t, 6, 14, a)), c, p, x, y, z, rx, ry, rz);
let _cor;
function corazon(p, r, c, x, y, z) { // corazón extruido (colas de Tusk Act 1)
  if (!_cor) { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-0.6, -0.4, -1.1, 0.1, -0.9, 0.6); s.bezierCurveTo(-0.7, 1.05, -0.15, 1.0, 0, 0.55); s.bezierCurveTo(0.15, 1.0, 0.7, 1.05, 0.9, 0.6); s.bezierCurveTo(1.1, 0.1, 0.6, -0.4, 0, -1);
    _cor = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 6 }); _cor.translate(0, 0, -0.2); _cor.userData.compartida = true; }
  const m = mesh(_cor, c, p, x, y, z); m.scale.set(r, r, r); return m;
}
// ojo redondo de bloque: blanco + iris + pupila
function ojo(p, x, y, z, w = 0.14, iris = 0x101010) { B(p, w, w, 0.04, 0xffffff, x, y, z); B(p, w * 0.55, w * 0.55, 0.02, iris, x, y - w * 0.08, z + 0.025); }
// cadena de cuentas entre dos puntos (D4C, Hey Ya!)
function cuentas(p, a, b, n, s, c) { for (let i = 0; i <= n; i++) { const t = i / n; B(p, s, s, s, c, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 0, 0, R45); } }

// ---- Tusk (ficha: rosa/fucsia con estrellas doradas en todos los Acts) --------------------------------------------
const ROSA = 0xe070c0, ROSA_O = 0xa8408e, ROSA_C = 0xf4a0dc, ORO = 0xf0b030, VINO = 0x8a1838, LILA = 0xb8a8f0;
function tusk(v, act = 1) {
  const g = new THREE.Group();
  if (act === 1) { // criatura-mascota en forma de huevo: orejas caídas, estrella en la frente con aguja hasta el pico dorado, colas con corazones
    const b = piv(g, 0, 1.45, 0); b.rotation.z = 0.12;
    bola(b, 0.46, 0.56, 0.42, ROSA, 0, 0.1, 0); bola(b, 0.34, 0.26, 0.34, ROSA_O, 0.04, -0.42, 0.08); // huevo y mandíbula salida
    B(b, 0.08, 0.22, 0.08, ROSA, 0, 0.7, 0, 0, 0, 0.2); // pincho de arriba
    for (const s of [-1, 1]) { // orejas largas y caídas: tramo que sale y tramo que cuelga
      const o = piv(b, s * 0.36, 0.42, -0.05); o.rotation.z = s * 1.85; B(o, 0.1, 0.44, 0.4, ROSA, 0, -0.2, 0);
      const o2 = piv(o, 0, -0.4, 0); o2.rotation.z = -s * 1.45; B(o2, 0.1, 0.7, 0.52, ROSA, 0, -0.34, 0); B(o2, 0.1, 0.22, 0.4, ROSA, 0, -0.76, 0); B(o2, 0.04, 0.6, 0.34, ROSA_O, -s * 0.05, -0.34, 0);
      B(b, 0.34, 0.08, 0.08, ROSA, s * 0.5, -0.18, 0.16, 0, 0, s * 0.5); pico(b, 0.035, 0.12, ORO, s * 0.66, -0.08, 0.16, 0, 0, -s * 1.2); // bracitos con púa
    }
    const sup = (x, y) => 0.42 * Math.sqrt(Math.max(0, 1 - (x / 0.46) ** 2 - ((y - 0.1) / 0.56) ** 2)) + 0.01; // z de la superficie del huevo
    estrella(b, 0.17, ORO, -0.15, 0.4, sup(-0.15, 0.4)); B(b, 0.024, 0.6, 0.024, ORO, -0.03, 0.15, 0.42, -0.2, 0, 0.47); // estrella clavada y aguja
    pico(b, 0.08, 0.32, ORO, 0.1, -0.12, 0.44, Math.PI / 2 + 0.6); // pico dorado
    for (const s of [-1, 1]) { ojo(b, s * 0.17, 0.04, sup(0.17, 0.04), 0.17, 0x806040); B(b, 0.22, 0.05, 0.04, ROSA_O, s * 0.17, 0.17, sup(0.17, 0.17), 0, 0, s * 0.35); }
    B(b, 0.3, 0.06, 0.03, BOCA, 0.06, -0.26, sup(0.06, -0.26));
    for (const [x, y] of [[0.28, 0.46], [-0.3, -0.2], [0.3, -0.18], [-0.34, 0.24], [0.06, 0.58]]) estrella(b, 0.07, ORO, x, y, sup(x, y));
    estrella(b, 0.08, ORO, 0.47, 0.1, 0, Math.PI / 2); estrella(b, 0.08, ORO, -0.47, 0.2, 0, -Math.PI / 2); estrella(b, 0.09, ORO, 0, 0.3, -0.42, Math.PI);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.17, z = (i % 2) * 0.12 - 0.04, l = 0.32 + (i % 2) * 0.14; B(g, 0.04, l, 0.04, ROSA, x, 0.78 - l / 2, z); corazon(g, 0.09, VINO, x, 0.7 - l, z); }
    fusionar(g);
  } else if (act === 2) { // robotito rosa: casco con rejilla, dos ruedas en varillas doradas, pinzas y vaina redonda agujereada
    bola(g, 0.38, 0.34, 0.38, ROSA, 0, 0.55, 0); B(g, 0.4, 0.1, 0.4, ROSA_O, 0, 0.86, 0);
    for (const [x, y] of [[-0.18, 0.6], [0, 0.42], [0.2, 0.66], [-0.08, 0.74], [0.14, 0.44], [-0.24, 0.42]]) bola(g, 0.035, 0.035, 0.02, 0x5a1a4a, x, y, Math.sqrt(Math.max(0, 1 - (x / 0.38) ** 2 - ((y - 0.55) / 0.34) ** 2)) * 0.38);
    for (const s of [-1, 1]) { B(g, 0.03, 0.06, 0.06, 0x5a1a4a, s * 0.34, 0.55, 0.1); B(g, 0.04, 0.24, 0.04, ROSA_O, s * 0.16, 0.08, 0.12, 0.3, 0, s * 0.3); }
    estrella(g, 0.16, 0xf8e050, 0.12, 0.52, 0.36); B(g, 0.04, 0.24, 0.04, ROSA_O, 0, 0.08, -0.16, -0.3);
    B(g, 0.26, 0.3, 0.26, ROSA_O, 0, 1.02, 0); // cintura
    B(g, 0.66, 0.42, 0.46, ROSA, 0, 1.34, 0); for (let i = 0; i < 3; i++) B(g, 0.05, 0.24, 0.03, 0x5a1a4a, (i - 1) * 0.12, 1.32, 0.24);
    const brazos = [-1, 1].map(s => { B(g, 0.28, 0.28, 0.34, ROSA, s * 0.46, 1.44, 0);
      const a = piv(g, s * 0.48, 1.36, 0.06); a.rotation.set(-1.1, 0, -s * 0.25); B(a, 0.14, 0.42, 0.16, ROSA, 0, -0.2, 0); B(a, 0.18, 0.12, 0.2, ROSA_O, 0, -0.42, 0);
      for (const d of [-1, 1]) B(a, 0.06, 0.22, 0.16, ROSA, d * 0.07, -0.58, 0, 0, 0, d * 0.25); return a; });
    const h = piv(g, 0, 1.86, 0); B(h, 0.6, 0.56, 0.54, ROSA, 0, 0, 0); B(h, 0.66, 0.12, 0.58, ROSA, 0, 0.28, 0);
    for (const s of [-1, 1]) { B(h, 0.13, 0.1, 0.03, NEGRO, s * 0.14, 0.06, 0.28); estrella(h, 0.08, 0xf8e050, s * 0.22, 0.22, 0.29); }
    B(h, 0.42, 0.18, 0.03, 0xf8c0e8, 0, -0.14, 0.28); for (let i = 0; i < 5; i++) B(h, 0.035, 0.14, 0.03, NEGRO, (i - 2) * 0.08, -0.14, 0.295); // rejilla de la boca
    for (const s of [-1, 1]) { // varillas doradas con ruedas a los lados
      B(h, 0.08, 0.26, 0.08, ORO, s * 0.2, 0.44, 0); const r = piv(h, s * 0.2, 0.56, 0); r.rotation.z = -s * 0.25;
      B(r, 0.5, 0.06, 0.06, ORO, s * 0.25, 0, 0); disco(r, 0.24, 0.16, ROSA_O, s * 0.58, 0, 0, 0, 0, Math.PI / 2); disco(r, 0.15, 0.17, LILA, s * 0.58, 0, 0, 0, 0, Math.PI / 2); disco(r, 0.07, 0.18, NEGRO, s * 0.58, 0, 0, 0, 0, Math.PI / 2);
    }
    fusionar(g); g.userData.uña = uña(brazos[0], -0.74);
  } else if (act === 3) { // encorvado y mecánico: bola granate con gran estrella amarilla al hombro, articulaciones doradas y tridentes en pies y mano
    for (const s of [-1, 1]) { // piernas dobladas con pie-tridente
      const m = piv(g, s * 0.24, 1.25, 0); m.rotation.x = s < 0 ? -0.5 : 0.25; B(m, 0.26, 0.56, 0.3, ROSA, 0, -0.26, 0); B(m, 0.06, 0.5, 0.06, ORO, -s * 0.16, -0.26, 0);
      const r = piv(m, 0, -0.54, 0); r.rotation.x = s < 0 ? 0.7 : -0.1; B(r, 0.22, 0.5, 0.26, ROSA, 0, -0.24, 0); disco(r, 0.07, 0.3, ORO, 0, 0, 0.02, 0, 0, Math.PI / 2);
      for (const [x, y, z] of [[0.05, -0.1, 0.14], [-0.06, -0.32, 0.14]]) estrella(r, 0.04, ORO, x, y, z);
      const p = piv(r, 0, -0.5, 0); p.rotation.x = s < 0 ? -0.2 : 0.1; B(p, 0.3, 0.12, 0.34, ROSA_O, 0, 0, 0.04);
      for (let i = -1; i <= 1; i++) B(p, 0.035, 0.34, 0.035, ORO, i * 0.1, -0.22, 0.04);
    }
    B(g, 0.56, 0.26, 0.38, ROSA, 0, 1.3, 0); B(g, 0.4, 0.42, 0.34, ROSA_O, 0, 1.55, 0.06, 0.3); for (const s of [-1, 1]) B(g, 0.06, 0.44, 0.06, ORO, s * 0.12, 1.56, 0.04); // cadera y varillas doradas
    const t = piv(g, 0, 1.72, 0); t.rotation.x = 0.55; // torso encorvado
    B(t, 0.86, 0.66, 0.6, ROSA, 0, 0.32, 0); B(t, 0.6, 0.2, 0.5, ROSA_O, 0, -0.02, 0.02);
    for (const [x, y, z] of [[0.2, 0.2, 0.31], [-0.1, 0.45, 0.31], [0.3, 0.5, 0.31], [-0.25, 0.15, 0.31]]) estrella(t, 0.05, ORO, x, y, z);
    // P4 más limpio: una sola bola grande granate con la estrella amarilla de frente y de lado (sin manchas sueltas), otra pequeña detrás
    bola(t, 0.4, 0.4, 0.4, VINO, 0.56, 0.66, -0.04); estrella(t, 0.3, 0xf8d830, 0.97, 0.66, -0.04, Math.PI / 2); estrella(t, 0.24, 0xf8d830, 0.56, 0.66, 0.37);
    bola(t, 0.2, 0.2, 0.2, VINO, -0.46, 0.62, -0.18); estrella(t, 0.12, 0xf8d830, -0.67, 0.62, -0.18, -Math.PI / 2);
    // cabeza: capucha redondeada que nace del lomo (sin hocico), visera oscura con dos rendijas y asa dorada curvada por encima
    const h = piv(t, 0, 0.6, 0.38); h.rotation.x = -0.25; bola(h, 0.3, 0.27, 0.34, ROSA, 0, 0, 0); bola(h, 0.26, 0.12, 0.2, ROSA_O, 0, -0.12, 0.14);
    for (const s of [-1, 1]) B(h, 0.11, 0.035, 0.03, NEGRO, s * 0.1, 0.03, 0.31, 0, 0, s * 0.2); arco(h, 0.28, 0.03, Math.PI, ORO, 0, 0.1, -0.02, 0, Math.PI / 2, 0); disco(h, 0.05, 0.05, LILA, 0.27, 0.12, 0.02, 0, 0, Math.PI / 2);
    const bd = piv(t, -0.56, 0.36, 0.1); bd.rotation.set(-1.1, 0, 0.2); B(bd, 0.2, 0.5, 0.22, ROSA, 0, -0.24, 0);
    const an = piv(bd, 0, -0.5, 0); an.rotation.x = 0.6; B(an, 0.18, 0.46, 0.2, ROSA, 0, -0.22, 0); disco(an, 0.14, 0.05, ORO, 0, -0.48, 0); disco(an, 0.09, 0.06, 0xc89020, 0, -0.5, 0);
    for (let i = -1; i <= 1; i++) B(an, 0.03, 0.3, 0.03, ORO, i * 0.07, -0.66, 0);
    fusionar(g); g.userData.uña = uña(an, -0.86, 0.15);
  }
  return g;
}
// Act 4: humanoide alto y musculoso, hombreras de estrella doradas sobre base morada, cuerpo de escamas ovaladas con remaches y herradura en el pecho
function tusk4() {
  const g = humanoideBloque(ROSA, { col2: ROSA_O, pose: 'apunta', alto: 3.6, ancho: 1.2, ojos: 0xffffff }), U = g.userData, c = U.cabeza, p = U.pecho;
  estrella(c, 0.13, ORO, 0, 0.14, 0.29); B(c, 0.5, 0.04, 0.03, BOCA, 0, -0.18, 0.29);
  for (const s of [-1, 1]) { B(p, 0.46, 0.2, 0.52, 0x7a5ad0, s * 0.6, 0.74, 0); B(p, 0.42, 0.14, 0.46, ORO, s * 0.6, 0.86, 0); estrella(p, 0.3, ORO, s * 0.62, 0.92, 0.2, 0); estrella(p, 0.26, ORO, s * 0.84, 0.86, 0, s * Math.PI / 2); } // hombreras de estrella
  for (let f = 0; f < 4; f++) for (let i = 0; i < (f % 2 ? 3 : 4); i++) { const x = (i - (f % 2 ? 1 : 1.5)) * 0.19, y = 0.14 + f * 0.14; bola(p, 0.085, 0.065, 0.03, ROSA_C, x, y, 0.205); B(p, 0.03, 0.03, 0.02, ORO, x, y + 0.065, 0.225); } // escamas con remache
  B(p, 0.05, 0.16, 0.03, ORO, -0.27, 0.66, 0.225); B(p, 0.05, 0.16, 0.03, ORO, -0.13, 0.66, 0.225); B(p, 0.19, 0.05, 0.03, ORO, -0.2, 0.58, 0.225); // herradura
  for (const r of [...U.muslos, ...U.rodillas]) for (const y of [-0.12, -0.3]) { bola(r, 0.08, 0.065, 0.03, ROSA_C, 0, y, 0.16); estrella(r, 0.04, ORO, 0.09, y + 0.06, 0.18); }
  for (const m of [U.manoD, U.manoI]) B(m, 0.36, 0.2, 0.34, ORO, 0, 0.02, 0);
  for (const h of U.hombros) for (const y of [-0.08, -0.22]) estrella(h, 0.04, ORO, 0, y, 0.16);
  fusionar(g); U.uña = add(U.manoD, new THREE.CylinderGeometry(0.16, 0.16, 0.04, 8), 0xf0f0ff, 0, -0.12, 0, false); return g;
}

// ---- D4C: celeste, orejas de conejo larguísimas con cuentas rosas, hombreras rosas redondas, cruces en el pecho, taparrabos rosa
const CELESTE = 0x9cd6ee, CEL_O = 0x5a90c0, ROSA_D = 0xe880b8;
function d4c() {
  const g = humanoideBloque(CELESTE, { col2: 0x90c4dc, pose: 'jarras', alto: 4.4, ancho: 0.88, ojos: ROSA_D }), U = g.userData, c = U.cabeza, p = U.pecho;
  for (const s of [-1, 1]) { // orejas (R4): hojas anchas y planas de perfil, que salen de la nuca hacia atrás y se curvan arriba; cuentas rosas por el borde delantero
    const o = piv(c, s * 0.13, 0.22, -0.1); o.rotation.z = -s * 0.14; o.rotation.x = -0.42;
    B(o, 0.2, 0.46, 0.4, CELESTE, 0, 0.22, 0); const o2 = piv(o, 0, 0.44, 0); o2.rotation.x = 0.22; // segundo tramo más vertical
    B(o2, 0.17, 0.5, 0.32, CELESTE, 0, 0.25, 0); B(o2, 0.13, 0.36, 0.22, CELESTE, 0, 0.68, -0.02); pico(o2, 0.1, 0.32, CELESTE, 0, 1.0, -0.03);
    B(o, 0.04, 0.44, 0.22, CEL_O, s * 0.09, 0.24, 0); B(o2, 0.04, 0.8, 0.16, CEL_O, s * 0.075, 0.4, 0); // surco interior de la oreja
    cuentas(o, [0, 0.02, 0.21], [0, 0.44, 0.17], 4, 0.06, ROSA_D); cuentas(o2, [0, 0.02, 0.17], [0, 1.0, 0.04], 6, 0.055, ROSA_D);
  }
  B(c, 0.46, 0.3, 0.22, CELESTE, 0, 0.2, -0.05); // frente abombada que une las orejas a la cabeza (de perfil ya no es una espiga)
  B(c, 0.4, 0.24, 0.03, 0xc4e8f4, 0, -0.15, 0.29); for (let i = -1; i <= 1; i++) B(c, 0.025, 0.2, 0.03, CEL_O, i * 0.1, -0.16, 0.3); for (const s of [-1, 1]) { B(c, 0.2, 0.05, 0.03, CEL_O, s * 0.15, 0.13, 0.29, 0, 0, s * 0.3); B(c, 0.06, 0.62, 0.03, CEL_O, s * 0.31, -0.02, 0.27); } // máscara con rejilla y borde
  for (const s of [-1, 1]) { bola(p, 0.27, 0.24, 0.27, ROSA_D, s * 0.5, 0.72, 0); cuentas(p, [s * 0.52, 0.5, 0.18], [s * 0.2, 0.04, 0.22], 8, 0.05, ROSA_D); }
  const cruz = (x, y, k) => { B(p, 0.1 * k, 0.32 * k, 0.03, CEL_O, x, y, 0.215); B(p, 0.3 * k, 0.1 * k, 0.03, CEL_O, x, y + 0.04 * k, 0.215); };
  cruz(-0.15, 0.55, 1); cruz(0.15, 0.55, 1); cruz(0, 0.22, 0.8);
  B(p, 0.56, 0.1, 0.42, ROSA_D, 0, 0.02, 0); B(p, 0.34, 0.32, 0.04, ROSA_D, 0, -0.12, 0.21); B(p, 0.3, 0.26, 0.04, ROSA_D, 0, -0.1, -0.21); // taparrabos
  for (const h of U.hombros) cuentas(h, [0, -0.1, 0.16], [0, -0.3, 0.16], 3, 0.05, ROSA_D);
  for (const k of U.codos) cuentas(k, [0, -0.05, 0.16], [0, -0.34, 0.16], 4, 0.05, ROSA_D);
  for (const r of U.rodillas) B(r, 0.3, 0.12, 0.08, ROSA_D, 0, -0.02, 0.15);
  // P4 pose de la ficha: mano a la cadera, rodilla derecha levantada y abierta (pie apoyado en alto), cabeza ladeada y altiva
  U.muslos[0].rotation.set(-0.85, 0, -0.35); U.rodillas[0].rotation.x = 1.15; U.muslos[1].rotation.z = 0.08;
  U.hombros[0].rotation.set(0.1, 0, -0.75); U.codos[0].rotation.z = 2.0; U.hombros[1].rotation.z = 0.22;
  c.rotation.set(-0.12, -0.25, 0.14); p.rotation.y = 0.12;
  fusionar(g); return g;
}

// ---- Ball Breaker: verde lima translúcido con manchas ovaladas rosas, cabeza de cubo abierto con platos a los lados, rayos amarillos
const LIMA = 0xa8e048, LIMA_O = 0x70b028, ROSA_BB = 0xf098c0, RAYO = 0xfff040;
function ballBreaker() {
  const g = new THREE.Group();
  const manchas = (p, h, w, z, n) => { for (let i = 0; i < n; i++) bola(p, w * 0.2, 0.07, 0.025, ROSA_BB, (i % 2 ? 1 : -1) * w * 0.18, -0.12 - i * (h - 0.2) / n, z); };
  for (const s of [-1, 1]) { // piernas largas y finas, anilladas
    const m = piv(g, s * 0.22, 2.0, 0); m.rotation.set(s < 0 ? -0.25 : 0.1, 0, s * 0.04); B(m, 0.26, 1.0, 0.28, LIMA, 0, -0.5, 0); manchas(m, 1.0, 0.26, 0.15, 4); for (let i = 1; i < 4; i++) B(m, 0.29, 0.04, 0.31, LIMA_O, 0, -i * 0.25, 0);
    const r = piv(m, 0, -0.98, 0); r.rotation.x = s < 0 ? 0.35 : 0; B(r, 0.22, 0.96, 0.24, LIMA, 0, -0.48, 0); manchas(r, 0.96, 0.22, 0.13, 4);
    for (let i = 1; i < 4; i++) B(r, 0.25, 0.04, 0.27, LIMA_O, 0, -i * 0.24, 0);
    B(r, 0.26, 0.14, 0.42, LIMA_O, 0, -0.98, 0.08); B(r, 0.12, 0.06, 0.03, ROSA_BB, 0, -0.98, 0.3);
  }
  const t = piv(g, 0, 2.05, 0); t.rotation.x = 0.55; // P7: torso jorobado hacia delante (ficha)
  B(t, 0.62, 0.36, 0.42, LIMA, 0, 0.18, 0); B(t, 0.86, 0.6, 0.52, LIMA, 0, 0.62, 0);
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) B(t, 0.15, 0.04, 0.03, ROSA_BB, -0.36 + i * 0.145, 0.62 + f * 0.18 + (i % 2) * 0.06, 0.27, 0, 0, i % 2 ? -0.45 : 0.45); // zigzag rosa
  for (const [x, y] of [[-0.3, 0.3], [0.3, 0.32], [0, 0.14]]) B(t, 0.1, 0.14, 0.03, ROSA_BB, x, y, 0.22);
  for (const s of [-1, 1]) { // brazos recogidos delante del pecho
    B(t, 0.3, 0.3, 0.36, LIMA, s * 0.54, 0.8, 0); const a = piv(t, s * 0.56, 0.72, 0); a.rotation.set(-0.75, 0, s * 0.12); B(a, 0.2, 0.62, 0.22, LIMA, 0, -0.3, 0); manchas(a, 0.62, 0.2, 0.12, 3); B(a, 0.23, 0.04, 0.25, LIMA_O, 0, -0.3, 0);
    const b = piv(a, 0, -0.6, 0); b.rotation.set(-0.9, -s * 0.7, 0); B(b, 0.18, 0.62, 0.2, LIMA, 0, -0.3, 0); B(b, 0.24, 0.18, 0.24, LIMA_O, 0, -0.66, 0); B(b, 0.21, 0.04, 0.23, LIMA_O, 0, -0.2, 0); manchas(b, 0.5, 0.18, 0.11, 2);
  }
  const h = piv(t, 0, 1.0, 0.18); h.rotation.x = -0.45; h.scale.setScalar(1.2); // cabeza hundida entre los hombros: vaso hueco + dos platos arriba
  mesh(geo('vaso', () => new THREE.CylinderGeometry(0.42, 0.3, 0.6, 16)), LIMA, h, 0, 0.05, 0); disco(h, 0.44, 0.06, LIMA, 0, 0.36, 0); disco(h, 0.36, 0.07, LIMA_O, 0, 0.37, 0);
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; bola(h, 0.05, 0.08, 0.02, ROSA_BB, Math.sin(a) * 0.37, 0.12 - (i % 2) * 0.16, Math.cos(a) * 0.37); }
  B(h, 0.3, 0.08, 0.08, LIMA, 0.48, 0.3, -0.06, 0, 0, 0.3); disco(h, 0.46, 0.06, LIMA, 0.86, 0.48, -0.08, 0.15, 0, 0.35); disco(h, 0.38, 0.07, LIMA_O, 0.86, 0.49, -0.08, 0.15, 0, 0.35); // plato grande al lado
  B(h, 0.26, 0.08, 0.08, LIMA, -0.44, 0.28, -0.04, 0, 0, -0.3); disco(h, 0.34, 0.06, LIMA, -0.74, 0.42, -0.04, 0.1, 0, -0.3); disco(h, 0.27, 0.07, LIMA_O, -0.74, 0.43, -0.04, 0.1, 0, -0.3); // plato menor al otro lado
  const rayo = (x, y, z, ry, k, rz = 0) => { const r = piv(g, x, y, z); r.rotation.set(0, ry, rz); let px = 0, py = 0; for (let i = 0; i < 5; i++) { const a = i % 2 ? -1.1 : 1.1, l = 0.5 * k; B(r, 0.1, l, 0.1, RAYO, px + Math.sin(a) * l / 2, py - Math.cos(a) * l / 2, 0, 0, 0, a); px += Math.sin(a) * l; py -= Math.cos(a) * l; } };
  rayo(-1.0, 2.5, 0.4, 0.3, 1.2); rayo(-1.2, 1.4, 0.5, 0.1, 1.1, 1.35); rayo(1.0, 0.9, 0.4, -0.2, 1, -1.2); // rayos grandes que cruzan por delante (ficha)
  fusionar(g); return g;
}

// ---- 20th Century Boy: casco azul con dos antenas largas y visor turquesa, hombreras enormes azules con remaches, cuerpo granate con correas/estrellas turquesa
const AZUL20 = 0x4a62c8, GRANATE = 0x8a2040, TURQ = 0x40d0e0;
function twentieth() { // P7: casco redondo con capucha granate, ojos ovalados, hombreras-caja enormes con remaches y pose agachada
  const g = humanoideBloque(GRANATE, { col2: 0x6a1832, pose: 'cruzados', alto: 5.0, ancho: 1.3, ojos: GRANATE }), U = g.userData, c = U.cabeza, p = U.pecho, LILA20 = 0x5c6ee0, REM = 0x1e2870;
  B(c, 0.8, 0.6, 0.62, GRANATE, 0, -0.06, -0.05); bola(c, 0.4, 0.2, 0.31, GRANATE, 0, 0.22, -0.05); // capucha que enmarca el casco
  bola(c, 0.36, 0.4, 0.26, AZUL20, 0, 0.08, 0.2); bola(c, 0.38, 0.3, 0.34, AZUL20, 0, 0.24, 0.0); // casco: frente y cúpula
  B(c, 0.36, 0.16, 0.06, NEGRO, 0, -0.24, 0.3); B(c, 0.16, 0.04, 0.02, 0xd04060, 0, -0.24, 0.335); // cara oscura y boca
  for (const s of [-1, 1]) {
    const o = bola(c, 0.08, 0.14, 0.04, TURQ, s * 0.13, 0.05, 0.44); o.rotation.z = -s * 0.55; B(c, 0.05, 0.03, 0.02, 0x1a5a70, s * 0.12, 0.04, 0.475);
    estrella(c, 0.075, TURQ, s * 0.17, 0.3, 0.4);
    const a = piv(c, s * 0.16, 0.42, 0); a.rotation.z = -s * 0.32; B(a, 0.12, 0.9, 0.12, AZUL20, 0, 0.45, 0); pico(a, 0.07, 0.4, AZUL20, 0, 1.1, 0);
    // hombrera: caja alta redondeada arriba, más ancha que la cabeza, con filas de remaches en la cara exterior y delante
    const x = s * 0.92; B(p, 0.62, 0.8, 0.84, LILA20, x, 0.56, 0); bola(p, 0.31, 0.18, 0.42, LILA20, x, 0.96, 0); bola(p, 0.31, 0.14, 0.42, LILA20, x, 0.16, 0);
    for (let f = 0; f < 6; f++) for (const z of [-0.28, 0, 0.28]) B(p, 0.06, 0.06, 0.06, REM, x + s * 0.31, 0.24 + f * 0.13, z);
    for (let f = 0; f < 6; f++) for (const dx of [-0.17, 0.17]) B(p, 0.06, 0.06, 0.06, REM, x + dx, 0.24 + f * 0.13, 0.42);
  }
  for (let i = 0; i < 3; i++) { B(p, 0.84, 0.06, 0.03, TURQ, 0, 0.2 + i * 0.18, 0.215, 0, 0, i % 2 ? 0.3 : -0.3); }
  estrella(p, 0.09, TURQ, -0.2, 0.36, 0.22); estrella(p, 0.08, TURQ, 0.25, 0.14, 0.22);
  for (let i = 0; i < 4; i++) B(p, 0.05, 0.05, 0.03, 0x8a7ae0, 0.05, 0.1 + i * 0.1, 0.22); // botones
  for (const k of U.codos) for (const y of [-0.08, -0.26]) { B(k, 0.36, 0.06, 0.33, TURQ, 0, y, 0, 0, 0, 0.35); pico(k, 0.035, 0.12, TURQ, 0.2, y + 0.04, 0, 0, 0, -1.2); }
  for (const m of U.muslos) { estrella(m, 0.1, TURQ, 0, -0.2, 0.17); B(m, 0.33, 0.06, 0.34, TURQ, 0, -0.08, 0, 0, 0, 0.3); }
  for (const r of U.rodillas) { estrella(r, 0.08, TURQ, 0.03, -0.25, 0.165); B(r, 0.3, 0.06, 0.33, TURQ, 0, -0.05, 0); }
  // pose agachada de la ficha: rodillas abiertas hacia delante, torso inclinado, cadera baja
  U.muslos.forEach((m, i) => m.rotation.set(-1.15, 0, (i ? 1 : -1) * 0.32)); U.rodillas.forEach(r => { r.rotation.x = 1.85; });
  p.rotation.x = 0.18; c.rotation.x = -0.1; g.children[0].position.y -= 0.36;
  fusionar(g); U.offset = [0, 0, 0]; return g;
}

// R4: concha de la Armadura de 20th Century Boy alrededor del jinete (standFx). Origen a ras de caballo; tronco-barril con bandas turquesa,
// casco azul con las dos antenas y ojos ovalados, hombreras-caja con remaches. Una sola malla tras fusionar (1 draw call).
export function conchaVeinte() {
  const g = new THREE.Group(), LILA20 = 0x5c6ee0, REM = 0x1e2870;
  B(g, 1.3, 1.5, 1.1, AZUL20, 0, 0.75, 0); B(g, 1.1, 0.3, 0.95, GRANATE, 0, 1.6, 0); // tronco y cuello granate
  for (let i = 0; i < 3; i++) B(g, 1.34, 0.08, 1.14, TURQ, 0, 0.3 + i * 0.4, 0);
  bola(g, 0.6, 0.55, 0.55, AZUL20, 0, 2.05, 0); B(g, 0.7, 0.18, 0.1, NEGRO, 0, 1.85, 0.5); // casco y visera oscura
  for (const s of [-1, 1]) {
    const o = bola(g, 0.11, 0.18, 0.05, TURQ, s * 0.2, 2.08, 0.52); o.rotation.z = -s * 0.55;
    const a = piv(g, s * 0.25, 2.45, 0); a.rotation.z = -s * 0.32; B(a, 0.16, 1.0, 0.16, AZUL20, 0, 0.5, 0); pico(a, 0.1, 0.5, AZUL20, 0, 1.25, 0);
    B(g, 0.6, 0.85, 0.95, LILA20, s * 0.95, 1.2, 0); bola(g, 0.3, 0.18, 0.47, LILA20, s * 0.95, 1.63, 0);
    for (let f = 0; f < 4; f++) for (const z of [-0.3, 0, 0.3]) B(g, 0.08, 0.08, 0.08, REM, s * 1.26, 0.9 + f * 0.2, z);
  }
  fusionar(g); return g;
}

// ---- Scary Monsters: velociraptor azul turquesa, rayas azul marino, rejilla dorada en el vientre, corona de púas doradas y garras amarillas
function scaryMonsters() {
  const g = new THREE.Group();
  const r = raptorBloque({ cuerpo: 0x3a98b8, vientre: 0xa8e4ee, oscuro: 0x1a3a70, garra: 0xf0c020, extra: (cu, cab) => {
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; const pz = piv(cab, Math.sin(a) * 0.18, 0.18, -0.1 - Math.cos(a) * 0.04); pz.rotation.set(-0.35, 0, -a * 0.85); B(pz, 0.035, 0.34, 0.035, 0xe0a820, 0, 0.17, 0); B(pz, 0.08, 0.08, 0.08, 0xf0c020, 0, 0.36, 0); }
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { B(cu, 0.03, 0.5, 0.03, 0xe0c040, s * 0.285, 0.28, 0.5 + i * 0.16, -0.3); B(cu, 0.03, 0.03, 0.5, 0xe0c040, s * 0.285, 0.12 + i * 0.16, 0.66, -0.3); }
      for (let i = 0; i < 3; i++) B(cu, 0.03, 0.08, 0.2, 0x1a3a70, s * 0.165, 0.62 + i * 0.12, 0.95 + i * 0.05, 0.55); }
  } });
  r.position.y = 0.95; g.add(r); g.scale.setScalar(1.35); return g;
}

// ---- Oh! Lonesome Me: Mountain Tim troceado (sombrero de cebra, chal de leopardo, camisa gris, guantes morados) y unido por su cuerda
function ohLonesomeMe() {
  const g = new THREE.Group(), GRIS = 0x8a8a80, PANT = 0x5a5a62, LEO = 0xd8a040, PIEL = 0xe8b090, CUERDA = 0xb08a50, GUANTE = 0x5a48b0, BOTA = 0x4a3020;
  const leo = (p, w, h, d, x, y, z) => { B(p, w, h, d, LEO, x, y, z); for (let i = 0; i < 4; i++) B(p, 0.06, 0.06, 0.02, 0x3a2a10, x + (i - 1.5) * w / 4.5, y + (i % 2 ? 0.05 : -0.05), z + d / 2 + 0.005); };
  for (const s of [-1, 1]) { const dx = s * 0.18; B(g, 0.28, 0.16, 0.38, BOTA, dx, 0.08, 0.04); B(g, 0.26, 0.34, 0.28, PANT, dx + s * 0.03, 0.42, 0); B(g, 0.28, 0.36, 0.3, PANT, dx, 0.88, 0.02); }
  B(g, 0.64, 0.16, 0.34, 0x8a4a28, 0, 1.2, 0); for (let i = 0; i < 6; i++) B(g, 0.04, 0.1, 0.03, 0xd0a040, -0.25 + i * 0.1, 1.2, 0.18); // cinto de balas
  B(g, 0.62, 0.3, 0.34, GRIS, 0.04, 1.5, 0, 0, 0, 0.08); B(g, 0.7, 0.34, 0.36, GRIS, 0, 1.92, 0); B(g, 0.16, 0.3, 0.03, PIEL, 0, 1.96, 0.18, 0, 0, 0);
  leo(g, 0.86, 0.14, 0.4, 0, 2.17, 0); for (const s of [-1, 1]) leo(g, 0.26, 0.24, 0.3, s * 0.52, 2.04, 0);
  for (const s of [-1, 1]) { B(g, 0.2, 0.32, 0.22, GRIS, s * 0.6, 1.72, 0.04); B(g, 0.18, 0.3, 0.2, GRIS, s * 0.68, 1.3, 0.08); B(g, 0.2, 0.16, 0.22, GUANTE, s * 0.7, 1.05, 0.1); }
  B(g, 0.46, 0.46, 0.44, PIEL, 0, 2.62, 0); B(g, 0.48, 0.14, 0.46, 0xd8c070, 0, 2.86, -0.02); B(g, 0.5, 0.24, 0.1, 0xd8c070, 0, 2.62, -0.22); B(g, 0.46, 0.08, 0.04, 0x8a6a30, 0, 2.48, 0.22);
  for (const s of [-1, 1]) { B(g, 0.1, 0.07, 0.03, 0xffffff, s * 0.1, 2.66, 0.225); B(g, 0.05, 0.05, 0.02, 0x3a90c0, s * 0.1, 2.66, 0.24); }
  B(g, 1.04, 0.06, 0.94, 0xe8e8e8, 0, 3.02, 0); for (const s of [-1, 1]) B(g, 0.18, 0.06, 0.84, 0xe8e8e8, s * 0.52, 3.08, 0, 0, 0, -s * 0.4);
  for (let i = 0; i < 6; i++) B(g, 0.09, 0.36, 0.5, i % 2 ? 0xe8e8e8 : 0x222222, -0.225 + i * 0.09, 3.2, 0); for (let i = 0; i < 4; i++) B(g, 0.08, 0.065, 0.9, 0x222222, -0.42 + i * 0.28, 3.03, 0); B(g, 0.56, 0.06, 0.52, 0x8a6a30, 0, 3.06, 0);
  B(g, 0.05, 2.9, 0.05, CUERDA, 0, 1.5, 0.22); for (const s of [-1, 1]) { B(g, 0.05, 0.9, 0.05, CUERDA, s * 0.18, 0.5, 0.2); B(g, 0.6, 0.05, 0.05, CUERDA, s * 0.4, 2.0, 0.22, 0, 0, s * 0.5); }
  arco(g, 0.36, 0.035, Math.PI * 2, CUERDA, -0.95, 1.4, 0.1, 0, 0.5, 0); arco(g, 0.3, 0.035, Math.PI * 2, CUERDA, -0.95, 1.42, 0.14, 0, 0.6, 0);
  fusionar(g); g.scale.setScalar(1.2); return g;
}

// ---- Cream Starter: atomizador dorado con rejilla de agujeros y tubo de carne rosa, en la mano
function creamStarter() {
  const g = new THREE.Group(), DOR = 0xd8b038, PIEL = 0xe8b898, CARNE = 0xe89aa8;
  const k = piv(g, 0, 1.6, 0); k.rotation.z = -0.25;
  disco(k, 0.27, 0.62, DOR, 0, 0, 0); disco(k, 0.22, 0.12, 0xb08820, 0, 0.36, 0); B(k, 0.2, 0.16, 0.2, DOR, 0, 0.5, 0); B(k, 0.08, 0.08, 0.24, 0x806010, 0, 0.5, 0.18);
  for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.4; B(k, 0.05, 0.05, 0.02, 0x5a4010, Math.sin(a) * 0.27, -0.2 + f * 0.11, Math.cos(a) * 0.27, 0, a, 0); }
  for (let i = 0; i < 4; i++) B(k, 0.12, 0.12, 0.62, PIEL, -0.28, 0.18 - i * 0.14, 0); B(k, 0.36, 0.5, 0.3, PIEL, 0.3, -0.05, 0.02); B(k, 0.12, 0.26, 0.12, PIEL, 0.06, 0.5, 0.14, 0.4); // mano
  let x = 0, y = 0.5, z = 0.32; for (let i = 0; i < 12; i++) { const a = i * 0.32; x += Math.sin(a) * 0.12; y += Math.cos(a * 0.8) * 0.06 - 0.05; z += 0.13; B(k, 0.1, 0.1, 0.16, CARNE, x, y, z, 0, Math.sin(a) * 0.6, 0); }
  B(k, 0.32, 0.24, 0.3, 0xf0a8c0, x, y, z + 0.14);
  fusionar(g); g.scale.setScalar(1.5); return g;
}

// ---- Hey Ya!: máscara-calavera beige con cuencas oscuras y dientes, rastas verdes de cuentas, tela morada; en el hombro de Pocoloco
function heyYa() {
  const g = new THREE.Group(), BEIGE = 0xd8b890, VERDE = 0xa8d040, VERDE_O = 0x3a6a20, MORADO = 0x9a80d0;
  B(g, 0.5, 0.36, 0.4, MORADO, 0, 0.4, 0); B(g, 0.6, 0.12, 0.46, MORADO, 0, 0.24, 0.02); for (const s of [-1, 1]) B(g, 0.14, 0.22, 0.14, BEIGE, s * 0.12, 0.1, 0.06);
  const h = piv(g, 0, 0.92, 0); h.rotation.z = 0.15;
  B(h, 0.66, 0.5, 0.62, BEIGE, 0, 0.08, 0); B(h, 0.5, 0.2, 0.5, BEIGE, 0, 0.38, -0.02); B(h, 0.4, 0.3, 0.3, BEIGE, 0.04, -0.28, 0.22); // cráneo y morro alargado
  for (const s of [-1, 1]) { bola(h, 0.085, 0.095, 0.03, NEGRO, s * 0.15, 0.12, 0.31); /* cuencas redondas */ B(h, 0.06, 0.06, 0.04, NEGRO, s * 0.05, -0.1, 0.37); }
  for (let i = 0; i < 5; i++) B(h, 0.05, 0.07, 0.03, 0xf8f0e0, -0.12 + i * 0.065, -0.3, 0.38); B(h, 0.34, 0.04, 0.03, NEGRO, 0.04, -0.36, 0.37);
  for (const [x, y] of [[0.24, -0.06], [0.28, 0.0], [0.2, -0.14]]) B(h, 0.04, 0.04, 0.03, VERDE, x, y, 0.315);
  // P6 (ref. hey_ya_1): rastas finas y largas que cuelgan por los lados y la nuca, rayadas verde claro/oscuro, con aro verde en la raíz
  for (let i = 0; i < 13; i++) { const a = -1.7 + i * (3.4 / 12), r = piv(h, Math.sin(a) * 0.34, 0.22 + (i % 2) * 0.08, -Math.cos(a) * 0.32); r.rotation.set(-Math.cos(a) * 0.3, 0, Math.sin(a) * (0.35 + (i % 3) * 0.12));
    B(r, 0.1, 0.06, 0.1, VERDE, 0, 0, 0); for (let j = 0; j < 9; j++) B(r, 0.045, 0.085, 0.045, j % 2 ? VERDE_O : VERDE, Math.sin(j * 0.9 + i) * 0.025, -0.08 - j * 0.085, 0); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) B(h, 0.03, 0.06, 0.24, VERDE, s * 0.335, 0.26 - k * 0.09, -0.1); // aros laterales
  for (let i = 0; i < 4; i++) pico(h, 0.025, 0.07, 0xf8f0e0, -0.08 + i * 0.07, -0.25, 0.375, Math.PI); // colmillos de arriba
  B(h, 0.34, 0.06, 0.36, VERDE, 0, 0.5, -0.04);
  fusionar(g); g.userData.offset = [0.5, 0.2, 1.95]; g.scale.setScalar(0.9); return g;
}

// ---- Mandom: reloj con agujas doradas, saco rosa con remaches y tubos rosas (Stand de Ringo, pasivo)
function mandom() { // R4 (ficha): masa encorvada de placas de armadura rosas atravesada por tubos que entran por argollas doradas, joroba de red con tachuelas sobre el hombro y la aguja de reloj dorada cruzando en diagonal con marcas cuadradas y triángulo
  const g = new THREE.Group(), TUBO = 0xc0607a, PLACA = 0xb86890, PLACA_O = 0x8a4068, SACO = 0xa04a78, RED = 0x6a2a50, OROM = 0xe8b830, ORO_C = 0xfff0a0, ARG = 0xc09838;
  // cuerpo: placas apiladas en forma de torso encorvado (hombros anchos, cintura estrecha)
  B(g, 0.9, 0.6, 0.6, PLACA, 0, 1.15, -0.05, 0.15); B(g, 1.25, 0.6, 0.7, PLACA, 0, 1.7, -0.1, 0.25); B(g, 1.5, 0.5, 0.75, PLACA, 0, 2.2, -0.2, 0.35);
  for (const [x, y, z, w, h, r] of [[-0.45, 1.15, 0.27, 0.36, 0.42, 0.1], [0.42, 1.2, 0.27, 0.34, 0.4, -0.1], [-0.5, 1.75, 0.3, 0.42, 0.46, 0.15], [0.5, 1.7, 0.3, 0.4, 0.46, -0.12], [0.1, 2.25, 0.2, 0.5, 0.36, 0.05]])
    { B(g, w, h, 0.08, PLACA_O, x, y, z, 0.15, 0, r); B(g, w * 0.7, h * 0.6, 0.06, PLACA, x, y, z + 0.05, 0.15, 0, r); } // placas cuadradas en relieve
  for (const s of [-1, 1]) { B(g, 0.5, 0.42, 0.6, PLACA, s * 0.9, 2.15, -0.15, 0.2, 0, -s * 0.35); B(g, 0.3, 0.9, 0.34, PLACA_O, s * 0.95, 1.55, 0.05, 0.2, 0, -s * 0.15); } // hombreras y brazos de placas
  // joroba de red con tachuelas doradas sobre el hombro izquierdo
  const jx = -0.6, jy = 2.65, jz = -0.25; bola(g, 0.55, 0.5, 0.45, SACO, jx, jy, jz);
  for (let f = -2; f <= 2; f++) for (let i = -2; i <= 2; i++) { const x = i * 0.18, y = f * 0.17, k = 1 - (x * x / 0.3 + y * y / 0.25); if (k <= 0.05) continue;
    bola(g, 0.055, 0.055, 0.055, 0xd8a840, jx + x, jy + y, jz + 0.45 * Math.sqrt(k) + 0.01); }
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) B(g, 0.035, 0.8, 0.03, RED, jx + i * 0.22, jy, jz + 0.42 - Math.abs(i) * 0.1, 0, 0, s * 0.65); // red en rombos
  // tubos: salen de argollas en las placas y dan la vuelta al cuerpo
  for (let i = 0; i < 8; i++) { const lado = i % 2 ? 1 : -1, r = 0.28 + (i % 3) * 0.08, x = lado * (0.55 + (i % 3) * 0.12), y = 1.0 + i * 0.2, z = 0.32 - (i % 3) * 0.1;
    arco(g, r, 0.055, Math.PI * 1.25, TUBO, x, y, z, 0.3, lado * 0.6, lado > 0 ? -1.3 : 1.0); B(g, 0.12, 0.08, 0.12, ARG, x - lado * r * 0.6, y - r * 0.4, z + 0.02, 0, 0, R45); }
  // aguja de reloj: cruza el pecho en diagonal, con su eje dorado y las marcas «60» (cuadrado + triángulo) y «5»
  const aguja = piv(g, 0.1, 1.25, 0.5); aguja.rotation.z = -0.5;
  B(aguja, 0.09, 2.5, 0.05, OROM, 0, 0.7, 0); B(aguja, 0.04, 2.4, 0.06, ORO_C, 0, 0.7, 0.01); pico(aguja, 0.07, 0.2, OROM, 0, 2.03, 0); disco(aguja, 0.16, 0.06, OROM, 0, 0, 0.02, Math.PI / 2); disco(aguja, 0.08, 0.08, ORO_C, 0, 0, 0.04, Math.PI / 2);
  B(g, 0.24, 0.24, 0.05, OROM, -0.22, 2.45, 0.42); B(g, 0.14, 0.14, 0.06, ORO_C, -0.22, 2.45, 0.43); pico(g, 0.14, 0.2, OROM, -0.22, 2.74, 0.42, Math.PI); // «60»
  B(g, 0.24, 0.24, 0.05, OROM, 0.55, 2.3, 0.35); B(g, 0.14, 0.14, 0.06, ORO_C, 0.55, 2.3, 0.36); // «5»
  fusionar(g); return g;
}

// ---- Catch the Rainbow: capucha y gabardina morado oscuro con ojales dorados, máscara-calavera blanca con franjas arcoíris y rizo rubio arriba; pantalón con lunares
function catchTheRainbow() {
  const g = new THREE.Group(), CAPA = 0x2e2860, CAPA_O = 0x1c1840, BLANCO = 0xe8e8f0, PANT = 0xd0d0dc;
  for (const s of [-1, 1]) { B(g, 0.26, 0.9, 0.28, PANT, s * 0.18, 0.55, 0); B(g, 0.28, 0.14, 0.38, 0x7a7a8a, s * 0.18, 0.07, 0.04); for (const [y, z] of [[0.3, 0.15], [0.6, 0.15], [0.85, 0.15]]) { disco(g, 0.06, 0.03, 0x8a7050, s * 0.18 + (y > 0.5 ? 0.05 : -0.05), y, z, Math.PI / 2); disco(g, 0.06, 0.03, 0x8a7050, s * 0.32, y + 0.12, 0, 0, 0, Math.PI / 2); } }
  B(g, 0.9, 0.5, 0.52, CAPA, 0, 1.15, 0); B(g, 0.8, 0.5, 0.48, CAPA, 0, 1.6, 0); B(g, 0.84, 0.36, 0.5, CAPA, 0, 2.02, 0); B(g, 0.06, 1.2, 0.03, CAPA_O, 0, 1.4, 0.26);
  for (let f = 0; f < 5; f++) for (const s of [-1, 1]) { disco(g, 0.05, 0.03, 0xd8b048, s * 0.14, 1.0 + f * 0.24, 0.27, Math.PI / 2); disco(g, 0.025, 0.04, CAPA_O, s * 0.14, 1.0 + f * 0.24, 0.275, Math.PI / 2); } // ojales dorados
  for (const s of [-1, 1]) { B(g, 0.26, 0.6, 0.3, CAPA, s * 0.52, 1.8, 0); B(g, 0.22, 0.4, 0.24, 0x8a8a96, s * 0.56, 1.36, 0.08); for (let i = 0; i < 4; i++) B(g, 0.04, 0.18, 0.04, 0xe0a878, s * 0.5 + (i - 1.5) * 0.05, 1.08, 0.14); }
  B(g, 0.68, 0.7, 0.62, CAPA, 0, 2.5, -0.04); B(g, 0.58, 0.18, 0.52, CAPA_O, 0, 2.88, -0.06); // capucha
  // P7: máscara-calavera redondeada (cráneo + mandíbula) con cuencas grandes y franjas arcoíris en diagonal sobre la boca
  bola(g, 0.3, 0.3, 0.16, BLANCO, 0, 2.56, 0.26); B(g, 0.38, 0.24, 0.1, BLANCO, 0, 2.3, 0.3); // R4: calavera más grande para que se lea de lejos
  for (const s of [-1, 1]) bola(g, 0.095, 0.1, 0.03, NEGRO, s * 0.12, 2.6, 0.4); B(g, 0.06, 0.07, 0.03, NEGRO, 0, 2.47, 0.41);
  [0xe070c0, 0x50c060, 0xf0d040, 0x50b0f0].forEach((c, i) => B(g, 0.36, 0.045, 0.03, c, 0, 2.38 - i * 0.05, 0.36)); // franjas arcoíris horizontales sobre la boca
  for (let i = 0; i < 5; i++) B(g, 0.22, 0.7 - (i % 2) * 0.25, 0.06, i % 2 ? CAPA_O : CAPA, -0.4 + i * 0.2, 0.75, -0.3 - (i % 2) * 0.04, 0.25, 0, (i - 2) * 0.12); // faldones de la gabardina al viento
  let y = 2.96, x = 0; for (let i = 0; i < 5; i++) { B(g, 0.16 - i * 0.02, 0.18, 0.16 - i * 0.02, 0xe8d8a0, x, y, -0.04, 0, 0, 0.4 - i * 0.25); x += Math.sin(0.4 - i * 0.4) * 0.12; y += 0.15; } B(g, 0.12, 0.08, 0.12, 0xa08030, 0, 2.94, -0.04);
  for (let i = 0; i < 10; i++) bola(g, 0.06, 0.08, 0.06, 0x9ad8ff, Math.sin(i * 2.4) * 1.0, 0.6 + (i * 0.37) % 2.6, Math.cos(i * 2.4) * 0.7); // gotas de lluvia suspendidas
  fusionar(g); return g;
}

// Figura de cada Stand (grupo con origen en el suelo, mirando a +z). v = stand.visual (se ignora el color: cada figura usa la paleta de su ficha)
export const FIGURAS = {
  tusk: (v, act = 1) => act === 4 ? tusk4() : tusk(v, act),
  ball_breaker: ballBreaker,
  scary_monsters: scaryMonsters,
  oh_lonesome_me: ohLonesomeMe,
  cream_starter: creamStarter,
  hey_ya: heyYa,
  twentieth_century_boy: twentieth,
  d4c,
  mandom,
  catch_the_rainbow: catchTheRainbow,
};

// Convierte una figura en fantasmal: materiales propios semitransparentes con un leve brillo del color de aura
// (P1: menos transparencia y brillo que antes para que se lean los colores de la ficha).
export function fantasma(g, aura) {
  const mats = [];
  g.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const m = o.material.clone(); m.userData.propio = true; m.transparent = true; m.depthWrite = false;
    const base = m.isMeshBasicMaterial ? 0.6 : 0.8;
    if (m.emissive) { m.emissive.setHex(aura); m.emissiveIntensity = 0.22; }
    m.opacity = base; o.material = m; mats.push([m, base]);
  });
  g.userData.mats = mats; return g;
}
export function setOpacidad(g, k) { for (const [m, b] of g.userData.mats || []) m.opacity = b * k; }
export function dispose(g) { g.traverse(c => { if (c.material?.dispose) c.material.dispose(); }); }
