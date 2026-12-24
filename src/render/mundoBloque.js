// MUNDO dibujado: escenas y detalles a los lados (race/mundo.js), público, animales que huyen, túneles, tren por la vía elevada,
// géiseres/remolinos y aire (nieve, polen, luciérnagas…). Todo instanciado; de lo que hay por el mapa solo se envía a la GPU la ventana cercana.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';
import { gente } from './gradas.js';
import { MODELOS } from './mundoModelos.js';
import { TUNEL, LANZADOR } from '../race/piezas.js';
const mz = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const uFoco = { value: new THREE.Vector3() }, uT = { value: 0 };

// Material de lo lejano: encoge hasta desaparecer en el borde de la ventana, sin saltos.
function matVentana(lejos) { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.uFoco = uFoco; s.vertexShader = 'uniform vec3 uFoco;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vec3 iw = instanceMatrix[3].xyz; transformed *= 1.0 - smoothstep(${(lejos * 0.86).toFixed(1)}, ${lejos.toFixed(1)}, distance(iw.xz, uFoco.xz)); transformed *= smoothstep(3.0, 6.5, distance(iw.xz, cameraPosition.xz)); // nada de árboles pegados a la cámara`); }; return m; }
// Instancias ordenadas por z: en cada momento solo se dibuja el tramo [z − atrás, z + lejos].
class Ventana {
  constructor(padre, geo, mat, lista, lejos, { sombra = true, nombre = '' } = {}) {
    lista.sort((a, b) => a.z - b.z); this.n = lista.length; this.zs = Float32Array.from(lista, q => q.z); this.todas = new Float32Array(this.n * 16); this.lejos = lejos; this.a = this.b = -1; const o = new THREE.Object3D();
    lista.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.g || 0, 0); o.scale.setScalar(q.e || 1); o.updateMatrix(); o.matrix.toArray(this.todas, i * 16); });
    let max = 0; for (let i = 0, j = 0; i < this.n; i++) { while (this.zs[i] - this.zs[j] > lejos + 40) j++; max = Math.max(max, i - j + 1); }
    this.im = new THREE.InstancedMesh(geo, mat, max); this.im.frustumCulled = false; this.im.count = 0; this.im.castShadow = sombra; this.im.receiveShadow = true; this.im.name = nombre; if (!sombra) this.im.userData.superficie = true; padre.add(this.im);
  }
  update(z) { const Z = this.zs, busca = v => { let a = 0, b = this.n; while (a < b) { const m = (a + b) >> 1; if (Z[m] < v) a = m + 1; else b = m; } return a; }, a = busca(z - 34), b = busca(z + this.lejos); if (a === this.a && b === this.b) return; this.a = a; this.b = b; this.im.instanceMatrix.array.set(this.todas.subarray(a * 16, b * 16)); this.im.instanceMatrix.needsUpdate = true; this.im.count = b - a; }
}

