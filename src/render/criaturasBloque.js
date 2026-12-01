// O13/O14 (estilo bloque, directiva 2026-11-30): criaturas de bloques por código que sustituyen a los GLB Quaternius
// (raptor de Scary Monsters y bisonte de la estampida). Mismas reglas que bloque.js: cajas limpias, color liso, fusionadas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { B, piv, fusionar, mesh, tex, matTex } from './bloque.js';
import { hornearPiezas } from './ciudadBloque.js';

// ---- O13: velociraptor de Scary Monsters. Mira a +Z, origen en la cadera. Opciones:
// montado: piernas abiertas a horcajadas (Diego sobre su caballo); casco: color del casco de jockey de Diego (o null);
// cuerpo/vientre/oscuro: colores (la figura de Stand usa los del Stand).
// userData.mixer.update(dt) anima cola, mandíbula y cabeza (misma interfaz que el AnimationMixer del GLB al que sustituye).
export function raptorBloque({ montado = false, casco = null, cuerpo = 0x3fa04a, vientre = 0x8fdc6a, oscuro = 0x23662c, garra = 0xf4f0e0, extra = null, torso = cuerpo, muslo = cuerpo, brazo = cuerpo, ojo = 0xffd23a, pupila = 0x101010, cabeza = 1 } = {}) {
  const g = new THREE.Group(), r = piv(g, 0, 0, 0);
  // tronco: pelvis + pecho algo más alto (postura horizontal con el pecho erguido)
  B(r, 0.62, 0.6, 0.9, torso, 0, 0.12, 0.05, -0.12);
  B(r, 0.56, 0.62, 0.62, torso, 0, 0.3, 0.68, -0.3);
  B(r, 0.5, 0.16, 1.1, vientre, 0, -0.14, 0.35, -0.2);
  for (let i = 0; i < 4; i++) B(r, 0.14, 0.1, 0.22, oscuro, 0, 0.45 + i * 0.05, -0.25 + i * 0.3, -0.2); // franjas del lomo
  // cuello y cabeza
  B(r, 0.32, 0.6, 0.34, cuerpo, 0, 0.72, 1.0, 0.55);
  B(r, 0.24, 0.5, 0.06, vientre, 0, 0.64, 1.14, 0.55);
  const cab = piv(r, 0, 1.02, 1.18); cab.scale.setScalar(cabeza);
  B(cab, 0.44, 0.38, 0.58, cuerpo, 0, 0, 0.14);
  B(cab, 0.34, 0.24, 0.42, cuerpo, 0, -0.04, 0.6);
  B(cab, 0.36, 0.06, 0.5, oscuro, 0, 0.17, 0.3); // ceja/cresta
  for (const s of [-1, 1]) {
    B(cab, 0.03, 0.12, 0.14, ojo, s * 0.225, 0.05, 0.22); B(cab, 0.035, 0.08, 0.05, pupila, s * 0.23, 0.05, 0.25); // ojo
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
    B(c, 0.11, 0.26, 0.12, brazo, 0, -0.12, 0);
    for (let i = 0; i < 3; i++) B(c, 0.03, 0.12, 0.03, garra, (i - 1) * 0.035, -0.3, 0.03);
  }
  // patas: muslo -> espinilla -> metatarso + pie con garra en hoz
  for (const s of [-1, 1]) {
    const cad = piv(r, s * 0.3, -0.02, 0.05);
    if (montado) cad.rotation.set(-1.0, 0, s * 0.55); else cad.rotation.x = -0.6;
    B(cad, 0.26, 0.5, 0.36, muslo, 0, -0.22, 0);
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

// N00 (directiva 2026-12-01): Diego transformado por Scary Monsters. No es un dinosaurio genérico ni un Stand aparte:
// es el propio Diego hecho raptor. Piel turquesa de su jersey con la rejilla dorada (que en el Stand es la del vientre),
// rayas azul marino del lomo, ojos verdes con ceja dura y labios verde oscuro, casco de jockey con «DIO» y colgantes,
// melena rubia por los lados y la nuca, púas doradas del Stand saliendo del casco, guantes marrones y muslos beige.
const PIEL_D = 0x4aaec4, VIENTRE_D = 0xa8e4ee, MARINO = 0x1a3a70, ORO = 0xe0b830;
const decalD = (p, w, h, t, x, y, z, ry = 0) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }), p, x, y, z, 0, ry);
export function raptorDiego({ montado = false, pelo = 0xf0d070, casco = 0x5ab0b8 } = {}) {
  const rejilla = matTex('escamasDiego', tex('escamasDiego', 64, 64, g => {
    g.fillStyle = '#4aaec4'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3e9cb4'; for (let y = 0; y < 64; y += 8) for (let x = (y / 8 % 2) * 4; x < 64; x += 8) g.fillRect(x, y, 4, 3); // escamas
    g.strokeStyle = '#e0c860'; g.lineWidth = 2.5; for (let i = -64; i < 128; i += 21) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); }
  }));
  const dio = tex('dio', 64, 24, g => { g.font = 'bold 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#1a4a50'; g.strokeText('DIO', 32, 13); g.fillStyle = '#d8f8f8'; g.fillText('DIO', 32, 13); });
  const cOsc = new THREE.Color(casco).multiplyScalar(0.75).getHex();
  return raptorBloque({ montado, cuerpo: PIEL_D, vientre: VIENTRE_D, oscuro: MARINO, garra: 0xf0c020, torso: rejilla, muslo: 0xd8c8a0, brazo: 0xa06a2a,
    ojo: 0xf4f4f0, pupila: 0x2a8a4a, cabeza: 1.3, extra: (r, cab) => {
      // cuello alto del jersey y rayas marino del cuello (como el Stand)
      B(r, 0.42, 0.24, 0.44, rejilla, 0, 0.5, 0.86, 0.55);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(r, 0.03, 0.06, 0.2, MARINO, s * 0.165, 0.68 + i * 0.12, 0.98 + i * 0.06, 0.55);
      // cara de Diego: ceja dura inclinada, labios verde oscuro, boca roja
      for (const s of [-1, 1]) { B(cab, 0.05, 0.045, 0.2, 0x8a7030, s * 0.23, 0.14, 0.22, 0.25); B(cab, 0.03, 0.035, 0.42, 0x3a6a2a, s * 0.172, -0.15, 0.6); }
      B(cab, 0.26, 0.03, 0.4, 0xa03030, 0, -0.165, 0.6);
      // casco de jockey con «DIO» delante, detrás y a los lados; visera y colgantes
      B(cab, 0.52, 0.2, 0.54, casco, 0, 0.28, 0.06); B(cab, 0.42, 0.08, 0.44, casco, 0, 0.41, 0.06); B(cab, 0.44, 0.04, 0.2, cOsc, 0, 0.2, 0.42, 0.12);
      decalD(cab, 0.4, 0.15, dio, 0, 0.29, 0.335); decalD(cab, 0.4, 0.15, dio, 0, 0.29, -0.215, Math.PI);
      for (const s of [-1, 1]) { decalD(cab, 0.36, 0.13, dio, s * 0.265, 0.29, 0.06, s * Math.PI / 2);
        B(cab, 0.025, 0.24, 0.025, 0x2a2a2a, s * 0.27, 0.08, -0.02); B(cab, 0.04, 0.12, 0.09, 0xc8c8b0, s * 0.275, -0.08, -0.02); }
      // púas doradas de Scary Monsters asomando por detrás del casco
      for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, e = new THREE.Euler(-0.8, 0, -a * 0.9), o = new THREE.Vector3(Math.sin(a) * 0.2, 0.34, -0.16);
        const p1 = new THREE.Vector3(0, 0.13, 0).applyEuler(e).add(o), p2 = new THREE.Vector3(0, 0.27, 0).applyEuler(e).add(o);
        B(cab, 0.03, 0.26, 0.03, ORO, p1.x, p1.y, p1.z, e.x, e.y, e.z); B(cab, 0.07, 0.07, 0.07, 0xf0c020, p2.x, p2.y, p2.z, e.x, e.y, e.z); }
      // melena rubia lisa: mechones sobre la frente, a los lados hasta la mandíbula y por la nuca
      for (let i = 0; i < 4; i++) B(cab, 0.09, 0.12, 0.05, pelo, -0.15 + i * 0.1, 0.14 - (i % 2) * 0.03, 0.44, 0, 0, -0.3);
      for (const s of [-1, 1]) { B(cab, 0.07, 0.36, 0.34, pelo, s * 0.25, -0.02, -0.02); B(cab, 0.07, 0.2, 0.08, pelo, s * 0.25, -0.16, 0.18, 0, 0, s * 0.1); }
      for (let i = 0; i < 5; i++) B(cab, 0.1, 0.42 + (i % 2) * 0.1, 0.06, pelo, -0.2 + i * 0.1, -0.08 - (i % 2) * 0.05, -0.19, 0.35);
      fusionarTex(r); fusionarTex(cab);
    } });
}
// Une las mallas texturizadas hermanas que comparten material (rejilla del torso, letreros «DIO»): menos draw calls.
function fusionarTex(n) {
  const por = new Map(); for (const c of n.children) if (c.isMesh && !c.children.length && c.material.map) { if (!por.has(c.material.map)) por.set(c.material.map, []); por.get(c.material.map).push(c); }
  for (const ms of por.values()) { if (ms.length < 2) continue;
    const gs = ms.map(c => { c.updateMatrix(); const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(c.matrix); return g; });
    const mg = mergeGeometries(gs); gs.forEach(g => g.dispose()); if (!mg) continue; ms.forEach(c => n.remove(c)); n.add(new THREE.Mesh(mg, ms[0].material)); }
}

// Raptor para el modelo del corredor (Diego transformado). Origen = el de `rider` (0,4 sobre las caderas del jinete).
export function raptorJinete(montado, d = null) {
  const g = d?.look ? raptorDiego({ montado, pelo: d.look.pelo, casco: d.look.acento }) : raptorDiego({ montado });
  g.position.set(0, montado ? -0.32 : -0.18, montado ? -0.3 : 0); g.scale.setScalar(montado ? 0.74 : 0.95); // montado: algo atrás, sin tapar la cabeza del caballo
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
