import { repartoAbierto } from '../race/reparto.js';
import { coordBanda } from '../race/bandas.js';
import { enRuta } from '../race/piezas.js';
import * as THREE from 'three';
import { construirSuperficies } from '../race/terrain.js';
import { edificioGeo, farolaGeo, barrilGeo, rascacieloGeo } from './ciudadBloque.js';
import { pinoGeo, palmeraGeo, cactusGeo, rocaGeo, mesaGeo, montanaGeo, hierbaGeo, graneroGeo, molinoGeo, cipresGeo, juncoGeo } from './escenarioBloque.js';
// Decoración procedural por etapa: InstancedMesh, semilla fija, a > ancho/2 + 4 u de la pista (<= ~300 instancias).
const lam = c => new THREE.MeshLambertMaterial({ color: c });
let lamVC; const matCerca = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed *= smoothstep(3.0, 6.5, distance(instanceMatrix[3].xz, cameraPosition.xz));'); }; return m; }; // un árbol pegado a la cámara encoge: no tapa al jinete
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s);
// Cada tipo: lista de {geo, color, n, y (centro), sc:[min,max], dist:[min,max] extra, sxz?}
const TIPOS = {
  // O19: árboles, rocas, montañas y granjas de bloques horneados (color por vértice, 1 draw call por tipo)
  playa: [{ geo: () => palmeraGeo(), sol: 0.7, vc: true, n: 90, y: 0, sc: [0.8, 1.3] }, { geo: () => rocaGeo(0x8a8070), sol: 1.2, vc: true, n: 70, y: 0, sc: [0.5, 1.4], falda: 80 }],
  desierto: [{ geo: () => cactusGeo(), sol: 0.8, vc: true, n: 70, y: 0, sc: [0.7, 1.2] }, { geo: () => mesaGeo(), vc: true, n: 40, y: 0, sc: [0.8, 2], dist: [20, 80] }, { geo: () => rocaGeo(0xa06a40), sol: 1.2, vc: true, n: 60, y: 0, sc: [0.5, 1.4], falda: 80 }],
  montana: [{ geo: () => pinoGeo(), sol: 0.9, vc: true, n: 100, y: 0, sc: [0.8, 1.3] }, { geo: () => montanaGeo(0x8a8f98, true), vc: true, n: 14, y: 0, sc: [0.8, 1.6], dist: [60, 160], falda: 45 }, { geo: () => rocaGeo(0x777777), sol: 1.2, vc: true, n: 60, y: 0, sc: [0.5, 1.6], falda: 80 }],
  llanura: [{ geo: () => hierbaGeo(), vc: true, n: 120, y: 0, sc: [0.8, 1.6] }, { geo: () => graneroGeo(), sol: 4.6, vc: true, n: 10, y: 0, sc: [0.9, 1.1], dist: [25, 70] }, { geo: () => molinoGeo(), sol: 1.8, vc: true, n: 8, y: 0, sc: [0.9, 1.1], dist: [30, 90] }],
  pantano: [{ geo: () => cipresGeo(), sol: 1, vc: true, n: 90, y: 0, sc: [0.8, 1.3] }, { geo: () => juncoGeo(), vc: true, n: 140, y: 0, sc: [0.7, 1.4] }, { geo: box(10, 0.6, 3), color: 0x6a4a2a, n: 8, y: 0.4, dist: [8, 20] }],
  invierno: [{ geo: () => pinoGeo(0x1f5a3a, 0x4a3220, true), sol: 0.9, vc: true, n: 100, y: 0, sc: [0.8, 1.3] }, { geo: () => rocaGeo(0x9aa4ae, true), sol: 1.2, vc: true, n: 60, y: 0, sc: [0.6, 1.6], falda: 80 }, { geo: () => montanaGeo(0xcfd8e0, true), vc: true, n: 10, y: 0, sc: [0.5, 0.8], dist: [60, 140], falda: 45 }],
  // O12: rascacielos grises al fondo + brownstones de ladrillo, farolas de gas y barriles junto al camino (color por vértice)
  // O24: rascacielos con fachada (3 alturas/colores) en vez de cajas grises lisas
  ciudad: [{ geo: () => rascacieloGeo(18, 0x8a8a96), vc: true, n: 22, y: 0, sc: [0.9, 1.1], dist: [30, 76], edif: true }, { geo: () => rascacieloGeo(27, 0x9a8a78), vc: true, n: 20, y: 0, sc: [0.9, 1.1], dist: [30, 76], edif: true },
    { geo: () => rascacieloGeo(37, 0x7a8492), vc: true, n: 18, y: 0, sc: [0.9, 1.15], dist: [34, 80], edif: true },
    { geo: () => edificioGeo(0x9a4a32), vc: true, n: 40, y: 0, sc: [0.8, 1.1], dist: [6, 16], edif: true }, { geo: () => edificioGeo(0x7a5a4a), vc: true, n: 30, y: 0, sc: [0.8, 1.2], dist: [7, 20], edif: true },
    { geo: () => farolaGeo(), sol: 0.35, vc: true, n: 70, y: 0, sc: [1, 1], dist: [-2.5, -1.5] }, { geo: () => barrilGeo(), sol: 0.5, vc: true, n: 40, y: 0, sc: [0.9, 1.2], dist: [-1, 3] }],
};
// N3a: el decorado grande (mesas, graneros, molinos, montañas) de las etapas sin camino es sólido: se registra en track.decorGrande (obstáculos no saltables, sin dibujo propio).
function grandeSolido(track, geo, sc, x, z, m) {
  if (m.elements[0] === 0) return; // escala 0 (oculto)
  if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, r = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z) * sc;
  if (r > 4) (track.decorGrande ||= []).push({ tipo: 'roca_grande', x, z, r: r * 1.08, bajo: false, oculto: true });
}
const enEscena = (track, x, z, r) => !!track.mundo && (track.mundo.escenas.some(q => Math.hypot(q.x - x, q.z - z) < 6.5 + r) || (r > 2.5 && track.mundo.solidos.some(q => Math.hypot(q.x - x, q.z - z) < q.r + r))) || (track.piezas?.tuneles || []).some(t => t.pts.some(p => Math.hypot(p.x - x, p.z - z) < 10.5 + r)); // nada del reparto encima de una escena o un túnel
export function buildDecor(stage, track) {
  const grupo = new THREE.Group(), defs = (TIPOS[stage.decor] || []).filter(d => !(d.edif && (stage.relieve?.manzanas || stage.sinCamino))); // M3c: en la ciudad abierta los edificios son las manzanas
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), tan = new THREE.Vector3();
  let seed = 7 + stage.id; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let puntosSin0 = null; const gruposSin = {}, share = {}; // semilla compartida por grupo: mismas posiciones para las piezas de un mismo objeto
  for (const d of defs) {
    // M1f: en mapa abierto, 60 % más de instancias repartidas por todo el campo
    const extra = stage.abierto && track.relieve && !d.alt && !d.edif && !d.falda && d.dist && d.dist[0] >= 0 ? repartoAbierto(stage, track, track.relieve, Math.round(d.n * 0.6), stage.id * 31 + defs.indexOf(d)) : [], N = d.n + extra.length;
    const im = new THREE.InstancedMesh(typeof d.geo === 'function' ? d.geo() : d.geo, d.vc ? (lamVC ||= matCerca()) : lam(d.color), N);
    for (let i = d.n; i < N; i++) { const sc = d.sc ? d.sc[0] + rnd() * (d.sc[1] - d.sc[0]) : 0.8 + rnd() * 0.6; m.makeScale(sc, sc, sc); m.setPosition(extra[i - d.n].x, d.y * sc, extra[i - d.n].z); const g = im.geometry.boundingBox || (im.geometry.computeBoundingBox(), im.geometry.boundingBox), rr = Math.max(g.max.x, -g.min.x, g.max.z, -g.min.z) * sc; if (stage.sinCamino && track.piezas && (rr > 3 && enRuta(track, extra[i - d.n].x, extra[i - d.n].z, rr + 5) || enEscena(track, extra[i - d.n].x, extra[i - d.n].z, rr))) m.makeScale(0, 0, 0); im.setMatrixAt(i, m); if (stage.sinCamino) grandeSolido(track, im.geometry, sc, extra[i - d.n].x, extra[i - d.n].z, m); }
    const puntosSin = puntosSin0 ||= []; if (stage.sinCamino && track.relieve && !d.alt) puntosSin[defs.indexOf(d)] = d.falda // MC6: montañas sueltas (≤ 45 u) y rocas (≤ 80 u, MC-E) solo junto a una sierra, un barranco o el borde
      ? repartoAbierto(stage, track, track.relieve, d.n * 8, stage.id * 53 + defs.indexOf(d)).filter(q => Math.abs(q.x) > stage.anchoMapa / 2 - d.falda || (track.bandas || []).some(b => (b.tipo === 'sierra' || b.tipo === 'barranco') && Math.abs(coordBanda(b, q.x, q.z).v) < (b.fondo || b.ancho || 20) / 2 + d.falda)).slice(0, d.n)
      : repartoAbierto(stage, track, track.relieve, d.n, stage.id * 53 + defs.indexOf(d)); // N1b
    for (let i = 0; i < d.n; i++) {
      const key = d.g ? d.g + i : null;
      let c = key && share[key];
      if (!c) {
        const sc = d.sc ? d.sc[0] + rnd() * (d.sc[1] - d.sc[0]) : 0.8 + rnd() * 0.6;
        const ex = d.dist ? d.dist[0] + rnd() * (d.dist[1] - d.dist[0]) : 4 + rnd() * 30;
        const alt = d.alt ? d.alt[0] + rnd() * (d.alt[1] - d.alt[0]) : 1;
        c = { t: rnd(), side: rnd() < 0.5 ? 1 : -1, off: track.ancho / 2 + 4 + ex + (d.alt ? 6 : 0), sc, alt };
        if (key) share[key] = c;
      }
      let x, z;
      if (stage.sinCamino && track.relieve && !d.alt) {
        let q; if (d.g) { gruposSin[key] ||= repartoAbierto(stage, track, track.relieve, 1, stage.id * 97 + i * 13 + d.g.length)[0]; q = gruposSin[key]; } else q = puntosSin[defs.indexOf(d)]?.[i];
        if (q) { x = q.x + (d.dx || 0); z = q.z; }
      } // N1b: sin camino el decorado se reparte por todo el mapa
      if (x === undefined && d.falda && stage.sinCamino) { m.makeScale(0, 0, 0); m.setPosition(track.limites.xMax + 60, -50, 0); im.setMatrixAt(i, m); continue; } // MC6: sin sitio en una falda = sin montaña
      if (x === undefined) { track.pointAt(c.t, p); track.tangentAt(c.t, tan);
      x = p.x - tan.z * c.off * c.side + (d.dx || 0); z = p.z + tan.x * c.off * c.side; }
      if (d.alt) { m.makeScale(1, c.alt, 1); m.setPosition(x, c.alt / 2 * (d.ventana ? 0.999 : 1), z); }
      else { m.makeScale(c.sc, c.sc, c.sc); m.setPosition(x, d.y * c.sc, z); }
      if ((stage.relieve?.manzanas && track.relieve?.muro(x, z)) || (stage.arena && Math.hypot(x, z) < 48)) m.makeScale(0, 0, 0); // sin decorado dentro de manzanas ni en la arena // M1j: nada dentro de una manzana
      if (stage.sinCamino && track.piezas) { if (!im.geometry.boundingSphere) im.geometry.computeBoundingSphere(); const rg = (im.geometry.boundingBox || (im.geometry.computeBoundingBox(), im.geometry.boundingBox)), rr = Math.max(rg.max.x, -rg.min.x, rg.max.z, -rg.min.z) * c.sc; if (rr > 3 && enRuta(track, x, z, rr + 5) || enEscena(track, x, z, rr)) m.makeScale(0, 0, 0); } // lo grande no invade las rutas
      im.setMatrixAt(i, m);
      if (stage.sinCamino && !d.alt && !d.edif) grandeSolido(track, im.geometry, c.sc, x, z, m); // N3a
    }
    im.userData.n = N; if (d.sol && stage.sinCamino) im.userData.solido = d.sol; grupo.add(im);
  }
  // T2: manchas de barro/hielo (discos planos, un InstancedMesh por tipo; no se recortan con escalarDecor)
  track.superficies ||= construirSuperficies(stage, track);
  for (const tipo of ['barro', 'hielo']) {
    const l = track.superficies.filter(f => f.tipo === tipo); if (!l.length) continue;
    const mat = new THREE.MeshBasicMaterial(tipo === 'barro' ? { color: 0x5a4128 } : { color: 0xd8f0ff, transparent: true, opacity: 0.7 });
    const im = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), mat, l.length);
    l.forEach((f, i) => { m.makeScale(f.r, 1, f.r); m.setPosition(f.x, 0.06, f.z); im.setMatrixAt(i, m); });
    im.userData.superficie = true; grupo.add(im);
  }
  return grupo;
}

