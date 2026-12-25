// CONDUCTOR: cómo llevan el caballo los rivales en las etapas sin camino. Puro, sin Three.
// 1) PLAN: elige una cadena de rutas (piezas.js) de la salida a la meta por coste, gustos y para no ir todos en fila.
// 2) CARRIL: cada 0,2 s decide por qué lado ir (adelantar, esquivar peligros, coger turbos, apurar la curva, ir a rebufo).
// 3) MANOS: apunta a un punto por delante según la velocidad, afloja solo si la curva no cabe y derrapa de verdad.
// 4) SALIR DEL LÍO: si algo lo saca de la ruta vuelve a la más cercana rodeando muros y rocas; recolocarlo es el último recurso.
import { terrenoEn } from './terrain.js';
import { vmaxDe } from './flujo.js';
import { iaDe } from '../data/ia.js';
const PASO = 3, HOLGURA = 7, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), norma = a => Math.atan2(Math.sin(a), Math.cos(a));
export const usaConductor = race => !!(race.track.sinCamino && race.track.piezas?.rutas?.length && !race.arena);
const esAgua = (tr, x, z) => terrenoEn(tr.stage, tr.rios || [], x, z, 999).tipo === 'agua';

// --- Grafo de rutas, uno por carrera (los obstáculos no cambian) ---
function grafo(race) {
  if (race._grafo) return race._grafo;
  const tr = race.track, sale = new Map(), usos = new Map(), aristas = tr.piezas.rutas.map(ru => { let l = 0; for (let i = 1; i < ru.pts.length; i++) l += Math.hypot(ru.pts[i].x - ru.pts[i - 1].x, ru.pts[i].z - ru.pts[i - 1].z);
    const zonas = (race.zonas?.lista || []).filter(q => ru.pts.some(p => Math.hypot(p.x - q.x, p.z - q.z) < q.r)).length; return { ru, a: ru.desde, b: ru.hasta, l, zonas }; });
  for (const e of aristas) (sale.get(e.a) || sale.set(e.a, []).get(e.a)).push(e);
  return (race._grafo = { sale, usos, aristas, inicio: aristas[0].a, lineas: new Map() });
}
// Lo que cuesta cruzar por un hueco: largo del cruce y lo que frena (agua). El salto ahorra terreno y encima lanza.
const cruce = n => (n.meta ? 0 : 2 * Math.hypot(n.cx - n.ent.x, n.cz - n.ent.z) * (n.h.tipo === 'vado' ? 1.35 : n.h.tipo === 'salto' ? 0.85 : 1));
function gusto(r, G, n, P) { // manías de cada uno, fijas por carrera: le gusta más un paso que otro; los agresivos buscan el salto
  const g = (r.ai.gustos ||= new Map()); let v = g.get(n); if (v === undefined) { v = Math.random() * 75 + (n.h?.tipo === 'salto' ? ((P.agresividad || 1) > 1.2 ? -55 : 15) : n.riesgo === 'rojo' ? 14 * (1 - r.def.stats.manejo) : 0); g.set(n, v); } return v + 22 * (G.usos.get(n) || 0);
}
function mejorCadena(r, G, desde, P) { // coste mínimo hasta la meta (el grafo va por capas y es pequeño)
  const memo = new Map(), f = n => { if (n.meta) return { c: 0, e: null }; if (memo.has(n)) return memo.get(n); let m = { c: Infinity, e: null }; for (const e of G.sale.get(n) || []) { const c = e.l + cruce(e.b) + gusto(r, G, e.b, P) + (e.zonas && !P.salto && (P.agresividad || 1) <= 1.2 ? 45 * e.zonas : 0) + f(e.b).c; if (c < m.c) m = { c, e }; } memo.set(n, m); return m; };
  const out = []; let n = desde; while (!n.meta) { const { e } = f(n); if (!e) break; out.push(e); n = e.b; } return out;
}
// Une rutas y cruces en una sola línea con rumbo, curvatura y cuánto se puede abrir a cada lado (sin muro, agua ni cosas sólidas).
function trazar(race, G, cad) {
  const clave = cad.map(e => G.aristas.indexOf(e)).join('.'), ya = G.lineas.get(clave); if (ya) return ya;
  const tr = race.track, R = tr.relieve, L = { x: [], z: [], h: [], k: [], s: [], iz: [], de: [], nodo: [] }, pon = (x, z, n) => { const i = L.x.length - 1; if (i >= 0 && Math.hypot(L.x[i] - x, L.z[i] - z) < 0.8) return; L.x.push(x); L.z.push(z); L.nodo.push(n || null); };
  const recta = (a, b, n) => { const l = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(1, Math.round(l / PASO)); for (let i = 0; i <= m; i++) pon(a.x + (b.x - a.x) * i / m, a.z + (b.z - a.z) * i / m, n); };
  for (const e of cad) { for (const p of e.ru.pts) pon(p.x, p.z); recta(e.b.ent, e.b.meta ? { x: tr.meta.x, z: tr.meta.z + 24 } : e.b.sal, e.b.meta ? null : e.b); }
  const N = L.x.length; for (let v = 0; v < 3; v++) for (let i = 1; i < N - 1; i++) if (!L.nodo[i]) { L.x[i] = (L.x[i - 1] + 2 * L.x[i] + L.x[i + 1]) / 4; L.z[i] = (L.z[i - 1] + 2 * L.z[i] + L.z[i + 1]) / 4; }
  L.s[0] = 0; for (let i = 1; i < N; i++) L.s[i] = L.s[i - 1] + Math.hypot(L.x[i] - L.x[i - 1], L.z[i] - L.z[i - 1]);
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); L.h[i] = Math.atan2(L.x[b] - L.x[a], L.z[b] - L.z[a]); }
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); L.k[i] = norma(L.h[b] - L.h[a]) / Math.max(1, L.s[b] - L.s[a]); }
  for (let i = 0; i < N; i++) { const n = L.nodo[i], c = Math.cos(L.h[i]), sn = Math.sin(L.h[i]), tope = n ? Math.min(HOLGURA, Math.max(0, n.h.ancho / 2 - 2.2)) : HOLGURA, vado = n && n.h.tipo !== 'puente', lado = g => { let o = 0; for (; o < tope; o += 1) { const x = L.x[i] + c * g * (o + 1.6), z = L.z[i] - sn * g * (o + 1.6); if ((!(n?.h.tipo === 'salto') && R?.solido(x, z)) || (!vado && !n && esAgua(tr, x, z)) || race.rejilla?.cerca(x, z, 0.9).length) break; } return Math.min(tope, o); }; L.de[i] = lado(1); L.iz[i] = lado(-1); }
  L.n = N; L.largo = L.s[N - 1]; G.lineas.set(clave, L); return L;
}
function planear(r, race, P, desde = null, previa = null) {
  const G = grafo(race), a = r.ai, cad = mejorCadena(r, G, desde || G.inicio, P); if (previa) cad.unshift(previa); if (!cad.length) return null;
  for (const n of a.nodos || []) G.usos.set(n, (G.usos.get(n) || 1) - 1); a.nodos = cad.map(e => e.b); for (const n of a.nodos) G.usos.set(n, (G.usos.get(n) || 0) + 1);
  a.linea = trazar(race, G, cad); a.i = 0; return a.linea;
}

