// PIEZAS: lo que convierte el campo abierto en una carrera. Puro, sin Three. Sin camino pintado: entre obstáculo y obstáculo se tienden
// RUTAS (curvas de hueco a hueco) y sobre ellas se colocan piezas jugables: regueros de herraduras, vallas para saltar, rampas y tiras de turbo.
// Cada hueco tiene un riesgo: 'rojo' (estrecho: tira de turbo y herraduras), 'ambar' y 'verde' (ancho y tranquilo, poco premio).
import { construirBandas, coordBanda } from './bandas.js';
import { terrenoEn } from './terrain.js';
import { asentamientos } from './asentamientos.js';
import { plazas } from './plazas.js';
import { hitos, solidosHito } from './hitos.js';
import { darTurbo, estilo, sumarHerradura, perderHerraduras, romperCombo } from './flujo.js';
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const TIRA = { largo: 9, ancho: 6 }, VALLA_ANCHO = 11, MEDIO_ARCO = 9.5, ANCHO_RUTA = 5, R_HERRADURA = 2.6;
export const riesgoDe = h => (h.tipo === 'salto' || h.ancho <= 12 ? 'rojo' : h.alto > 0 || h.ancho < 26 ? 'ambar' : 'verde');
// TÚNELES: un tramo de ruta que se cruza por dentro (casco de barco, mina, cueva, granero…). LANZADORES: géiseres y remolinos que te mandan por los aires.
export const TUNEL = { medio: 7.4, pared: 1.9, puntos: 13 }, LANZADOR = { r: 3.6, vy: 17.5, cd: 2.6 };
// Carácter de cada bioma: cuántas vallas, rampas y curvas llevan sus rutas (peso de cada módulo).
const CARACTER = {
  playa: { valla: 1.2, rampa: 1.4, eses: 1.2, tira: 0.8 }, desierto: { valla: 0.7, rampa: 1.5, eses: 1.4, tira: 1 }, montana: { valla: 1.2, rampa: 1.1, eses: 1.3, tira: 0.8 },
  llanura: { valla: 2.2, rampa: 0.9, eses: 0.8, tira: 0.8 }, pantano: { valla: 1.3, rampa: 1, eses: 1.4, tira: 1 }, invierno: { valla: 0.9, rampa: 1.3, eses: 1.8, tira: 0.8 }, ciudad: { valla: 1.6, rampa: 1.1, eses: 0.9, tira: 1.3 },
};
const herm = (a, ta, b, tb, s) => { const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * ta + (-2 * s3 + 3 * s2) * b + (s3 - s2) * tb; };