// ---- Túneles ---------------------------------------------------------------------------------------------------------
// Perfil por bioma: colores de pared/techo/costilla, luz y adornos. Se construye anilla a anilla siguiendo la ruta.
const PIEL = {
  playa: { pared: [0x8a5f3a, 0x9c6e45], techo: [0x7a5230, 0x8a5f3a], cost: 0x5a3a22, fuera: [0x6a4528, 0x7a5232], luz: 0xffd27a, nombre: 'EL NAUFRAGIO' },
  desierto: { pared: [0x7a4a2c, 0x6a3e24], techo: [0x5e3820, 0x6a3e24], cost: 0xa87a48, fuera: [0xb4552f, 0xc8683a], luz: 0xffb84a, nombre: 'MINA PERDIDA' },
  montana: { pared: [0x5a5f6e, 0x4c5160], techo: [0x434856, 0x4c5160], cost: 0x6a7080, fuera: [0x7a7f8a, 0x8d9098], luz: 0x7ae8ff, nombre: 'CUEVA DE CRISTAL' },
  llanura: { pared: [0xb83228, 0xc8402f], techo: [0x8a5f38, 0x7a5230], cost: 0xf6f0e6, fuera: [0xa82c22, 0xb83228], luz: 0xffd88a, nombre: 'EL GRANERO' },
  pantano: { pared: [0x6a5238, 0x7a6244], techo: [0x5a4630, 0x6a5238], cost: 0x4a3a26, fuera: [0x4e3e2a, 0x5a4a32], luz: 0x9aff9a, nombre: 'TRONCO HUECO' },
  invierno: { pared: [0xa8d8f4, 0x8cc4ea], techo: [0xc4e8fa, 0xa8d8f4], cost: 0xe8f8ff, fuera: [0xf4faff, 0xdcecf8], luz: 0xbef0ff, nombre: 'CUEVA DE HIELO' },
  ciudad: { pared: [0x9a4a36, 0xa8543e], techo: [0x7a3a2a, 0x8a4432], cost: 0xd8c8a8, fuera: [0x8a8078, 0x9a9088], luz: 0xffe6a0, nombre: 'PASO SUBTERRÁNEO' },
};
function cartelTunel(txt, col) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const pinta = () => { g.fillStyle = '#2a1c18'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#' + new THREE.Color(col).getHexString(); g.lineWidth = 8; g.strokeRect(6, 6, 500, 84); g.fillStyle = '#ffe9b0'; g.font = '54px Rye,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 50, 470); t.needsUpdate = true; }; pinta(); document.fonts?.load?.('54px Rye').then(pinta).catch(() => {}); return t; }
let _texB; const texBrillo = () => { if (_texB) return _texB; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (_texB = new THREE.CanvasTexture(c)); };
function buildTunel(t, stage, alt) {
  const S = PIEL[stage.decor] || PIEL.llanura, p = [], luces = [], N = t.pts.length, A = TUNEL.medio, H = 8.6, G = new THREE.Group(), y = i => alt(t.pts[i].x, t.pts[i].z);
  const pon = (l, i, w, h, d, c, dx, dy, dz = 0, rz = 0, rx = 0) => { const q = t.pts[i], s = Math.sin(q.h), k = Math.cos(q.h); l.push([w, h, d, c, q.x + k * dx + s * dz, y(i) + dy, q.z - s * dx + k * dz, q.h, rx, rz]); };
  // Sección: pared vertical, chaflán y techo (herradura). Pieza un pelín más larga que el paso para que no haya rendijas en la curva.
  for (let i = 0; i < N; i++) { const a = t.pts[Math.max(0, i - 1)], b = t.pts[Math.min(N - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) / (i && i < N - 1 ? 2 : 1) + 0.75, k = i % 2;
    for (const s of [-1, 1]) { pon(p, i, 1.1, 5.4, L, S.pared[k], s * (A + 0.55), 2.5); pon(p, i, 3.9, 0.9, L, S.techo[k], s * (A - 1.05), 6.3, 0, -s * 0.95); pon(p, i, 2.3, 6.6, L, S.fuera[(i + (s > 0)) % 2], s * (A + 2.2), 2.7); }
    pon(p, i, A * 2 - 3.6, 0.9, L, S.techo[1 - k], 0, H - 0.55); pon(p, i, A * 2 - 1, 1.5, L, S.fuera[k], 0, H + 0.5); for (const s of [-1, 1]) pon(p, i, 4.6, 1.6, L, S.fuera[1 - k], s * (A - 0.2), 7.2, 0, -s * 0.85);
    if (i % 3 === 0) { for (const s of [-1, 1]) { pon(p, i, 0.7, 6, 0.8, S.cost, s * (A - 0.1), 2.8); pon(p, i, 4, 0.7, 0.8, S.cost, s * (A - 1.75), 6.2, 0, -s * 0.95); } pon(p, i, A * 2 - 4, 0.7, 0.8, S.cost, 0, H - 1.05); }
    if (i % 3 === 1) for (const s of [-1, 1]) adornos(stage.decor, p, luces, pon, i, s, A, H, S);
  }
  // Bocas: marco grande con luces y cartel
  for (const [i, dz] of [[0, -1.6], [N - 1, 1.6]]) { for (const s of [-1, 1]) { pon(p, i, 2, 9.4, 1.6, S.cost, s * (A + 1.5), 4.5, dz); pon(p, i, 2.6, 0.9, 2.2, mz(S.cost, 0x000000, 0.25), s * (A + 1.5), 0.4, dz); pon(p, i, 2.6, 0.9, 2.2, mz(S.cost, 0x000000, 0.25), s * (A + 1.5), 9.3, dz); pon(luces, i, 0.7, 0.9, 0.7, S.luz, s * (A - 0.4), 6.3, dz * 1.6); } pon(p, i, A * 2 + 6, 1.5, 1.7, S.cost, 0, 9.4, dz); pon(p, i, A * 2 + 2, 0.7, 1.9, mz(S.cost, 0x000000, 0.25), 0, 10.4, dz);
    for (let q = -3; q <= 3; q++) pon(luces, i, 0.42, 0.42, 0.42, q % 2 ? 0xffffff : S.luz, q * 2, 8.5, dz * 1.65); }
  const m = new THREE.Mesh(hornear(p), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; m.name = 'tunel'; G.add(m); const l = new THREE.Mesh(hornear(luces), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); l.name = 'tunelLuz'; G.add(l);
  { const pos = [], uv = [], idx = [], quad = (P, u, v) => { const b = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(P[0] + u[0] * i + v[0] * j, P[1] + u[1] * i + v[1] * j, P[2] + u[2] * i + v[2] * j); uv.push((i + 1) / 2, (j + 1) / 2); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (let i = 1; i < N; i += 3) for (const s of [-1, 1]) { const q = t.pts[i], sn = Math.sin(q.h), k = Math.cos(q.h), x = q.x + k * s * (A - 2.6), z = q.z - sn * s * (A - 2.6); quad([x, alt(x, z) + 0.16, z], [k * 4.6, 0, -sn * 4.6], [sn * 4.6, 0, k * 4.6]); quad([q.x + k * s * (A - 0.08), y(i) + 4, q.z - sn * s * (A - 0.08)], [sn * 3.4, 0, k * 3.4], [0, 3.2, 0]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: texBrillo(), color: S.luz, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); b.renderOrder = 2; G.add(b); } // charcos de luz de los faroles
  const q0 = t.pts[0], c = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 1.76), new THREE.MeshBasicMaterial({ map: cartelTunel(S.nombre, S.luz) })); c.position.set(q0.x - Math.sin(q0.h) * 2.7, y(0) + 11.6, q0.z - Math.cos(q0.h) * 2.7); c.rotation.y = q0.h + Math.PI; G.add(c); const cb = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 0.5), new THREE.MeshLambertMaterial({ color: mz(S.cost, 0x000000, 0.4) })); cb.position.copy(c.position).add(new THREE.Vector3(Math.sin(q0.h) * 0.35, 0, Math.cos(q0.h) * 0.35)); cb.rotation.y = q0.h; G.add(cb);
  return G;
}
function adornos(d, p, luz, pon, i, s, A, H, S) { // lo que cuelga o crece dentro de cada túnel
  const x = s * (A - 0.35);
  if (d === 'montana') { const C = [0x7ae8ff, 0xc08aff, 0xff8ad8][(i >> 1) % 3]; for (const [dx, h, r, dz] of [[0, 2.6, -0.25, 0], [0.7, 1.7, -0.6, 0.6], [0.4, 1.3, 0.1, -0.8]]) pon(luz, i, 0.5, h, 0.5, mz(C, 0xffffff, dz * 0.3 + 0.15), s * (A - 0.5 - dx), h / 2 - 0.1, dz, s * r * -1); pon(luz, i, 0.45, 1.6, 0.45, C, s * 3, H - 1.5, 0.4, s * 0.2); }
  else if (d === 'invierno') { for (const [dx, h] of [[0.2, 1.8], [2, 1.2], [3.6, 2.1]]) pon(p, i, 0.36, h, 0.36, 0xe8f8ff, s * (A - 1.6 - dx), H - 0.9 - h / 2 - (dx < 1 ? 1.4 : 0), dx * 0.4 - 0.8, 0); pon(luz, i, 0.3, 2.6, 0.9, 0x9ae4ff, x, 2.2, 0); }
  else if (d === 'pantano') { pon(p, i, 0.5, 0.9, 0.5, 0xf0e6d0, s * (A - 0.8), 0.4); pon(luz, i, 1.5, 0.5, 1.5, (i >> 1) % 2 ? 0x9affc0 : 0xc89aff, s * (A - 0.8), 1); pon(luz, i, 0.9, 0.34, 0.9, 0x9affc0, s * (A - 0.5), 3.4, 0.8); pon(p, i, 0.3, 2.2, 0.3, 0x6a8a3a, s * 2.6, H - 1.9, 0.5); }
  else { pon(p, i, 0.24, 1.1, 0.24, 0x2a2620, s * (A - 0.3), 5.3); pon(p, i, 0.9, 0.16, 0.24, 0x2a2620, s * (A - 0.7), 5.6); pon(luz, i, 0.56, 0.74, 0.56, S.luz, s * (A - 1), 5); pon(p, i, 0.7, 0.14, 0.7, 0x2a2620, s * (A - 1), 5.44);
    if (d === 'llanura') { pon(p, i, 1.5, 1.1, 1.8, 0xe6c25a, s * (A - 0.7), 0.5, 1.2); if (i % 2) pon(p, i, 1.4, 1, 1.7, 0xd2a844, s * (A - 0.7), 1.5, 1.2); }
    if (d === 'desierto') { pon(p, i, 0.2, 0.16, 6.2, 0x8a8a92, s * 1.1, 0.12); for (const z of [-2, 0, 2]) if (s > 0) pon(p, i, 3.2, 0.12, 0.5, 0x6a4a2c, 0, 0.07, z); pon(luz, i, 0.5, 0.5, 0.4, 0xffd24a, s * (A - 0.05), 2.6, 1.4, 0.6); }
    if (d === 'playa') { pon(p, i, 0.9, 0.9, 0.9, 0xb98a5a, s * (A - 0.7), 0.4, 1.3); pon(p, i, 0.3, 1.8, 1.2, 0xe8dcc0, s * (A - 0.1), 3, -1.2, s * 0.15); }
    if (d === 'ciudad') pon(p, i, 0.14, 1.5, 2.3, (i >> 1) % 2 ? 0xe8e0d0 : 0x3a6ab0, s * (A - 0.02), 2.7, 1.5); }
}

// ---- Vía elevada y tren ------------------------------------------------------------------------------------------------
class Tren {
  constructor(scene, via, stage) {
    this.v = via; const L = via.x1 - via.x0, cx = (via.x0 + via.x1) / 2, acero = stage.decor === 'ciudad', m = acero ? 0x3a5a4a : 0x7a5232, m2 = acero ? 0x2c4438 : 0x5a3a22, p = [[L, 0.7, 5, m2, cx, via.y, via.z], [L, 0.2, 0.24, 0xb8bcc4, cx, via.y + 0.55, via.z - 0.9], [L, 0.2, 0.24, 0xb8bcc4, cx, via.y + 0.55, via.z + 0.9], [L, 1.1, 0.4, m, cx, via.y - 0.7, via.z - 2.1], [L, 1.1, 0.4, m, cx, via.y - 0.7, via.z + 2.1]];
    for (let x = via.x0 + 1; x < via.x1; x += 2.6) p.push([0.6, 0.22, 3.6, acero ? 0x4a3a2c : 0x8a6238, x, via.y + 0.4, via.z]);
    for (const q of via.pilares) { const h = via.y - q.y + 1; for (const s of [-1, 1]) p.push([0.9, h, 0.9, m, q.x, q.y + h / 2 - 1, q.z + s * 1.7, 0, s * 0.05]); for (let y = 2.5; y < h - 2; y += 4) p.push([0.4, 0.4, 4.4, m2, q.x, q.y + y, q.z], [0.3, 4.6, 0.3, m2, q.x, q.y + y + 1.4, q.z, 0, 0.8]); p.push([5, 0.5, 0.6, m, q.x, via.y - 1.6, q.z]); for (const s of [-1, 1]) p.push([0.4, 4.4, 0.4, m2, q.x + s * 1.9, via.y - 3, q.z, 0, 0, s * -0.7]); }
    const g = new THREE.Mesh(hornear(p), new THREE.MeshLambertMaterial({ vertexColors: true })); g.castShadow = g.receiveShadow = true; g.name = 'viaducto'; scene.add(g);
    // tren: máquina + ténder + 5 vagones en una malla
    const C = acero ? [0x8a2a24, 0xa83a2c] : [0x2e6a4a, 0xb8322a], K = 0x24262e, O = 0xffc52e, t = [], R = (x, r = 0.8) => { for (const s of [-1, 1]) t.push({ g: new THREE.CylinderGeometry(r, r, 0.3, 10).rotateX(Math.PI / 2), c: 0x3a3e48, p: [x, r, s * 1.05] }, { g: new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.36, 6).rotateX(Math.PI / 2), c: O, p: [x, r, s * 1.05] }); };
    t.push({ g: new THREE.CylinderGeometry(1.25, 1.25, 6, 12).rotateZ(Math.PI / 2), c: K, p: [2.6, 2.5, 0] }, { g: new THREE.CylinderGeometry(1.3, 1.3, 0.4, 12).rotateZ(Math.PI / 2), c: O, p: [5.7, 2.5, 0] }, { g: new THREE.CylinderGeometry(1.32, 1.32, 0.3, 12).rotateZ(Math.PI / 2), c: O, p: [2.2, 2.5, 0] }, { g: new THREE.CylinderGeometry(0.75, 0.42, 1.9, 9), c: K, p: [4.6, 4.5, 0] }, { g: new THREE.CylinderGeometry(0.5, 0.5, 0.8, 9), c: O, p: [2.8, 4, 0] }, [0.5, 0.9, 0.9, 0xfff2b0, 6, 3.9, 0], [7.4, 0.7, 2.4, C[1], 1.8, 1.2, 0], [2.6, 3, 2.8, C[0], -1.6, 3.2, 0], [3.2, 0.3, 3.3, K, -1.6, 4.85, 0], [1.2, 1, 2.86, 0xffe6a0, -1.5, 3.7, 0], [1.4, 0.8, 2.5, C[1], 6.4, 0.7, 0, 0, 0, -0.5], [3.2, 2.2, 2.6, C[0], -5.2, 2.2, 0], [3, 0.6, 2.2, 0x1a1a1e, -5.2, 3.4, 0]); R(4.6, 0.6); R(3, 0.9); R(0.9, 0.9); R(-1.6, 0.9); R(-4.4, 0.6); R(-6, 0.6);
    for (let i = 0; i < 5; i++) { const x = -12 - i * 8.6, c = i % 2 ? C[0] : C[1]; t.push([7.6, 0.4, 2.7, K, x, 1.1, 0], [7.4, 2.6, 2.7, c, x, 2.6, 0], [7.8, 0.4, 3.1, K, x, 4.1, 0], [7, 0.2, 2.2, mz(c, 0xffffff, 0.3), x, 4.4, 0], [7.44, 0.16, 2.76, O, x, 1.7, 0]); for (let w = -2; w <= 2; w++) t.push([0.9, 1, 2.76, 0xffe6a0, x + w * 1.4, 2.9, 0]); R(x - 2.6, 0.6); R(x + 2.6, 0.6); }
    this.m = new THREE.Mesh(hornear(t), new THREE.MeshLambertMaterial({ vertexColors: true })); this.m.castShadow = true; this.m.visible = false; this.m.name = 'tren'; scene.add(this.m); this.reiniciar(); this.via = g;
  }
  reiniciar() { this.x = null; this.n = 0; this.cd = 0; this.m.visible = false; }
  update(dt, jug, vfx, sfx, sacudir) {
    this.via.visible = Math.abs(this.v.z - jug.z) < 560; this.cd -= dt;
    if (this.x === null) { if (this.cd <= 0 && this.n < 2 && jug.z < this.v.z && this.v.z - jug.z < 165) { this.dir = jug.x < 0 ? 1 : -1; this.x = this.dir > 0 ? this.v.x0 - 60 : this.v.x1 + 60; this.n++; this.v0 = Math.max(24, Math.abs(jug.x - this.x) / 6.2); sfx?.tren?.(); } return; }
    this.x += this.dir * this.v0 * dt; this.m.visible = true; this.m.position.set(this.x, this.v.y + 0.62, this.v.z); this.m.rotation.y = this.dir > 0 ? 0 : Math.PI; this.t = (this.t || 0) + dt;
    if (this.t > 0.07 && vfx) { this.t = 0; vfx.humo?.(this.x + this.dir * 4.6, this.v.y + 6.4, this.v.z, 1.5, 1.4, 0xf2f2f4); }
    const d = Math.hypot(this.x - jug.x, this.v.z - jug.z); if (d < 34) sacudir?.(0.02); if (this.dir > 0 ? this.x > this.v.x1 + 80 : this.x < this.v.x0 - 80) { this.x = null; this.cd = 6; this.m.visible = false; }
  }
}