// S11: calidad baja dibuja solo el 60 % de las instancias del decorado.
export function escalarDecor(grupo, baja) {
  for (const im of grupo.children) if (im.userData.n) { const c = baja ? Math.ceil(im.userData.n * 0.6) : im.userData.n; if (im.userData.ventana) im.userData.nTotal = c; else im.count = c; }
}

// Chevrones en el exterior de las curvas cerradas (cambio de tangente > 25° en 40 u). Función pura de datos + malla.
export function detectarCurvas(track) {
  const L = track.length, a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), out = []; let libre = 0; // un chevrón por curva: tras emitir uno se saltan 60 u
  for (let s = 20; s < L - 60; s += 20) {
    if (s < libre) continue;
    const t0 = s / L, t1 = (s + 40) / L;
    track.tangentAt(t0, a); track.tangentAt(t1, b);
    const ang = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    if (ang > (25 * Math.PI) / 180) {
      const nx = -a.z, nz = a.x, dentro = (b.x - a.x) * nx + (b.z - a.z) * nz;
      track.pointAt(t0, p);
      libre = s + 60;
      out.push({ x: p.x, z: p.z, side: dentro > 0 ? -1 : 1, nx, nz, heading: Math.atan2(a.x, a.z) });
    }
  }
  return out;
}
export function buildChevrones(track) {
  const cs = detectarCurvas(track); if (!cs.length) return null;
  const geo = new THREE.ConeGeometry(1.4, 2.2, 3); geo.rotateX(Math.PI / 2); // punta hacia +z
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd800 }), cs.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
  cs.forEach((c, i) => {
    const off = track.ancho / 2 + 2.5; pos.set(c.x + c.nx * off * c.side, 1.6, c.z + c.nz * off * c.side);
    e.set(0, c.heading, 0); q.setFromEuler(e); m.compose(pos, q, one); im.setMatrixAt(i, m);
  });
  return im;
}