export function generarPiezas(stage, track) {
  const P = { rutas: [], herraduras: [], tiras: [], vallas: [], rampas: [], puertas: [], arcos: [], tuneles: [], lanzadores: [], celdas: new Map() };
  if (!track.sinCamino || !track.relieve || stage.arena) return P;
  const R = track.relieve, rnd = mulberry32((stage.id || 1) * 7717 + Math.round(stage.largo)), car = CARACTER[stage.decor] || CARACTER.llanura;
  const bandas = (track.bandas ||= construirBandas(stage, track)).filter(b => b.tipo !== 'bosque' && (b.huecos.length || b.saltos?.length)).sort((a, b) => a.cz - b.cz);
  const asent = (track.asentamientos ||= asentamientos(stage, track)), solidos = [...(track.plazas ||= plazas(stage, track)).flatMap(p => p.arboles.map(t => ({ ...t, r: 1.4 }))), ...(track.hitos ||= hitos(stage, track)).flatMap(solidosHito), ...asent.flatMap(a => a.piezas)], W = stage.anchoMapa / 2 - 14;
  const agua = (x, z) => terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua';
  const cerca = (l, x, z, d) => l.some(q => Math.hypot(q.x - x, q.z - z) < d);
  const pisable = (x, z, r = 2) => Math.abs(x) < W && !R.muro(x, z) && !R.muro(x + r, z) && !R.muro(x - r, z) && !R.muro(x, z + r) && !R.muro(x, z - r) && !agua(x, z);
  const libreCasas = (x, z, d) => !solidos.some(q => Math.hypot(q.x - x, q.z - z) < q.r + d);
  const llano = (x, z, h, r) => { const a = R.altura(x, z), sx = Math.sin(h), sz = Math.cos(h); return [[sx, sz], [-sx, -sz], [sz, -sx], [-sz, sx]].every(([dx, dz]) => pisable(x + dx * r, z + dz * r) && Math.abs(R.altura(x + dx * r, z + dz * r) - a) < 0.28 * r); };

  // --- Capas: salida → huecos de cada banda → meta ---
  const capas = [[{ ent: { x: 0, z: 8 }, sal: { x: 0, z: 8 }, nx: 0, nz: 1, u: 0 }]];
  for (const b of bandas) {
    const esp = (b.fondo || b.ancho || 20) / 2, hs = [...b.huecos, ...(b.saltos || []).map(s => ({ tipo: 'salto', u: s.u, ancho: s.ancho }))];
    capas.push(hs.map(h => { const cx = b.cx + b.dx * h.u, cz = b.cz + b.dz * h.u, m = esp + (h.tipo === 'salto' ? 26 : 12); return { ent: { x: cx - b.nx * m, z: cz - b.nz * m }, sal: { x: cx + b.nx * m, z: cz + b.nz * m }, nx: b.nx, nz: b.nz, u: h.u, h, b, esp, cx, cz, riesgo: riesgoDe(h) }; }));
  }
  const zEmb = (stage.embudo ? stage.embudo.desde + 0.05 : 0.95) * stage.largo;
  capas.push([{ ent: { x: 0, z: zEmb }, sal: { x: 0, z: stage.largo - 18 }, nx: 0, nz: 1, u: 0, meta: true }]);

  const curva = (a, b) => { // Hermite que sale y entra recto al hueco, con un vaivén que invita a derrapar
    const dx = b.ent.x - a.sal.x, dz = b.ent.z - a.sal.z, L = Math.hypot(dx, dz); if (dz < 12) return null;
    const k = Math.min(L * 0.9, 150), n = Math.max(6, Math.ceil(L / 3)), pts = [], amp = Math.min(22, L * 0.075) * (rnd() < 0.5 ? 1 : -1) * Math.min(1.25, car.eses);
    const ondas = L > 190 ? 2 : 1;
    for (let i = 0; i <= n; i++) {
      const s = i / n, x0 = herm(a.sal.x, a.nx * k, b.ent.x, b.nx * k, s), z0 = herm(a.sal.z, a.nz * k, b.ent.z, b.nz * k, s), env = Math.sin(Math.PI * s) ** 1.2;
      let x = x0 + amp * env * Math.sin(2 * Math.PI * ondas * s), z = z0;
      const hol = stage.decor === 'ciudad' ? 10 : 5; if (!pisable(x, z, 4) || !libreCasas(x, z, hol)) for (const o of [6, -6, 12, -12, 20, -20, 30, -30]) if (pisable(x + o, z, 4) && libreCasas(x + o, z, hol)) { x += o; break; }
      pts.push({ x: Math.max(-W, Math.min(W, x)), z });
    }
    for (let v = 0; v < 6; v++) for (let i = 1; i < pts.length - 1; i++) pts[i].x = (pts[i - 1].x + pts[i].x * 2 + pts[i + 1].x) / 4; // alisa los esquivos
    for (let v = 0; v < 6; v++) { for (const p of pts) for (const q of solidos) { const m = q.r + 3.6, d = Math.hypot(p.x - q.x, p.z - q.z); if (d < m) p.x += (p.x >= q.x ? 1 : -1) * (m - d); } if (v < 5) for (let i = 1; i < pts.length - 1; i++) pts[i].x = (pts[i - 1].x + pts[i].x * 2 + pts[i + 1].x) / 4; } // …sin volver a meterse en una casa al alisar
    return pts;
  };
  const rumbo = (pts, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return Math.atan2(b.x - a.x, b.z - a.z); };
  const poner = { // cada módulo ocupa un tramo de la ruta (índice de punto; paso ≈ 3 u) y devuelve cuántos puntos usa (0 = no cabe)
    reguero(pts, i, n = 7) { const lote = P.herraduras.length ? P.herraduras[P.herraduras.length - 1].lote + 1 : 1, k0 = P.herraduras.length; for (let j = 0; j < n && i + j * 2 < pts.length; j++) { const q = pts[i + j * 2]; if (pisable(q.x, q.z, 1.5)) P.herraduras.push({ x: q.x, z: q.z, y: 0, lote }); } return P.herraduras.length > k0 ? n * 2 : 0; },
    valla(pts, i) { const q = pts[i], h = rumbo(pts, i); if (!q || !llano(q.x, q.z, h, 4.5) || cerca(P.vallas, q.x, q.z, 30) || cerca(P.rampas, q.x, q.z, 22) || cerca(P.tiras, q.x, q.z, 8)) return 0; P.vallas.push({ x: q.x, z: q.z, h, ancho: VALLA_ANCHO, rota: 0 }); const m = pts[Math.min(pts.length - 1, i + 1)], lote = (P.herraduras.at(-1)?.lote || 0) + 1; for (const [d, y] of [[-3, 0.6], [0, 1.5], [3, 0.6]]) P.herraduras.push({ x: q.x + Math.sin(h) * d, z: q.z + Math.cos(h) * d, y, lote }); return m ? 5 : 0; },
    rampa(pts, i) { const q = pts[i], h = q && rumbo(pts, i); if (!q || i + 12 >= pts.length || !llano(q.x, q.z, h, 5) || cerca(P.rampas, q.x, q.z, 60) || cerca(P.vallas, q.x, q.z, 26)) return 0;
      const sx = Math.sin(h), sz = Math.cos(h); for (let d = 6; d <= 34; d += 7) if (!pisable(q.x + sx * d, q.z + sz * d, 3)) return 0; // aterrizaje despejado
      P.rampas.push({ x: q.x, z: q.z, heading: h, t: q.z / stage.largo, pieza: true }); const lote = (P.herraduras.at(-1)?.lote || 0) + 1, V = 26, vy = 11.9; for (const s of [0.18, 0.38, 0.6, 0.82, 1.02]) P.herraduras.push({ x: q.x + sx * (2.4 + V * s), z: q.z + sz * (2.4 + V * s), y: vy * s - 10 * s * s, lote }); return 14; },
    tira(pts, i) { const q = pts[i], h = q && rumbo(pts, i); if (!q || !llano(q.x, q.z, h, 4) || cerca(P.tiras, q.x, q.z, 45) || cerca(P.vallas, q.x, q.z, 12)) return 0; P.tiras.push({ x: q.x, z: q.z, h }); return 5; },
  };

  // 1) Todas las rutas
  for (let c = 0; c < capas.length - 1; c++) {
    const A = capas[c], B = capas[c + 1], pares = new Set(), par = (a, b) => pares.add(a + ',' + b);
    B.forEach((b, j) => { let m = 0; A.forEach((a, i) => { if (Math.abs(a.sal.x - b.ent.x) < Math.abs(A[m].sal.x - b.ent.x)) m = i; }); par(m, j); }); // a cada hueco se llega desde el más cercano
    A.forEach((a, i) => { if ([...pares].some(p => +p.split(',')[0] === i)) return; let m = 0; B.forEach((b, j) => { if (Math.abs(a.sal.x - b.ent.x) < Math.abs(a.sal.x - B[m].ent.x)) m = j; }); par(i, m); }); // y de cada hueco se sale hacia alguno
    for (const p of pares) { const [i, j] = p.split(',').map(Number), a = A[i], b = B[j], pts = curva(a, b); if (pts) P.rutas.push({ pts, riesgo: b.riesgo || 'ambar', desde: a, hasta: b, capa: c }); }
  }
  // 2) Túneles: los tramos más limpios de las rutas, repartidos a lo largo de la etapa
  const pasaCerca = (o, q, d) => { o.paso ??= Math.max(...o.pts.map((p, i) => (i ? Math.hypot(p.x - o.pts[i - 1].x, p.z - o.pts[i - 1].z) : 0))); for (let i = 0; i < o.pts.length;) { const l = Math.hypot(o.pts[i].x - q.x, o.pts[i].z - q.z); if (l < d) return true; i += Math.max(1, Math.floor((l - d) / o.paso)); } return false; }; // salta los puntos que no pueden estar cerca
  const SPRINTS = [1 / 3, 2 / 3].map(t => t * stage.largo), lejosSprint = z => SPRINTS.every(q => Math.abs(z - q) > 26), cand = [];
  for (const r of P.rutas) { const n = TUNEL.puntos; let mejor = null;
    for (let i = 7; i + n < r.pts.length - 7; i++) { let giro = 0, ok = true, y0 = R.altura(r.pts[i].x, r.pts[i].z);
      for (let k = 0; ok && k < n; k++) { const q = r.pts[i + k], h = rumbo(r.pts, i + k), cx = Math.cos(h), sz = Math.sin(h); if (k) giro += Math.abs(Math.atan2(Math.sin(h - rumbo(r.pts, i + k - 1)), Math.cos(h - rumbo(r.pts, i + k - 1))));
        const y = R.altura(q.x, q.z); ok = q.z > 130 && q.z < stage.largo * 0.85 && Math.abs(q.x) < W - 22 && lejosSprint(q.z) && Math.abs(y - y0) < 0.55 && [-10.5, -5, 5, 10.5].every(o => { const x = q.x + cx * o, z = q.z - sz * o; return !R.muro(x, z) && !agua(x, z) && Math.abs(R.altura(x, z) - y) < 1.7; }) && libreCasas(q.x, q.z, 14) && (k % 3 || !P.rutas.some(o => o !== r && pasaCerca(o, q, 19))); y0 = y; }
      if (!ok) continue; const v = giro + Math.abs(i + n / 2 - r.pts.length / 2) / r.pts.length; if (!mejor || v < mejor.v) mejor = { v, i }; }
    if (mejor) cand.push({ r, ...mejor, z: r.pts[mejor.i].z, x: r.pts[mejor.i].x }); }
  cand.sort((a, b) => a.v - b.v); for (const q of cand) { if (P.tuneles.length >= 4) break; if (P.tuneles.some(t => Math.abs(t.pts[0].z - q.z) < 170)) continue; P.tuneles.push({ pts: q.r.pts.slice(q.i, q.i + TUNEL.puntos).map((p, k) => ({ x: p.x, z: p.z, h: rumbo(q.r.pts, q.i + k) })), ruta: q.r, i: q.i }); }
  const enTunel = (x, z, d) => P.tuneles.some(t => t.pts.some(p => Math.hypot(p.x - x, p.z - z) < d));
  for (const t of P.tuneles) { const lote = (P.herraduras.at(-1)?.lote || 0) + 1; for (let k = 1; k < t.pts.length; k += 2) P.herraduras.push({ x: t.pts[k].x, z: t.pts[k].z, y: 0, lote }); const m = t.pts[2]; P.tiras.push({ x: m.x, z: m.z, h: m.h, fija: true }); }
  // 3) Lanzadores: a un lado de la ruta, con todo despejado donde se cae
  const porCapa = {}; for (const r of P.rutas.map(r => [rnd(), r]).sort((a, b) => a[0] - b[0]).map(q => q[1])) { if (P.lanzadores.length >= 9) break; if ((porCapa[r.capa] || 0) >= 2) continue;
    for (const s of [0.28, 0.62, 0.45]) { const i = Math.floor(r.pts.length * s), q = r.pts[i]; if (!q || r.pts.length < 26) continue; const h = rumbo(r.pts, i), l = rnd() < 0.5 ? 1 : -1, x = q.x + Math.cos(h) * 5 * l, z = q.z - Math.sin(h) * 5 * l, sx = Math.sin(h), sz = Math.cos(h);
      if (z < 120 || z > stage.largo * 0.86 || !lejosSprint(z) || cerca(P.lanzadores, x, z, 130) || enTunel(x, z, 30) || !llano(x, z, h, 5) || !libreCasas(x, z, 7)) continue;
      let ok = true; for (let d = 6; ok && d <= 60; d += 6) { const px = x + sx * d, pz = z + sz * d; ok = pisable(px, pz, 3) && !enTunel(px, pz, 14) && libreCasas(px, pz, 3); } if (!ok) continue;
      P.lanzadores.push({ x, z, h }); porCapa[r.capa] = (porCapa[r.capa] || 0) + 1; const lote = (P.herraduras.at(-1)?.lote || 0) + 1; for (const t of [0.3, 0.6, 0.9, 1.2, 1.5]) P.herraduras.push({ x: x + sx * 25 * t, z: z + sz * 25 * t, y: LANZADOR.vy * t - 10 * t * t, lote }); break; } }
  const libre = (x, z, d) => !enTunel(x, z, 12 + d) && !cerca(P.lanzadores, x, z, 10 + d);
  { const { valla, rampa, tira } = poner; poner.valla = (p, i) => (p[i] && libre(p[i].x, p[i].z, 4) ? valla(p, i) : 0); poner.rampa = (p, i) => (p[i] && libre(p[i].x, p[i].z, 6) && libre(p[i].x + Math.sin(rumbo(p, i)) * 22, p[i].z + Math.cos(rumbo(p, i)) * 22, 8) ? rampa(p, i) : 0); poner.tira = (p, i) => (p[i] && libre(p[i].x, p[i].z, 2) ? tira(p, i) : 0); }
  // 4) Módulos en orden aleatorio ponderado, separados ≥ 24 u: siempre hay algo a la vista, nunca todo a la vez
  for (const ru of P.rutas) {
    const pts = ru.pts; let k = ru.capa === 0 ? 12 : 3; const fin = pts.length - 8, cola = []; let ult = '';
    while (k < fin) {
      if (!cola.length) { const pool = ['valla', 'rampa', 'tira'].map(n => [n, (car[n] || 1) * (n === 'tira' ? (ru.riesgo === 'rojo' ? 1.2 : 0.35) : 1) * (0.4 + rnd())]).sort((x, y) => y[1] - x[1]).map(x => x[0]).filter(x => x !== ult); cola.push('reguero', pool[0], 'reguero', pool[1] || 'valla'); }
      const m = cola.shift(); ult = m === 'reguero' ? ult : m;
      const usado = poner[m](pts, k, m === 'reguero' ? 5 + Math.floor(rnd() * 4) : undefined); k += usado ? usado + 6 + Math.floor(rnd() * 4) : 2;
    }
  }
  // Arcos del bioma sobre las rutas largas: se pasa por debajo (dan escala y velocidad, y sirven para orientarse)
  for (const r of [...P.rutas].sort((a, b) => b.pts.length - a.pts.length)) { if (P.arcos.length >= 6) break;
    for (const s of [0.5, 0.42, 0.6, 0.34, 0.68]) { const i = Math.floor(r.pts.length * s), q = r.pts[i], h = rumbo(r.pts, i), c = Math.cos(h), sn = Math.sin(h); if (cerca(P.arcos, q.x, q.z, 150) || !libre(q.x, q.z, 12) || cerca(P.rampas, q.x, q.z, 34) || cerca(P.vallas, q.x, q.z, 14) || Math.abs(q.x) > W - 20) continue;
      if (![-1, 1].every(e => { const x = q.x + c * MEDIO_ARCO * e, z = q.z - sn * MEDIO_ARCO * e; return pisable(x, z, 3) && libreCasas(x, z, 3) && Math.abs(R.altura(x, z) - R.altura(q.x, q.z)) < 2.2 && !P.rutas.some(o => o !== r && o.pts.some(p => Math.hypot(p.x - x, p.z - z) < 7)); })) continue;
      P.arcos.push({ x: q.x, z: q.z, h }); break; } }
  // Los huecos arriesgados llevan su premio dentro: tira de turbo a la entrada y herraduras al cruzar
  for (const capa of capas) for (const n of capa) if (n.h) {
    P.puertas.push({ x: n.ent.x - n.nx * 6, z: n.ent.z - n.nz * 6, h: Math.atan2(n.nx, n.nz), ancho: Math.max(9, Math.min(30, n.h.ancho)), riesgo: n.riesgo, tipo: n.h.tipo });
    if (n.riesgo !== 'rojo') { if (n.riesgo === 'ambar') { const lote = (P.herraduras.at(-1)?.lote || 0) + 1; for (let d = -8; d <= 8; d += 5) { const x = n.cx + n.nx * d, z = n.cz + n.nz * d; if (!R.muro(x, z) && !agua(x, z)) P.herraduras.push({ x, z, y: 0, lote }); } } continue; }
    const m = n.esp + (n.h.tipo === 'salto' ? 30 : 9), tx = n.cx - n.nx * m, tz = n.cz - n.nz * m; if (!R.muro(tx, tz)) P.tiras.push({ x: tx, z: tz, h: Math.atan2(n.nx, n.nz), fija: true });
    const lote = (P.herraduras.at(-1)?.lote || 0) + 1;
    if (n.h.tipo === 'salto') for (let q = 0; q <= 5; q++) { const s = 0.35 + q * 0.42, d = -n.esp - 2 + 30 * s; P.herraduras.push({ x: n.cx + n.nx * d, z: n.cz + n.nz * d, y: Math.max(0, 19 * s - 6 * s * s), lote }); }
    else for (let d = -n.esp + 2; d <= n.esp; d += 5) P.herraduras.push({ x: n.cx + n.nx * d, z: n.cz + n.nz * d, y: 0, lote });
  }
  // Recta final: dos tiras escalonadas y tres filas de herraduras para el último pique
  for (const [x, dz] of [[-10, 95], [10, 60]]) if (pisable(x, stage.largo - dz, 3)) P.tiras.push({ x, z: stage.largo - dz, h: 0, fija: true });
  // Nada encima de nada: las herraduras lejos de casas y repetidas fuera
  P.herraduras = P.herraduras.filter(q => libreCasas(q.x, q.z, 1.2)); const vistas = []; P.herraduras = P.herraduras.filter(q => { if (vistas.some(v => Math.abs(v.x - q.x) < 2.2 && Math.abs(v.z - q.z) < 2.2)) return false; vistas.push(q); return true; });
  P.herraduras.forEach((q, i) => { q.i = i; }); P.lotes = {}; for (const q of P.herraduras) P.lotes[q.lote] = (P.lotes[q.lote] || 0) + 1;
  for (const r of P.rutas) for (const q of r.pts) { const k = Math.floor(q.x / 12) + ',' + Math.floor(q.z / 12); (P.celdas.get(k) || P.celdas.set(k, []).get(k)).push(q); }
  for (const l of [P.rampas, P.vallas]) for (const q of l) { const h = q.heading ?? q.h; for (let d = -6; d <= 24; d += 3) { const o = { x: q.x + Math.sin(h) * d, z: q.z + Math.cos(h) * d }, k = Math.floor(o.x / 12) + ',' + Math.floor(o.z / 12); (P.celdas.get(k) || P.celdas.set(k, []).get(k)).push(o); } }
  return P;
}
// Paredes de los túneles: círculos seguidos a cada lado (chocar desliza). El hueco libre mide 2·medio.
export function solidosTunel(P) { const out = [], D = TUNEL.medio + TUNEL.pared; for (const t of P?.tuneles || []) for (let i = 0; i < t.pts.length - 1; i++) { const a = t.pts[i], b = t.pts[i + 1]; for (const k of [0, 0.5]) { const h = a.h + Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)) * k, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; for (const s of [-1, 1]) out.push({ x: x + Math.cos(h) * D * s, z: z - Math.sin(h) * D * s, r: TUNEL.pared }); } } return out; }
// ¿Dentro de un túnel? 0..1 según lo metido que esté (para cámara, luz y sonido).
export function dentroTunel(P, x, z) { let m = 0; for (const t of P?.tuneles || []) { if (Math.abs(t.pts[6].z - z) > 40) continue; for (let i = 0; i < t.pts.length; i++) { const p = t.pts[i]; if (Math.hypot(p.x - x, p.z - z) < 6.5) m = Math.max(m, Math.min(1, (Math.min(i, t.pts.length - 1 - i) + 1) / 3)); } } return m; }
export const piezasDe = (stage, track) => (track.piezas ||= generarPiezas(stage, track));
// ¿Está (x, z) a menos de `d` u de una ruta? Lo usan obstáculos y decorado para dejar el pasillo limpio (en los bosques abre un sendero).
export function enRuta(track, x, z, d = ANCHO_RUTA) {
  const C = track.piezas?.celdas; if (!C?.size) return false; const cx = Math.floor(x / 12), cz = Math.floor(z / 12), n = Math.ceil(d / 12);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const q of C.get((cx + i) + ',' + (cz + j)) || []) if (Math.hypot(q.x - x, q.z - z) < d) return true;
  return false;
}
// Punto de la ruta que lleva a (hx, hz) `dv` puntos por delante del corredor, si está a menos de `dMax` u de ella. Lo usa la IA.
export function seguirRuta(track, r, hueco, dv = 7, dMax = 45) {
  let m = null, md = dMax;
  for (const ru of track.piezas?.rutas || []) { if (hueco ? ru.hasta.h !== hueco && ru.hasta.u !== hueco.u : !ru.hasta.meta) continue; const P = ru.pts; if (r.z < P[0].z - 30 || r.z > P[P.length - 1].z) continue; for (let i = 0; i < P.length; i += 2) { const d = Math.hypot(P[i].x - r.x, P[i].z - r.z); if (d < md) { md = d; m = P[Math.min(P.length - 1, i + dv)]; } } }
  return m;
}