// ---- Lanzadores ----------------------------------------------------------------------------------------------------------
const CHORRO = { playa: [0xffffff, 0x8adcf8, 0x4ab8e8], desierto: [0xf0c088, 0xd89a5c, 0xb87444], montana: [0xffffff, 0xc8f0ff, 0x7ad0f0], llanura: [0xe8dca0, 0xc8b070, 0x9a8450], pantano: [0xc8ff9a, 0x8ad860, 0x5a9a4a], invierno: [0xffffff, 0xd8f4ff, 0x9ae0ff], ciudad: [0xffffff, 0xf0ece8, 0xd0ccc8] };
const REMOLINO = { desierto: 1, llanura: 1 };
class Lanzadores {
  constructor(scene, lista, stage, alt) {
    this.l = lista; this.g = new THREE.Group(); scene.add(this.g); const D = stage.decor, C = CHORRO[D] || CHORRO.montana, rem = !!REMOLINO[D], bases = [];
    const col = (h, i) => (stage.decor === 'montana' ? [0x2ab8c8, 0x4ad0b8, 0xf0c040, 0xe8803a][h] : D === 'pantano' ? [0x3a5a2a, 0x5a4a34, 0x6a5a3e, 0x4a3e2a][h] : D === 'ciudad' ? [0x2a2a30, 0x4a4a52, 0x5a5a62, 0x3a3a42][h] : D === 'invierno' ? [0x4ab8e8, 0xc8ecfc, 0xe8f8ff, 0xa8dcf8][h] : [0x3a8ab0, 0x9a8f80, 0x857a6c, 0x6e655a][h]);
    for (const q of lista) { const y = alt(q.x, q.z); if (!rem) { bases.push({ g: new THREE.CylinderGeometry(1.5, 1.5, 0.3, 14), c: col(0), p: [q.x, y + 0.1, q.z] }); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; bases.push([1, 0.42 + (k % 3) * 0.12, 0.9, col(1 + k % 3), q.x + Math.cos(a) * 2, y + 0.14, q.z + Math.sin(a) * 2, -a]); } } else for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 1.4 + (k % 4) * 0.8; bases.push([0.5, 0.2, 0.34, k % 2 ? C[1] : C[2], q.x + Math.cos(a) * r, y + 0.08, q.z + Math.sin(a) * r, a]); } }
    if (bases.length) { const b = new THREE.Mesh(hornear(bases), new THREE.MeshLambertMaterial({ vertexColors: true })); b.receiveShadow = true; this.g.add(b); }
    // aro luminoso con flechas que suben: el mismo en todos los biomas, para reconocerlo de lejos
    const aro = new THREE.RingGeometry(LANZADOR.r - 0.55, LANZADOR.r, 28).rotateX(-Math.PI / 2), mAro = new THREE.MeshBasicMaterial({ color: 0x8af4ff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); this.aro = new THREE.InstancedMesh(aro, mAro, lista.length); this.aro.userData.superficie = true; this.aro.frustumCulled = false; const o = new THREE.Object3D(); lista.forEach((q, i) => { o.position.set(q.x, alt(q.x, q.z) + 0.24, q.z); o.updateMatrix(); this.aro.setMatrixAt(i, o.matrix); }); this.g.add(this.aro);
    // chorro o remolino: cajitas movidas en la GPU
    const N = rem ? 90 : 60, geo = new THREE.BoxGeometry(1, 1, 1), f = new Float32Array(N * 4), c = new Float32Array(N * 3), K = new THREE.Color(); for (let i = 0; i < N; i++) { f.set([Math.random(), Math.random() * 6.283, Math.random(), Math.random()], i * 4); K.set(C[i % C.length]).toArray(c, i * 3); }
    this.ch = lista.map(q => { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.attributes.position = geo.attributes.position; g.attributes.normal = geo.attributes.normal; g.instanceCount = N; g.setAttribute('aF', new THREE.InstancedBufferAttribute(f, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3)); const uK = { value: 0 }, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uK }, vertexShader: `attribute vec4 aF; attribute vec3 aC; uniform float uT, uK; varying vec4 vC; varying float vL;
      void main() { vec3 p; float s; ${rem ? `float k = fract(aF.x + uT * (0.16 + 0.1 * aF.z)); float h = k * (10.0 + 5.0 * uK); float r = 0.7 + h * h * 0.022 + aF.w * 0.7 + uK * 0.6; float a = aF.y + uT * (7.0 - k * 3.0) ; p = vec3(cos(a) * r + sin(uT * 1.3 + h * 0.3) * 0.5 * k, h, sin(a) * r + cos(uT * 1.1 + h * 0.3) * 0.5 * k); s = (0.2 + 0.55 * k) * (0.7 + 0.6 * aF.z); vC = vec4(aC, 0.75 * (1.0 - k * 0.7));`
        : `float k = fract(aF.x + uT * (1.0 + 0.5 * aF.z)); float H = mix(4.6, 16.0, uK); float h = H * (1.0 - (1.0 - k) * (1.0 - k)) ; float r = (0.25 + aF.w * mix(0.7, 1.1, uK)) * (0.4 + k * k * mix(1.4, 3.0, uK)); p = vec3(cos(aF.y) * r, h, sin(aF.y) * r); s = mix(0.36, 0.95, uK) * (0.6 + 0.8 * aF.z) * (1.0 - k * k * 0.8); vC = vec4(aC, 0.9 * (1.0 - k * k));`}
        vec3 q = position * s; float ca = cos(uT * 3.0 + aF.y), sa = sin(uT * 3.0 + aF.y); q.xz = mat2(ca, -sa, sa, ca) * q.xz; vL = 0.72 + 0.28 * normal.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p + q, 1.0); }`, fragmentShader: 'varying vec4 vC; varying float vL; void main() { gl_FragColor = vec4(vC.rgb * vL, vC.a);\n#include <colorspace_fragment>\n }' });
      const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.position.set(q.x, alt(q.x, q.z) + 0.15, q.z); me.userData.sinCal = true; this.g.add(me); return { me, uK, q }; });
  }
  update(dt, t, jug) { this.aro.material.opacity = 0.55 + 0.4 * Math.sin(t * 5); for (const c of this.ch) { const d = Math.hypot(c.q.x - jug.x, c.q.z - jug.z); c.me.visible = d < 240; if (!c.me.visible) continue; const act = t - (c.q.t ?? -9) < 1.1 && c.q.t > 0 ? 1 : 0; c.uK.value += (act - c.uK.value) * Math.min(1, dt * (act ? 16 : 2.4)); } }
}

