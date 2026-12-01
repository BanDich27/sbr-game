import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { geoMovil, MATERIAL_MOVIL } from './modelos.js';
// Malla de los peligros de etapa: gotas suspendidas (Catch the Rainbow) y reloj gigante (Mandom).
export function buildHazards(h, alt = () => 0) { // M1d: `alt(x, z)` = altura del suelo (mapa abierto)
  const g = new THREE.Group();
  if (h.ev) { // F6b: móviles con InstancedMesh (1 draw call por tipo); respaldo procedural si el .glb no cargó
    const tipo = h.ev.tipo === 'carruajes' ? 'carruaje' : 'bisonte', MAX = 32;
    const geo = geoMovil(tipo) || (tipo === 'bisonte' ? new THREE.BoxGeometry(1.4, 1.4, 3, 1, 1, 1).translate(0, 1, 0) : new THREE.BoxGeometry(2.4, 2.4, 5).translate(0, 1.4, 0));
    const im = new THREE.InstancedMesh(geo, geoMovil(tipo) ? MATERIAL_MOVIL : new THREE.MeshLambertMaterial({ color: tipo === 'bisonte' ? 0x4a2e1a : 0x1e1a1a }), MAX);
    im.frustumCulled = false; im.count = 0; g.add(im);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    const vagones = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 5, 6).translate(0, 3, 0), new THREE.MeshLambertMaterial({ color: 0x2a2a30 }), 8); vagones.frustumCulled = false; vagones.count = 0; g.add(vagones); // S5: tren
    g.userData.update = tt => {
      const vg = h.moviles.filter(o => o.tipo === 'vagon'); vagones.count = Math.min(8, vg.length);
      for (let i = 0; i < vagones.count; i++) { e.set(0, Math.atan2(vg[i].vx, vg[i].vz), 0); q.setFromEuler(e); p.set(vg[i].x, alt(vg[i].x, vg[i].z), vg[i].z); m.compose(p, q, sc); vagones.setMatrixAt(i, m); }
      vagones.instanceMatrix.needsUpdate = true;
      const propios = h.moviles.filter(o => o.tipo !== 'vagon'); im.count = Math.min(MAX, propios.length);
      for (let i = 0; i < im.count; i++) { const o = propios[i]; e.set(0, Math.atan2(o.vx, o.vz), Math.sin(tt * 6 + i) * 0.04); q.setFromEuler(e); p.set(o.x, alt(o.x, o.z), o.z); m.compose(p, q, sc); im.setMatrixAt(i, m); }
      im.instanceMatrix.needsUpdate = true;
    };
  }
  if (h.drops.length) {
    const im = new THREE.InstancedMesh(h.tipo === 'desprendimientos' ? new THREE.DodecahedronGeometry(1.1, 0) : new THREE.SphereGeometry(0.8, 8, 6), h.tipo === 'desprendimientos' ? new THREE.MeshLambertMaterial({ color: 0x8a6a4a }) : new THREE.MeshBasicMaterial({ color: 0x80c8ff, transparent: true, opacity: 0.75 }), h.drops.length);
    const m = new THREE.Matrix4();
    h.drops.forEach((d, i) => { m.makeTranslation(d.x, (h.tipo === 'desprendimientos' ? 0.8 : 1.6) + alt(d.x, d.z), d.z); im.setMatrixAt(i, m); });
    g.add(im); return g;
  }
  if (h.clock) { // R1: torre del reloj de Mandom junto al camino (antes un disco gris flotando sobre la pista), esfera mirando a los que llegan
    const c = h.clock, tx = c.tx ?? 0, tz = c.tz ?? 1, off = (c.ancho ?? 14) / 2 + 9, x = c.x - tz * off, z = c.z + tx * off;
    const torre = new THREE.Group(), H = 16, L = (col) => new THREE.MeshLambertMaterial({ color: col });
    const parte = (geo, col, px, py, pz) => { const m = new THREE.Mesh(geo, L(col)); m.position.set(px, py, pz); torre.add(m); return m; };
    parte(new THREE.BoxGeometry(6, 2, 6), 0x6e6356, 0, 1, 0); parte(new THREE.BoxGeometry(4.4, H, 4.4), 0x9a8a74, 0, H / 2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parte(new THREE.BoxGeometry(0.5, H, 0.5), 0x6a4a2a, sx * 2.3, H / 2, sz * 2.3); // esquinas de madera
    parte(new THREE.BoxGeometry(9, 9, 3.2), 0x6a4a2a, 0, H + 4.5, 0);
    parte(new THREE.ConeGeometry(7, 5, 4).rotateY(Math.PI / 4), 0x8a2a2a, 0, H + 11.5, 0);
    const esfera = relojTex(), manos = [];
    for (const lado of [1, -1]) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), new THREE.MeshLambertMaterial({ map: esfera })); f.position.set(0, H + 4.5, lado * 1.62); if (lado < 0) f.rotation.y = Math.PI; torre.add(f);
      const aro = parte(new THREE.TorusGeometry(3.75, 0.3, 6, 24), 0xc9a43a, 0, H + 4.5, lado * 1.65); aro.rotation.y = lado < 0 ? Math.PI : 0;
      for (const [lg, an, v] of [[3, 0.32, 1], [2, 0.45, 1 / 12]]) { const piv = new THREE.Group(); piv.position.set(0, H + 4.5, lado * 1.75); piv.rotation.y = lado < 0 ? Math.PI : 0;
        const m = new THREE.Mesh(new THREE.BoxGeometry(an, lg, 0.12).translate(0, lg / 2 - 0.3, 0), L(0x1a1a1a)); piv.add(m); torre.add(piv); manos.push([m, v]); }
    }
    torre.position.set(x, alt(x, z), z); torre.rotation.y = Math.atan2(tx, tz) + Math.PI; g.add(torre);
    g.userData.update = t => manos.forEach(([m, v]) => { m.rotation.z = t * v * 1.2; }); // agujas hacia atrás (rebobinar)
    return g;
  }
  return h.ev ? g : null;
}