// --- En carrera ---
export class Piezas {
  constructor(race) { this.race = race; this.P = piezasDe(race.track.stage, race.track); this.tomadas = new Uint8Array(this.P.herraduras.length); this.lotes = { ...this.P.lotes }; for (const v of this.P.vallas) v.rota = 0; for (const l of this.P.lanzadores) { l.cd = null; l.t = -9; } this.cdTira = new Map(); this.rej = new Map(); this.P.herraduras.forEach(q => { const k = Math.floor(q.z / 20); (this.rej.get(k) || this.rej.set(k, []).get(k)).push(q); }); this.prev = new Map(); }
  update(dt) {
    const R = this.race.racers, jug = R[0];
    if (!jug.finished && (!jug.ai || jug.piedad)) for (let k = -1; k <= 1; k++) for (const q of this.rej.get(Math.floor(jug.z / 20) + k) || []) { // herraduras: solo las recoge el jugador (los rivales no le vacían el camino)
      if (this.tomadas[q.i] || Math.hypot(q.x - jug.x, q.z - jug.z) > Math.max(R_HERRADURA, jug.iman || 0) || (!jug.iman && Math.abs((jug.y || 0) - q.y) > 2.4)) continue; // el imán de algunos poderes las atrae de lejos
      this.tomadas[q.i] = 1; sumarHerradura(jug); if (--this.lotes[q.lote] === 0 && this.P.lotes[q.lote] >= 4) jug.spinPend = (jug.spinPend || 0) + estilo(jug, 'reguero');
    }
    for (const r of R) {
      if (r.eliminado) continue;
      if (r !== jug || (r.ai && !r.piedad)) r.herr = Math.min(8, Math.floor(r.t * 11)); // los rivales llevan las suyas según avanzan
      const pr = this.prev.get(r) || { x: r.x, z: r.z }; if (!r.finished && !r.fx?.fantasma) this.vallas(r, pr);
      if (!(r.y > 0.6) && !r.finished) for (const t of this.P.tiras) { const dx = r.x - t.x, dz = r.z - t.z; if (Math.abs(dz) > 9 || Math.abs(dx) > 9) continue; const s = Math.sin(t.h), c = Math.cos(t.h); if (Math.abs(dx * s + dz * c) < TIRA.largo / 2 + 0.8 && Math.abs(dx * c - dz * s) < TIRA.ancho / 2 + 0.6 && r.speed > 4) { if (!r.turbo || r.turbo.nivel < 2 || r.turbo.t < 0.9) { darTurbo(r, 2, 'tira'); if (r.der) r.der.t += 0.3; } } }
      if (!r.finished && !(r.y > 0.4)) for (const l of this.P.lanzadores) if (!(l.cd?.get(r) > this.race.time) && Math.abs(l.z - r.z) < LANZADOR.r && Math.hypot(l.x - r.x, l.z - r.z) < LANZADOR.r && r.speed > 5) { (l.cd ||= new Map()).set(r, this.race.time + LANZADOR.cd); l.t = this.race.time; r.vy = LANZADOR.vy; r.y = 0.001; r.der = null; r.rampa = true; r.truco = { acum: 0, hecho: false }; r.giroVis = 0; (r.flujo ||= []).push({ que: 'lanza' }); }
      this.prev.set(r, { x: r.x, z: r.z });
    }
  }
  vallas(r, pr) {
    for (const v of this.P.vallas) {
      if (v.rota || Math.abs(r.z - v.z) > 14) continue;
      const s = Math.sin(v.h), c = Math.cos(v.h), a0 = (pr.x - v.x) * s + (pr.z - v.z) * c, a1 = (r.x - v.x) * s + (r.z - v.z) * c, lat = (r.x - v.x) * c - (r.z - v.z) * s;
      if (r.ai && !r.piedad && !(r.y > 0) && a1 < -3 && a1 > -9 && Math.abs(lat) < v.ancho / 2 + 1) { const f = (r._valla ||= new Map()); if (!f.has(v)) { f.set(v, Math.random() < 0.55 + 0.45 * Math.min(1, r.ai.dif - 0.1)); if (f.get(v)) { r.vy = 7; r.y = 0.001; } } }
      if (Math.sign(a0) === Math.sign(a1) || Math.abs(a1 - a0) > 12 || Math.abs(lat) > v.ancho / 2 + 0.7) continue;
      if ((r.y || 0) > 0.35) { r.nVallas = (r.nVallas || 0) + 1; darTurbo(r, 1, 'valla'); r.spinPend = (r.spinPend || 0) + estilo(r, 'valla'); }
      else { v.rota = this.race.time || 0.01; v.vx = s * r.speed; v.vz = c * r.speed; r.speed *= r.turbo ? 0.85 : 0.6; r.der = null; romperCombo(r); perderHerraduras(r, 2); (r.flujo ||= []).push({ que: 'rompe' }); } // romperla frena, pero no tira al suelo
    }
  }
}