// ---- Animales que huyen -----------------------------------------------------------------------------------------------------
const AVE = { gaviota: [0xfafafa, 0xc8ccd4, 0xffa030], cuervo: [0x2a2630, 0x3a3444, 0xc89a3a], garza: [0xf4f0f8, 0xd8a0c0, 0xffb84a], paloma: [0x9aa0b0, 0x7a8094, 0xe8906a] };
class Fauna {
  constructor(scene, focos, alt) {
    this.f = focos.map(q => ({ ...q, act: 0, v: Array.from({ length: q.n }, () => { const a = Math.random() * 6.283, r = 0.6 + Math.random() * 3.2; return { ox: Math.cos(a) * r, oz: Math.sin(a) * r, a: Math.random() * 6.283, f: Math.random() * 6.283, s: 0.8 + Math.random() * 0.4 }; }) })); this.alt = alt; if (!focos.length) return; this.ave = focos[0].tipo !== 'conejo'; const [c1, c2, c3] = AVE[focos[0].tipo] || [0xb08a60, 0xf6f0e6, 0xe8a0a0];
    const cuerpo = this.ave ? [[0.42, 0.4, 0.9, c1, 0, 0.5, 0], [0.32, 0.32, 0.34, c1, 0, 0.8, 0.5], [0.12, 0.1, 0.3, c3, 0, 0.78, 0.8], [0.3, 0.08, 0.5, c2, 0, 0.52, -0.6], [0.06, 0.3, 0.06, c3, 0.1, 0.15, 0], [0.06, 0.3, 0.06, c3, -0.1, 0.15, 0]] : [[0.5, 0.5, 0.8, c1, 0, 0.42, 0], [0.42, 0.42, 0.44, c1, 0, 0.72, 0.45], [0.12, 0.55, 0.1, c1, 0.12, 1.15, 0.36], [0.12, 0.55, 0.1, c1, -0.12, 1.15, 0.36], [0.26, 0.26, 0.26, c2, 0, 0.5, -0.45], [0.1, 0.08, 0.06, c3, 0, 0.7, 0.68]];
    const n = this.f.reduce((a, q) => a + q.n, 0), g = hornear(cuerpo); this.im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), n); this.im.frustumCulled = false; this.im.name = 'fauna'; scene.add(this.im); this.o = new THREE.Object3D();
    if (this.ave) { const w = hornear([[1.1, 0.07, 0.5, c1, 0.75, 0, 0], [0.5, 0.06, 0.36, c2, 1.4, 0, -0.04]]); this.al = new THREE.InstancedMesh(w, this.im.material, n * 2); this.al.frustumCulled = false; scene.add(this.al); }
    this.reiniciar();
  }
  reiniciar() { if (!this.im) return; for (const q of this.f) q.act = 0; let k = 0; for (const q of this.f) for (const b of q.v) this.pon(k++, q, b, 0); this.lista(); }
  lista() { this.im.instanceMatrix.needsUpdate = true; if (this.al) this.al.instanceMatrix.needsUpdate = true; }
  pon(k, q, b, t) { const o = this.o; let x = q.x + b.ox, z = q.z + b.oz, y = 0, r = b.a, s = b.s; if (t > 0) { if (this.ave) { const w = Math.max(0, t - b.f * 0.05); r = q.hu + (b.f - 3.14) * 0.28; const d = 9 * w + 3 * w * w; x += Math.sin(r) * d; z += Math.cos(r) * d; y = 4.2 * w + 1.6 * w * w; } else { r = q.hu + (b.f - 3.14) * 0.4; const d = 13 * t; x += Math.sin(r) * d; z += Math.cos(r) * d; y = Math.abs(Math.sin(t * 9 + b.f)) * 0.9; } if (t > 3.4) s *= Math.max(0, 1 - (t - 3.4) / 0.6); }
    o.position.set(x, (t > 0 && !this.ave ? this.alt(x, z) : q.y) + y, z); o.rotation.set(t > 0 && this.ave ? -0.25 : 0, r, 0); o.rotation.order = 'YXZ'; o.scale.setScalar(s); o.updateMatrix(); this.im.setMatrixAt(k, o.matrix);
    if (this.al) for (const e of [0, 1]) { const al = t > 0 ? Math.sin(t * 24 + b.f) * 0.9 : 0; const m = this._m ||= new THREE.Matrix4(), l = this._l ||= new THREE.Matrix4(); m.makeRotationZ(t > 0 ? al : -1.35).setPosition(0.2, 0.62, 0); if (e) { l.makeRotationY(Math.PI); m.premultiply(l); } m.premultiply(o.matrix); this.al.setMatrixAt(k * 2 + e, m); } }
  update(dt, jug, rivales, sfx) { if (!this.im) return; let k = 0, cambia = false; for (const q of this.f) { const n = q.n; if (!q.act && Math.abs(q.z - jug.z) < 60) { for (const r of [jug, ...rivales]) if (Math.hypot(r.x - q.x, r.z - q.z) < 17) { q.act = 0.001; q.hu = Math.atan2(q.x - r.x, q.z - r.z) + 0.6 * (Math.random() < 0.5 ? 1 : -1); if (r === jug) sfx?.bandada?.(this.ave); break; } } if (q.act > 0 && q.act < 4.2) { q.act += dt; cambia = true; q.v.forEach((b, i) => this.pon(k + i, q, b, q.act)); } k += n; } if (cambia) this.lista(); }
}