// Al empezar otra carrera el rival olvida la anterior (línea, gustos, esperas con hora…); su nivel y su nombre se quedan.
const EFIMERO = ['linea', 'nodos', 'i', 'fuera', 'lat', 'latObj', 'latReal', 'tCar', 'ref', 'escapa', 'sinDer', 'sinDesvio', 'tDesvio', 'perdido', 'tPlan', 'gustos', 'carrilP', 'listo', 'puesto', 'arranque', 'espera', 'movEspera', 'standOk', 'saltoOk', 'spr', 'tomar', 'sinAtajoHasta', 'tRef', 'tSin', 'tSig', 'nRecol'];
export function olvidar(r) { if (!r.ai) return; for (const k of EFIMERO) delete r.ai[k]; r.ai.giro = 0; r.ayuda = 0; r._valla = null; }
// Deja trazadas las líneas durante la carga: en el «¡YA!» no hay tirón.
export function preparar(race) { if (usaConductor(race)) for (const r of race.racers) if (r.ai && !r.ai.linea) planear(r, race, iaDe(r.def.id)); }

// --- Dónde estoy en mi línea ---
const visible = (race, x0, z0, x1, z1) => { const R = race.track.relieve; if (!R) return true; const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 4); for (let i = 1; i <= n; i++) if (R.solido(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
function buscar(L, r, i0, i1) { let m = i0, md = Infinity; for (let i = Math.max(0, i0); i <= Math.min(L.n - 1, i1); i++) { const d = (L.x[i] - r.x) ** 2 + (L.z[i] - r.z) ** 2; if (d < md) { md = d; m = i; } } return [m, Math.sqrt(md)]; }
function situar(r, race, P) {
  const a = r.ai; let L = a.linea || planear(r, race, P); if (!L) return null;
  let [i, d] = buscar(L, r, a.i - 4, a.i + 14);
  if (d > 24 || a.perdido) { // lo han sacado de su línea (empujón, rebobinado, desvío): la suya si se ve; si no, la ruta visible más cercana y plan nuevo desde ahí
    const g = buscar(L, r, 0, L.n - 1); if (g[1] < 30 || (g[1] < 60 && visible(race, r.x, r.z, L.x[g[0]], L.z[g[0]]))) [i, d] = g;
    else if (!(a.tPlan > race.time)) { a.tPlan = race.time + 1.5; const G = grafo(race); let m = null, md = Infinity; for (const e of G.aristas) for (let j = 0; j < e.ru.pts.length; j += 3) { const p = e.ru.pts[j], q = Math.hypot(p.x - r.x, p.z - r.z) + (p.z < r.z - 10 ? 60 : 0); if (q < md && (q < 25 || visible(race, r.x, r.z, p.x, p.z))) { md = q; m = e; } }
      if (m) { L = planear(r, race, P, m.b, m); [i, d] = buscar(L, r, 0, m.ru.pts.length); } }
    a.perdido = false; }
  a.i = i; a.fuera = d; const c = Math.cos(L.h[i]), s = Math.sin(L.h[i]); a.latReal = (r.x - L.x[i]) * c - (r.z - L.z[i]) * s; return L;
}
const enS = (L, i, ds) => { let j = i; const s = L.s[i] + ds; while (j < L.n - 1 && L.s[j] < s) j++; return j; };

// --- Carril: cuesta cada lado y se queda con el más barato ---
function carril(r, race, L, D, P) {
  const a = r.ai, v = Math.max(6, r.speed), i = a.i, h = L.h[i], sx = Math.sin(h), sz = Math.cos(h), f1 = enS(L, i, 5 + 0.7 * v); let iz = HOLGURA, de = HOLGURA, k = 0; for (let j = i; j <= f1; j++) { iz = Math.min(iz, L.iz[j]); de = Math.min(de, L.de[j]); }
  const f2 = enS(L, i, 1.6 * v); for (let j = i; j <= f2; j++) k += L.k[j]; k /= f2 - i + 1; a.kMedia = k; a.iz = iz; a.de = de;
  const cosas = [], T = 1.1 * v + 8, ver = (x, z, sepa, w, bono) => { const dx = x - r.x, dz = z - r.z, d = dx * sx + dz * sz; if (d < -2 || d > T) return; const j = enS(L, i, Math.max(0, d)), o = (x - L.x[j]) * Math.cos(L.h[j]) - (z - L.z[j]) * Math.sin(L.h[j]); if (Math.abs(o) < HOLGURA + 5) cosas.push([o, sepa, bono ? -w : w * (1.15 - 0.6 * Math.max(0, d) / T)]); };
  for (const q of race.racers) { if (q === r || q.eliminado || q.finished) continue; const dx = q.x - r.x, dz = q.z - r.z; if (Math.abs(dx) + Math.abs(dz) > 60) continue; const d = dx * sx + dz * sz, c = r.speed - q.speed; if (d < 3.2 && d > -2) ver(q.x, q.z, 2.7, 5); else if (d >= 3.2 && (c > 0.6 || d < 6)) ver(q.x, q.z, 3, 9); else if (d >= 3.2 && d < 13 && c > -2) ver(q.x, q.z, 1.6, 2.2, true); } // alcanzo a alguien = lo rodeo; al mismo ritmo = me pego a su rebufo
  const H = race.hazards, listo = a.listo ??= Math.random() > D.error * 1.6; // los despistados no ven venir los peligros
  if (listo) { for (const m of H?.moviles || []) { const d = Math.hypot(m.x - r.x, m.z - r.z); if (d > 70) continue; const t = d / (v + 6); ver(m.x + (m.vx || 0) * t, m.z + (m.vz || 0) * t, m.r + 2, 16); } for (const m of race.momentos?.lista || []) { const d = Math.hypot(m.x - r.x, m.z - r.z); if (d > 60) continue; const t = d / (v + 10), vx = m.vx ?? Math.sin(m.h) * m.v, vz = m.vz ?? Math.cos(m.h) * m.v; ver(m.x + vx * t, m.z + vz * t, m.r + 1.8, 13); } for (const q of H?.drops || []) if (!(q.cd > 0) && Math.abs(q.z - r.z) < 60) ver(q.x, q.z, 3.4, 9);
    for (const p of race.stands?.proyectiles || []) { if (p.owner === r || p.owner?.bando && p.owner.bando === r.bando) continue; const dx = r.x - p.x, dz = r.z - p.z, V = Math.hypot(p.vx || 0, p.vz || 0) || 1, al = (dx * p.vx + dz * p.vz) / V; if (al < 0 || al > 45) continue; const px = p.x + p.vx / V * al, pz = p.z + p.vz / V * al; cosas.push([(px - r.x) * sz - (pz - r.z) * sx + a.latReal, 2.6, 7]); } }
  if (!(r.turbo?.nivel > 1)) for (const t of race.piezas?.P.tiras || []) if (Math.abs(t.z - r.z) < 50) ver(t.x, t.z, 2.4, 4 + 2 * a.dif, true);
  let mo = a.lat || 0, mc = Infinity; const base = clamp(a.carrilP, -iz, de); // el carril propio evita la fila india
  for (let n = 0; n <= 8; n++) { const o = -iz + (iz + de) * n / 8; let c = 0.22 * Math.abs(o - base) + 0.3 * Math.abs(o - (a.lat || 0)) - 26 * k * o; for (const [q, w, p] of cosas) { const e = Math.abs(o - q); if (e < w) c += p * (1 - (e / w) ** 2); } if (c < mc) { mc = c; mo = o; } }
  a.latObj = mo;
}

// --- Rodear lo que haya delante cuando se va fuera del pasillo ---
function despejar(r, race, ang, dist) {
  const R = race.track.relieve, lib = g => { const s = Math.sin(g), c = Math.cos(g); let l = 0; for (const d of [3, 6, 9.5, 14, 19]) { if (d > dist + 1.5) break; if (R?.solido(r.x + s * d, r.z + c * d) || race.rejilla?.cerca(r.x + s * d, r.z + c * d, 1.3).some(o => !o.bajo)) break; l = d; } return l; };
  const corto = Math.min(dist, 9.5), l0 = lib(ang); if (l0 >= Math.min(corto, 6)) return ang; let m = ang, mv = l0 - 3; for (const o of [0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.35, -1.35, 1.9, -1.9]) { const v = Math.min(lib(ang + o), 14) - Math.abs(o) * 3.2 - Math.abs(norma(ang + o - r.heading)) * 1.2; if (v > mv) { mv = v; m = ang + o; } } return m;
}

// Los que no te sueltan cogen TU ruta: si vas por otro lado del mapa, cambian a la tuya campo a través en cuanto hay paso libre. Así siempre hay con quien pelear.
function rutaJugador(race, player) { // la ruta por la que va el jugador (se mira dos veces por segundo)
  const c = (race._ruJ ||= { t: -1, e: null }); if (race.time < c.t) { if (c.t - race.time > 1) c.t = -1; else return c.e; } c.t = race.time + 0.5; const G = grafo(race); let m = null, md = 34; for (const e of G.aristas) for (let j = 0; j < e.ru.pts.length; j += 2) { const p = e.ru.pts[j], d = Math.hypot(p.x - player.x, p.z - player.z); if (d < md) { md = d; m = e; } } return (c.e = m);
}
function seguirJugador(r, race, player, P) {
  const a = r.ai; if (a.tSig > race.time || race.state !== 'carrera' || r === player || player.finished || P.desvioPartes) return; a.tSig = race.time + 1.1 + 0.6 * Math.random();
  const dz = r.z - player.z, d = Math.hypot(r.x - player.x, dz); if (d < 24 || d > 150 || Math.abs(dz) > 60) return; const e = rutaJugador(race, player); if (!e || a.nodos?.includes(e.b)) return;
  let m = null, md = Infinity; for (const p of e.ru.pts) { if (p.z < r.z + 8) continue; const q = Math.hypot(p.x - r.x, p.z - r.z) - 0.9 * (p.z - r.z); if (q < md && visible(race, r.x, r.z, p.x, p.z)) { md = q; m = p; } } if (!m) return;
  const L = planear(r, race, P, e.b, e); if (L) a.i = buscar(L, { x: m.x, z: m.z }, 0, e.ru.pts.length * 3)[0];
}
// Lo que haría el jinete este fotograma: { giro, acel, derrape, vMax, recta }.
export function conducir(r, race, player, dt, P, D) {
  const a = r.ai, tr = race.track, vm = vmaxDe(r.def), v = Math.max(0, r.speed), mano = (1.4 + 0.8 * r.def.stats.manejo) * (r.fx?.turnMult ?? 1) * r.mods.manejo, gira = u => mano * (1 - 0.45 * Math.min(1.4, u / vm) ** 2) * Math.min(1, Math.max(0.2, u / 8));
  a.carrilP ??= (Math.random() - 0.5) * 9; if (a.puesto < 0.45) seguirJugador(r, race, player, P); const L = situar(r, race, P); if (!L) return null;
  if ((a.tCar = (a.tCar ?? 0) - dt) <= 0) { a.tCar = 0.16 + 0.08 * Math.random(); carril(r, race, L, D, P); if (a.lat === undefined) a.lat = clamp(a.latReal, -HOLGURA, HOLGURA); }
  a.lat += clamp((a.latObj ?? 0) - a.lat, -(2.5 + 0.2 * v) * dt, (2.5 + 0.2 * v) * dt); a.lat = clamp(a.lat, -(a.iz ?? HOLGURA), a.de ?? HOLGURA);
  // punto al que mira
  const mira = 6.5 + 0.36 * v + 0.25 * Math.min(20, a.fuera || 0), j = enS(L, a.i, mira), cj = Math.cos(L.h[j]), sj = Math.sin(L.h[j]), lat = clamp(a.lat, -L.iz[j], L.de[j]); let tx = L.x[j] + cj * lat, tz = L.z[j] - sj * lat, desvio = false;
  if (P.desvioPartes && race.partes && !(a.sinDesvio > race.time)) { const pa = race.partes.find(q => { if (q.dueño) return false; const dx = q.x - r.x, dz = q.z - r.z, d = Math.hypot(dx, dz); return d < Math.max(P.desvioPartes, 120) && dz > -0.2 * d && visible(race, r.x, r.z, q.x, q.z); }); if (pa) { a.sinDesvio = (a.tDesvio = (a.tDesvio || 0) + dt) > 9 ? (a.tDesvio = 0, race.time + 30) : a.sinDesvio; tx = pa.x; tz = pa.z; desvio = true; a.perdido = true; } } // Pocoloco va a por las partes
  let ang = Math.atan2(tx - r.x, tz - r.z), dist = Math.hypot(tx - r.x, tz - r.z); if (!r._vuelo) ang = despejar(r, race, ang, dist);
  // salir del lío: sin avanzar 1,3 s → un tirón hacia lo libre; 5 s → se le recoloca (si nadie lo ve o si ya es demasiado)
  if (race.state === 'carrera' && !r.finished && !r.fx?.stun) { if (!a.ref || Math.hypot(r.x - a.ref.x, r.z - a.ref.z) > 5) a.ref = { x: r.x, z: r.z, t: 0 }; else a.ref.t += dt;
    if (a.ref.t > 1.3 && !(a.escapa > 0)) { a.escapa = 0.9; let m = 0, mv = -1; for (let q = 0; q < 12; q++) { const g = q * Math.PI / 6; let l = 0; for (const d of [2.5, 5, 8, 12]) { if (tr.relieve?.solido(r.x + Math.sin(g) * d, r.z + Math.cos(g) * d) || race.rejilla?.cerca(r.x + Math.sin(g) * d, r.z + Math.cos(g) * d, 1.1).length) break; l = d; } const val = l + 3 * Math.cos(g - ang) + Math.random(); if (val > mv) { mv = val; m = g; } } a.angEsc = m; }
    const visto = Math.hypot(r.x - player.x, r.z - player.z) < 70 && r !== player; if (a.ref.t > (visto ? 8 : 4)) { const q = Math.min(L.n - 1, a.i + 1); r.x = L.x[q]; r.z = L.z[q]; r.heading = r.dirMov = L.h[q]; r.speed = Math.max(r.speed, 8); r._vuelo = null; r.y = 0; r.vy = 0; a.ref = null; a.escapa = 0; a.nRecol = (a.nRecol || 0) + 1; a.sinDesvio = race.time + 30; } }
  if (a.escapa > 0) { a.escapa -= dt; ang = a.angEsc; dist = 6; }
  // manos
  const alfa = norma(ang - r.heading), sen = Math.sin(clamp(alfa, -1.5, 1.5)), pide = 2 * v * sen / Math.max(4, dist) + (Math.abs(alfa) > 1.5 ? Math.sign(alfa) * 2 : 0); // giro (rad/s) que hace falta
  let giro = clamp(pide / Math.max(0.25, gira(v)), -1, 1); if (v < 5) giro = clamp(alfa * 2.5, -1, 1);
  // derrape de verdad: curva sostenida por delante → lo carga y lo suelta al salir
  const i1 = enS(L, a.i, 4), i2 = enS(L, a.i, 4 + 1.15 * v); let kc = 0, igual = true; const sg = Math.sign(L.k[i2] + L.k[i1] + L.k[(i1 + i2) >> 1]); for (let q = i1; q <= i2; q++) { kc += L.k[q]; if (L.k[q] * sg < -0.001) igual = false; } kc /= i2 - i1 + 1; let derrape = false;
  if (r.der) { const u = pide * r.der.dir * 1.95 / mano - 0.62, sigue = pide * r.der.dir > 0.1 && L.k[enS(L, a.i, 0.45 * v)] * r.der.dir > 0.002 && a.fuera < 12 && !desvio && !L.nodo[enS(L, a.i, 0.5 * v)]; derrape = sigue; giro = clamp(u > 0 ? u / 0.8 : u / 0.48, -1, 1) * r.der.dir; if (!sigue) a.sinDer = race.time + 1.2; }
  else if (igual && Math.abs(kc) * v > 0.26 && !(a.sinDer > race.time) && !desvio && a.fuera < 10 && v > 0.6 * vm && !(r.y > 0) && Math.sign(pide) === sg && Math.abs(pide) > 0.12) { if (Math.random() < 1 - 1.9 * D.error) { derrape = true; giro = sg * Math.max(0.3, Math.abs(giro)); } else a.sinDer = race.time + 1.5; } // cada nivel de dificultad se salta más o menos derrapes
  if (!r.der && !derrape) { a.giro += (giro - a.giro) * (1 - Math.exp(-dt / 0.07)); giro = a.giro; } else a.giro = giro;
  // ¿a qué velocidad cabe? (curvas de aquí a 1,6 s y giro que pide el punto de mira)
  let vMax = Infinity; const A = 0.405 * mano / (vm * vm), B = 0.92 * mano, ff = enS(L, a.i, 1.7 * v + 6); for (let q = a.i; q <= ff; q += 2) { const k = Math.abs(L.k[q]) * 0.85; if (k < 0.012) continue; const vk = (-k + Math.sqrt(k * k + 4 * A * B)) / (2 * A); vMax = Math.min(vMax, Math.sqrt(vk * vk + 26 * Math.max(0, L.s[q] - L.s[a.i] - 3))); }
  const cab = gira(v) * Math.max(4, dist) / Math.max(0.05, 2 * Math.abs(sen)); if (Math.abs(alfa) > 0.5) vMax = Math.min(vMax, Math.max(7, cab * 1.05)); if (Math.abs(alfa) > 1.5) vMax = Math.min(vMax, 8);
  let kf = 0; const fr = enS(L, a.i, 1.3 * v); for (let q = a.i; q <= fr; q += 2) kf = Math.max(kf, Math.abs(L.k[q]));
  a.tgt = [tx, tz]; return { giro, derrape, vMax, recta: kf < 0.014 && Math.abs(alfa) < 0.25, resta: L.largo - 24 - L.s[a.i] };
}
// Ritmo: cada rival quiere ir a cierta distancia del jugador (los buenos por delante, los flojos por detrás) y afloja o aprieta un poco para llegar a ella.
// Así siempre hay alguien a quien cazar y alguien en la espalda; al final los huecos se cierran y se decide en la meta.
export const SOMBRAS = 2.3; // rivales (de 10) que viven pegados al jugador
export const esSombra = r => !!r.ai && r.ai.puesto < SOMBRAS / 10;
export function hueco(r, race, player) {
  const a = r.ai; if (a.puesto === undefined) { const l = race.racers.filter(q => q !== player && q.ai && !q.persona).map(q => [q, q.ai.dif * vmaxDe(q.def) + Math.random() * 1.5]).sort((x, y) => y[1] - x[1]); l.forEach(([q], i) => { q.ai.puesto = l.length > 1 ? i / (l.length - 1) : 0.3; }); a.puesto ??= 0.5; }
  const ult = clamp((player.t - 0.55) / 0.35, 0, 1), D = a.D || {};
  if (a.puesto < SOMBRAS / 10) return (D.sombra ?? 4) * (1 - 0.6 * ult) + (16 - 8 * ult) * Math.sin(race.time * 0.17 + (a.fase ??= Math.random() * 6.3)); // los dos mejores no te sueltan: a ratos delante, a ratos detrás
  return (48 - 90 * a.puesto) * (1 - 0.72 * ult);
}