let _relojTex; // esfera de reloj dibujada (marcas de minutos, números de horas y «6» rojo: Mandom rebobina 6 s)
function relojTex() {
  if (_relojTex) return _relojTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 256, 256); g.translate(128, 128);
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 112 : 100; g.strokeStyle = '#2a2420'; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * 122, -Math.cos(a) * 122); g.stroke(); }
  g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6; g.fillStyle = h === 6 ? '#c0182a' : '#2a2420'; g.fillText(String(h), Math.sin(a) * 78, -Math.cos(a) * 78); }
  g.fillStyle = '#c9a43a'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
  _relojTex = new THREE.CanvasTexture(cv); _relojTex.colorSpace = THREE.SRGBColorSpace; return _relojTex;
}

// R5: varias cajas [w, h, d, x, y, z, color, rotY?] (o geometrías ya hechas {g, color}) en UNA geometría con color por vértice (1 draw call).
function cajas(lista) {
  const gs = lista.map(c => {
    let g; if (c.g) g = c.g; else { g = new THREE.BoxGeometry(c[0], c[1], c[2]); if (c[7]) g.rotateY(c[7]); if (c[8]) g.rotateZ(c[8]); g.translate(c[3], c[4], c[5]); }
    g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv');
    const col = new THREE.Color(c.g ? c.color : c[6]), a = new Float32Array(g.attributes.position.count * 3);
    for (let k = 0; k < a.length; k += 3) { a[k] = col.r; a[k + 1] = col.g; a[k + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  });
  return mergeGeometries(gs);
}
// Bandido de bloques (estilo jinete del juego): botas, pantalón, camisa con chaleco, pañuelo rojo tapando la boca, sombrero de vaquero
// negro y un brazo en alto con el lazo. dx/dz = sitio dentro del grupo; giro = hacia dónde mira; c = color de camisa.
function bandido(dx, dz, giro, c, lazo) {
  const P = [], s = Math.sin(giro), k = Math.cos(giro), at = (x, z) => [dx + x * k + z * s, dz - x * s + z * k];
  const add = (w, h, d, x, y, z, col, rx = 0) => { const [px, pz] = at(x, z); P.push([w, h, d, px, y, pz, col, giro, rx]); };
  add(0.32, 0.22, 0.42, -0.2, 0.11, 0.05, 0x2a1a10); add(0.32, 0.22, 0.42, 0.2, 0.11, 0.05, 0x2a1a10); // botas
  add(0.3, 0.7, 0.32, -0.2, 0.57, 0, 0x4a3a2a); add(0.3, 0.7, 0.32, 0.2, 0.57, 0, 0x4a3a2a); // piernas
  add(0.78, 0.12, 0.4, 0, 0.96, 0, 0x2a1a10); add(0.16, 0.12, 0.05, 0, 0.96, 0.21, 0xc9a43a); // cinturón con hebilla
  add(0.76, 0.74, 0.38, 0, 1.38, 0, c); add(0.24, 0.7, 0.4, -0.28, 1.38, 0, 0x3a2a1a); add(0.24, 0.7, 0.4, 0.28, 1.38, 0, 0x3a2a1a); // camisa y chaleco
  add(0.22, 0.66, 0.24, -0.5, 1.36, 0, c); add(0.2, 0.2, 0.2, -0.5, 0.94, 0, 0xc89870); // brazo izquierdo abajo
  add(0.22, 0.66, 0.24, 0.5, 2.0, 0, c); add(0.2, 0.2, 0.2, 0.5, 2.42, 0, 0xc89870); // brazo derecho en alto
  add(0.6, 0.56, 0.54, 0, 2.05, 0, 0xc89870); add(0.62, 0.24, 0.56, 0, 1.92, 0.01, 0xc02020); // cabeza y pañuelo rojo
  add(0.14, 0.08, 0.02, -0.14, 2.17, 0.28, 0x101010); add(0.14, 0.08, 0.02, 0.14, 2.17, 0.28, 0x101010); // ojos
  add(1.15, 0.07, 1.05, 0, 2.36, 0, 0x181010); add(0.62, 0.32, 0.58, 0, 2.54, 0, 0x181010); add(0.64, 0.08, 0.6, 0, 2.43, 0, 0x8a2a20); // sombrero con cinta
  if (lazo) { const [px, pz] = at(0.5, 0); P.push({ g: new THREE.TorusGeometry(0.75, 0.06, 4, 12).rotateX(-Math.PI / 2 + 0.3).translate(px, 2.75, pz), color: 0xc8a060 }); }
  return P;
}
// Y3: zonas de evento fuera del camino. Aro en el suelo (rojo parpadeante en el aviso) y un marcador por tipo (R5: 1-2 mallas por zona):
// desprendimiento = rocas sueltas + señal amarilla de «!»; bandidos = 3 bandidos de bloques con lazo; rayos = nube negra de tormenta
// encima (visible de lejos, relampaguea en el aviso), árbol quemado y columna de luz en el golpe.
let _mvz;
export function buildZonas(zonas, alt = () => 0) {
  const g = new THREE.Group(); if (!zonas?.length) return null;
  const mat = _mvz ||= new THREE.MeshLambertMaterial({ vertexColors: true });
  const items = zonas.map(z => {
    const y = alt(z.x, z.z), grupo = new THREE.Group(); grupo.position.set(z.x, y, z.z);
    const aro = new THREE.Mesh(new THREE.RingGeometry(z.r - 0.6, z.r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); aro.position.y = 0.25; grupo.add(aro);
    let col3 = null, nube = null, mov = null, giro = null; const P = [];
    if (z.tipo === 'desprendimiento') {
      for (let i = 0; i < 7; i++) { const a = i * 1.3, r = 2 + (i % 3) * 3.2, w = 1.4 + (i % 3) * 0.6; P.push([w, w * 0.8, w, Math.cos(a) * r, w * 0.38, Math.sin(a) * r, [0x8a7a68, 0x6e6052, 0x9a8a74][i % 3], i]); }
      const sx = z.r - 1.5; P.push([0.18, 2.4, 0.18, sx, 1.2, 0, 0x6a4a2a], [1.3, 1.3, 0.12, sx, 2.6, 0, 0xf0c020, 0, Math.PI / 4], [0.18, 0.55, 0.16, sx, 2.72, 0, 0x101010], [0.18, 0.16, 0.16, sx, 2.27, 0, 0x101010]); // señal «!»
    } else if (z.tipo === 'bandidos') {
      P.push(...bandido(-2.4, 0, 0.3, 0x6a2020, true), ...bandido(0, 1.4, 0, 0x2a3a5a, false), ...bandido(2.4, 0, -0.3, 0x5a5a3a, true));
      P.push([0.2, 1.1, 0.2, 4.6, 0.55, -1.5, 0x6a4a2a], [0.2, 1.1, 0.2, 6.4, 0.55, -1.5, 0x6a4a2a], [2.2, 0.14, 0.1, 5.5, 0.9, -1.5, 0x8a6a4a]); // poste de atar
    } else if (z.tipo === 'estampida') { // R6: manada de bisontes de bloques (bisonteGeo) que pasta y, al avisar, cruza la zona al galope
      const geo = geoMovil('bisonte'); if (geo) { mov = new THREE.InstancedMesh(geo, MATERIAL_MOVIL, 7); mov.castShadow = true; mov.frustumCulled = false; grupo.add(mov); }
    } else if (z.tipo === 'tormentaArena' || z.tipo === 'ventisca') { // R6: remolino de polvo/nieve: 3 capas de copos/granos que giran a distinta velocidad + bruma baja
      const c = z.tipo === 'ventisca' ? [0xffffff, 0xdfeaf8, 0xc8d8ee] : [0xe0b878, 0xc89858, 0xb08048];
      giro = [0, 1, 2].map(k => { const L = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996 + k, h = ((i * 37) % 46) / 46, rr = z.r * (0.25 + 0.7 * h) * (0.75 + 0.25 * Math.sin(i * 1.7)), w = z.tipo === 'ventisca' ? 0.7 + (i % 3) * 0.3 : 0.7 + (i % 4) * 0.3;
          L.push([w, w * 0.7, w, Math.cos(a) * rr, 0.6 + h * (10 + k * 4), Math.sin(a) * rr, c[(i + k) % 3], a]); }
        const m = new THREE.Mesh(cajas(L), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75 - k * 0.15, depthWrite: false })); grupo.add(m); return m; });
      const bruma = new THREE.Mesh(new THREE.CylinderGeometry(z.r * 0.95, z.r, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: c[1], transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); bruma.position.y = 2.5; grupo.add(bruma); giro.push(bruma);
    } else if (z.tipo === 'carruaje') { // R6: carruaje de bloques con su caballo (el de los móviles de F6b); aparcado al borde y, al avisar, recorre la calle ida y vuelta
      const geo = geoMovil('carruaje'); if (geo) { mov = new THREE.Mesh(geo, MATERIAL_MOVIL); mov.castShadow = true; grupo.add(mov); }
    } else {
      P.push([0.5, 4, 0.5, 0, 2, 0, 0x2a2420, 0, 0.12], [0.24, 1.6, 0.24, 0.5, 3.4, 0, 0x2a2420, 0, -0.8], [0.2, 1.2, 0.2, -0.5, 2.8, 0, 0x2a2420, 0, 0.9]); // árbol quemado
      const N = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (i % 3) * 3.5, w = 6 + (i % 2) * 3; N.push([w, 2.2 + (i % 3), w * 0.8, Math.cos(a) * r, 28 + (i % 2) * 1.5, Math.sin(a) * r, [0x3a3a48, 0x2a2a36, 0x4a4a5a][i % 3], i * 0.7]); }
      nube = new THREE.Mesh(cajas(N), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x000000 })); grupo.add(nube);
      col3 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 28, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); col3.position.y = 14; col3.visible = false; grupo.add(col3);
    }
    if (P.length) { const m = new THREE.Mesh(cajas(P), mat); m.castShadow = true; grupo.add(m); }
    g.add(grupo); return { z, aro, col3, nube, mov, giro, y, carrera: 0 };
  });
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(1, 1, 1); let tPrev = 0;
  g.userData.update = tt => { const dt = Math.min(0.1, Math.max(0, tt - tPrev)); tPrev = tt; for (const it of items) { const { z, aro, col3, nube, mov, giro } = it;
    const activa = z.estado === 'aviso' || (z.estado === 'cd' && z.t > z.cfg.cd - 2.5); // R6: la zona «se mueve» desde el aviso hasta 2,5 s después del golpe
    if (giro) { const v = activa ? 3 : 1; giro.forEach((m, k) => { m.rotation.y += dt * (0.5 + k * 0.35) * v * (k % 2 ? -1 : 1); }); giro[giro.length - 1].scale.setScalar(activa ? 1.15 : 1); }
    if (mov) {
      it.carrera = activa ? it.carrera + dt : 0;
      if (z.tipo === 'estampida') { // pastan en la orilla; al avisar cruzan de lado a lado (empuje lateral del golpe)
        for (let i = 0; i < 7; i++) { const fila = (i % 3) - 1, x0 = -z.r - 2 - (i >> 1) * 2.6, run = it.carrera > 0, x = run ? x0 + it.carrera * 14 : x0 + 2 + Math.sin(i * 3.1) * 1.5, zz = fila * 3.2 + (i % 2) * 1.2;
          const M = 2 * z.r + 16, lx = run ? (((x + z.r + 8) % M) + M) % M - z.r - 8 : x, ly = alt(z.x + lx, z.z + zz) - it.y + (run ? Math.abs(Math.sin(tt * 9 + i)) * 0.35 : 0);
          e4.set(run ? Math.sin(tt * 9 + i) * 0.06 : 0.12 + Math.sin(tt * 0.8 + i) * 0.08, run ? Math.PI / 2 : Math.PI / 2 + Math.sin(i * 2.3) * 1.2, 0); q4.setFromEuler(e4); p4.set(lx, ly, zz); m4.compose(p4, q4, s4); mov.setMatrixAt(i, m4); }
        mov.instanceMatrix.needsUpdate = true;
      } else { // carruaje: ida y vuelta por el eje de la zona, aparcado en la orilla cuando no hay nadie
        const L = z.r + 4, ph = it.carrera * 16 / (2 * L), ida = Math.floor(ph) % 2 === 0, f = ph - Math.floor(ph), x = it.carrera > 0 ? (ida ? -L + f * 2 * L : L - f * 2 * L) : -L;
        mov.position.set(x, alt(z.x + x, z.z) - it.y + (it.carrera > 0 ? Math.abs(Math.sin(tt * 14)) * 0.12 : 0), 0); mov.rotation.set(0, it.carrera > 0 && !ida ? -Math.PI / 2 : Math.PI / 2, it.carrera > 0 ? Math.sin(tt * 11) * 0.03 : 0);
      }
    }
    if (nube) nube.material.emissive.setHex(z.estado === 'aviso' && Math.sin(tt * 23) > 0.6 ? 0x8890c0 : (col3?.visible ? 0xffffff : 0));
    aro.material.color.setHex(z.estado === 'aviso' ? 0xff3030 : 0xffd34a); aro.material.opacity = z.estado === 'aviso' ? 0.5 + 0.4 * Math.sin(tt * 18) : z.estado === 'cd' ? 0.12 : 0.3;
    if (col3) col3.visible = z.estado === 'cd' && z.t > z.cfg.cd - 0.25;
  } };
  return g;
}