// ---- Aire: partículas del bioma que envuelven a la cámara -----------------------------------------------------------------------
const AIRE = {
  playa: { n: 90, c: [0xffffff, 0xfff0c0], v: [2.2, -0.1, 1.2], t: 0.1, a: 0.6, m: 1.2 }, desierto: { n: 200, c: [0xffc890, 0xe8a060], v: [9, 0.1, 3], t: 0.11, a: 0.55, m: 0.8 }, montana: { n: 130, c: [0xffd8f0, 0xffffff, 0xd8f0a0], v: [1.6, -0.7, 1], t: 0.15, a: 0.85, m: 1.5 },
  llanura: { n: 150, c: [0xfffbe0, 0xffe890], v: [2.4, 0.15, 1.6], t: 0.13, a: 0.85, m: 1.6 }, pantano: { n: 170, c: [0xd8ff7a, 0xa8ff9a, 0xffe87a], v: [0.3, 0.05, 0.2], t: 0.2, a: 1, m: 1.8, brilla: 1 }, invierno: { n: 620, c: [0xffffff, 0xeef6ff], v: [1.8, -3.4, 0.8], t: 0.17, a: 0.95, m: 0.8 },
  ciudad: { n: 220, c: [0xe8402c, 0xffd24a, 0xffffff, 0x4a8af0], v: [1, -1.1, 0.6], t: 0.16, a: 0.95, m: 1.4 },
};
class Aire {
  constructor(scene, decor, ligero) {
    const A = AIRE[decor]; if (!A) return; const n = Math.round(A.n * (ligero ? 0.45 : 1)), p = new Float32Array(n * 3), c = new Float32Array(n * 3), f = new Float32Array(n), K = new THREE.Color(); for (let i = 0; i < n; i++) { p.set([Math.random(), Math.random(), Math.random()], i * 3); K.set(A.c[i % A.c.length]).toArray(c, i * 3); f[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3)); g.setAttribute('aF', new THREE.BufferAttribute(f, 1)); this.uH = { value: 700 }; this.uA = { value: 1 };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: A.brilla ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT, uFoco, uH: this.uH, uA: this.uA }, vertexShader: `attribute vec3 aC; attribute float aF; uniform float uT, uH; uniform vec3 uFoco; varying vec4 vC;
      void main() { vec3 B = vec3(70.0, 26.0, 70.0), v = vec3(${A.v.map(x => x.toFixed(2)).join(',')}); vec3 p = position * B + v * uT * (0.7 + 0.6 * aF); p += vec3(sin(uT * 1.1 + aF * 40.0), sin(uT * 0.8 + aF * 25.0) * 0.6, cos(uT * 0.9 + aF * 33.0)) * ${A.m.toFixed(2)}; vec3 o = uFoco + vec3(0.0, 9.0, 0.0) - B * 0.5; p = o + mod(p - o, B);
      vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; gl_PointSize = min(26.0, uH * ${A.t.toFixed(3)} * (0.6 + 0.8 * aF) / max(d, 0.5)); float b = ${A.brilla ? '0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * 2.4 + aF * 60.0), 3.0)' : '1.0'}; vC = vec4(aC, ${A.a.toFixed(2)} * b * smoothstep(1.5, 5.0, d) * (1.0 - smoothstep(26.0, 36.0, d))); gl_Position = projectionMatrix * mv; }`, fragmentShader: `uniform float uA; varying vec4 vC; void main() { vec2 q = gl_PointCoord - 0.5; ${decor === 'ciudad' || decor === 'montana' ? 'if (abs(q.x) + abs(q.y) * 1.6 > 0.5) discard; float k = 1.0;' : 'float k = 1.0 - smoothstep(0.2, 0.5, length(q)); if (k < 0.02) discard;'} gl_FragColor = vec4(vC.rgb, vC.a * k * uA);
#include <colorspace_fragment>
 }` })); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.name = 'aire'; scene.add(this.m);
  }
  update(alto, dentro) { if (!this.m) return; this.uH.value = alto; this.uA.value = 1 - dentro; this.m.visible = dentro < 0.98; }
}

export class Mundo {
  constructor(scene, stage, track, alt, { ligero = false } = {}) {
    const M = this.M = track.mundo, G = this.g = new THREE.Group(); G.name = 'mundo'; scene.add(G); this.v = []; this.stage = stage; this.alt = alt; this.t = 0; this.tuneles = []; const D = stage.decor; if (!M) return;
    const lE = ligero ? 230 : 430, lS = ligero ? 130 : 260, mE = matVentana(lE), mS = matVentana(lS), mods = MODELOS[D] || MODELOS.llanura, por = l => { const m = new Map(); for (const q of l) (m.get(q.k) || m.set(q.k, []).get(q.k)).push(q); return m; };
    for (const [k, l] of por(M.escenas)) if (mods[k]) this.v.push(new Ventana(G, hornear(mods[k]()), mE, l, lE, { nombre: k }));
    for (const [k, l] of por(M.sueltos)) if (mods[k]) this.v.push(new Ventana(G, hornear(mods[k]()), mS, l, lS, { sombra: !ligero, nombre: k }));
    this.gente = []; const trozos = new Map(); for (const q of M.gente) { if (ligero && Math.random() < 0.35) continue; const k = Math.floor(q.z / 210); (trozos.get(k) || trozos.set(k, []).get(k)).push(q); } for (const [k, l] of trozos) { const m = gente(l, 61 + k); G.add(m); this.gente.push({ m, z: (k + 0.5) * 210 }); }
    for (const t of track.piezas?.tuneles || []) { const g = buildTunel(t, stage, alt); G.add(g); this.tuneles.push({ g, z: t.pts[6].z }); }
    if (track.piezas?.lanzadores.length) this.lanz = new Lanzadores(G, track.piezas.lanzadores, stage, alt); if (M.via) this.tren = new Tren(G, M.via, stage); this.fauna = new Fauna(G, M.fauna, alt); this.aire = new Aire(scene, D, ligero);
  }
  reiniciar() { this.tren?.reiniciar(); this.fauna?.reiniciar(); }
  update(dt, race, jug, rivales, cam, { vfx, sfx, sacudir, dentro = 0, alto = 720 } = {}) {
    if (!this.M) return; this.t += dt; uT.value = this.t; uFoco.value.set(cam.position.x, cam.position.y - 4, cam.position.z); for (const v of this.v) v.update(jug.z);
    for (const q of this.gente) q.m.visible = q.z - jug.z < 320 && q.z - jug.z > -160; for (const q of this.tuneles) q.g.visible = Math.abs(q.z - jug.z) < 520;
    this.lanz?.update(dt, race.time, jug); this.tren?.update(dt, jug, vfx, sfx, sacudir); this.fauna?.update(dt, jug, rivales, sfx); this.aire?.update(alto, dentro);
  }
}
