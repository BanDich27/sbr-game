import { EQUIPO, MAX_PUESTOS } from './data/equipo.js';
import { limpiaRacha } from './racha.js';
import { limpiaPartidas, PARTIDAS_VACIAS } from './dificultadSugerida.js';
import { limpiaPase } from './pase.js';
import { VESTUARIO, PRECIOS, RANGO_DORADO } from './data/vestuario.js';
import { CABALLOS, TOPE_MOD } from './data/caballos.js';
// Perfil del jugador (H4/H5/H6): dólares, XP, mejoras de caballo y desbloqueos. Lógica pura + localStorage con try/catch.
import { limpiaEstrellas } from './estrellas.js';
export const PERFIL_VACIO = { v: 1, dolares: 0, xp: 0, spinXp: 0, mejoras: { velocidad: 0, resistencia: 0, salto: 0, manejo: 0 }, desbloqueados: [], desafios: {}, logros: {}, contratos: null, estrellas: null, racha: null, semanal: null, pase: null, titulo: null, retos: {}, cuadra: { comprados: ['propio'], puesto: 'propio' }, vestuario: { comprados: [], puesto: {} }, equipo: { comprados: [], puestos: [] }, album: {}, partidas: PARTIDAS_VACIAS, tutorialHecho: false, retoDia: null };
export const RANGOS = [[0, 'Novato'], [300, 'Jinete'], [800, 'Veterano'], [1600, 'As del galope'], [3000, 'Campeón'], [5000, 'Leyenda']];
export const MEJORAS = { velocidad: 'Velocidad', resistencia: 'Resistencia', salto: 'Salto', manejo: 'Manejo' };
export const MAX_MEJORA = 5;
export const BLOQUEO = {}; // vacío por orden del jefe (2026-12-24): los 11 corredores están libres desde el principio. No volver a bloquear a nadie
const copia = () => ({ ...PERFIL_VACIO, mejoras: { ...PERFIL_VACIO.mejoras }, desbloqueados: [], desafios: {}, logros: {}, cuadra: { comprados: ['propio'], puesto: 'propio' }, vestuario: { comprados: [], puesto: {} }, retos: {}, equipo: { comprados: [], puestos: [] } });
const limpiaEquipo = e => { const ok = x => typeof x === 'string' && x in EQUIPO, c = Array.isArray(e?.comprados) ? [...new Set(e.comprados.filter(ok))] : [], p = Array.isArray(e?.puestos) ? [...new Set(e.puestos.filter(x => c.includes(x)))].slice(0, MAX_PUESTOS) : []; return { comprados: c, puestos: p }; };
const claveTraje = k => { const [id, tr, ...r] = String(k).split(':'); return !r.length && Object.hasOwn(VESTUARIO, id) && (tr === 'alternativo' || tr === 'dorado'); };
function limpiaVestuario(v) {
  const comprados = Array.isArray(v?.comprados) ? [...new Set(v.comprados.filter(k => typeof k === 'string' && claveTraje(k)))] : [], puesto = {};
  if (v?.puesto && typeof v.puesto === 'object' && !Array.isArray(v.puesto)) for (const [id, tr] of Object.entries(v.puesto)) if (Object.hasOwn(VESTUARIO, id) && (tr === 'clasico' || comprados.includes(id + ':' + tr))) puesto[id] = tr;
  return { comprados, puesto };
}
function limpiaCuadra(c) {
  const comp = Array.isArray(c?.comprados) ? c.comprados.filter(x => typeof x === 'string' && Object.hasOwn(CABALLOS, x)) : [];
  if (!comp.includes('propio')) comp.unshift('propio');
  return { comprados: [...new Set(comp)], puesto: comp.includes(c?.puesto) ? c.puesto : 'propio' };
}
export function leerPerfil() {
  try {
    const p = JSON.parse(localStorage.getItem('sbrPerfil')); if (!p || typeof p !== 'object') return copia();
    const b = copia(), num = (v, def, max = Infinity) => (Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : def);
    const mejoras = {}; for (const k of Object.keys(b.mejoras)) mejoras[k] = Math.floor(num(p.mejoras?.[k], 0, 5));
    const maestria = {}; if (p.maestria && typeof p.maestria === 'object') for (const [k, v] of Object.entries(p.maestria)) if (Number.isFinite(v) && v > 0) maestria[k] = Math.floor(v); // Y8/QA-154
    return { ...b, partidas: p.partidas || !(num(p.xp, 0) > 0) ? limpiaPartidas(p.partidas) : { ...limpiaPartidas(null), n: 1 }, maestria, estrellas: limpiaEstrellas(p.estrellas), /* QA-196: un perfil antiguo con XP ya jugó (no es «nuevo») */ dolares: num(p.dolares, 0), xp: num(p.xp, 0), spinXp: num(p.spinXp, 0), mejoras, desbloqueados: Array.isArray(p.desbloqueados) ? p.desbloqueados.filter(x => typeof x === 'string') : [], equipo: limpiaEquipo(p.equipo), logros: p.logros && typeof p.logros === 'object' && !Array.isArray(p.logros) ? Object.fromEntries(Object.entries(p.logros).filter(([, v]) => typeof v === 'string' && v.length > 0)) : {}, cuadra: limpiaCuadra(p.cuadra), vestuario: limpiaVestuario(p.vestuario), racha: limpiaRacha(p.racha), album: limpiaAlbum(p.album), titulo: typeof p.titulo === 'string' && /^[a-z0-9_]{1,24}$/.test(p.titulo) ? p.titulo : null, semanal: Number.isInteger(p.semanal) ? p.semanal : null, pase: p.pase && typeof p.pase === 'object' && !Array.isArray(p.pase) && typeof p.pase.mes === 'string' ? limpiaPase(p.pase, p.pase.mes) : null, retos: p.retos && typeof p.retos === 'object' && !Array.isArray(p.retos) ? Object.fromEntries(Object.entries(p.retos).filter(([k, v]) => /^\d+\|(anillos|slalom|pozos)$/.test(k) && ['bronce', 'plata', 'oro'].includes(v))) : {}, contratos: p.contratos && typeof p.contratos === 'object' && !Array.isArray(p.contratos) ? { fecha: Number.isFinite(p.contratos.fecha) ? p.contratos.fecha : 0, progreso: p.contratos.progreso && typeof p.contratos.progreso === 'object' ? p.contratos.progreso : {}, cobrados: Array.isArray(p.contratos.cobrados) ? p.contratos.cobrados.filter(x => typeof x === 'string') : [] } : null, desafios: p.desafios && typeof p.desafios === 'object' && !Array.isArray(p.desafios) ? Object.fromEntries(Object.entries(p.desafios).filter(([, v]) => v === true)) : {}, retoDia: p.retoDia && typeof p.retoDia === 'object' && !Array.isArray(p.retoDia) ? { fecha: num(p.retoDia.fecha, 0), mejor: num(p.retoDia.mejor, 0), medalla: ['bronce', 'plata', 'oro'].includes(p.retoDia.medalla) ? p.retoDia.medalla : null, racha: Math.floor(num(p.retoDia.racha, 0)), ultima: num(p.retoDia.ultima, 0) } : null };
  } catch { return copia(); }
}
export function guardarPerfil(p) { try { localStorage.setItem('sbrPerfil', JSON.stringify(p)); } catch {} }
export function rangoDe(xp) {
  let nivel = 0; RANGOS.forEach(([u], i) => { if (xp >= u) nivel = i; });
  const sig = RANGOS[nivel + 1]?.[0] ?? null, base = RANGOS[nivel][0];
  return { nivel, nombre: RANGOS[nivel][1], siguiente: sig, progreso: sig === null ? 1 : (xp - base) / (sig - base) };
}
export function recompensaEtapa({ puesto, partes = 0, medalla = null, jefes = 0 }) {
  const dolares = (puesto === 1 ? 500 : puesto === 2 ? 350 : puesto === 3 ? 250 : Math.max(50, 200 - 15 * (puesto - 4))) + 150 * partes + 300 * jefes;
  return { dolares, xp: Math.round(dolares / 5) + (medalla === 'oro' ? 50 : 0) };
}
export function aplicarRecompensa(perfil, rec, spinGanado = 0) {
  const antes = rangoDe(perfil.xp).nivel, p = { ...perfil, mejoras: { ...perfil.mejoras }, desbloqueados: [...perfil.desbloqueados], desafios: { ...(perfil.desafios || {}) }, logros: { ...(perfil.logros || {}) } };
  p.dolares += rec.dolares; p.xp += rec.xp; p.spinXp = (p.spinXp || 0) + spinGanado;
  const rango = rangoDe(p.xp); return { perfil: p, subeRango: rango.nivel > antes, rango };
}
// H5: establo
export const costeMejora = nivel => Math.round(300 * Math.pow(nivel + 1, 1.5) / 50) * 50;
export function comprarMejora(perfil, stat) {
  const n = perfil.mejoras[stat]; if (n === undefined || n >= MAX_MEJORA) return { ok: false, perfil };
  const c = costeMejora(n); if (perfil.dolares < c) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, dolares: perfil.dolares - c, mejoras: { ...perfil.mejoras, [stat]: n + 1 } } };
}
export const modsDePerfil = p => {
  const n = p.mejoras, m = { vel: 1 + 0.02 * n.velocidad, resist: 1 - 0.06 * n.resistencia, salto: 7 + 0.5 * n.salto, manejo: 1 + 0.04 * n.manejo, acel: 1, recup: 1, tropiezo: 1, costeSalto: 1, spin: 1, catalejo: 1 };
  for (const id of p.equipo?.puestos || []) for (const [k, v] of Object.entries(EQUIPO[id]?.mod || {})) m[k] *= v;
  const h = CABALLOS[p.cuadra?.puesto]?.mods || {}; // T5: caballo elegido (resist alto = más aguante = menor gasto)
  if (h.vel) m.vel *= h.vel; if (h.acel) m.acel *= h.acel; if (h.giro) m.manejo *= h.giro; if (h.salto) m.salto *= h.salto; if (h.resist) m.resist /= h.resist;
  const T = TOPE_MOD; m.vel = Math.min(m.vel, T); m.acel = Math.min(m.acel, T); m.manejo = Math.min(m.manejo, T); m.salto = Math.min(m.salto, (7 + 0.5 * n.salto) * T); m.resist = Math.max(m.resist, 1 / T);
  return m;
};
// P5: equipamiento. Inmutables: devuelven { ok, perfil }.
export function comprarEquipo(perfil, id) {
  const e = EQUIPO[id], eq = perfil.equipo || { comprados: [], puestos: [] };
  if (!e || eq.comprados.includes(id) || perfil.dolares < e.precio) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, dolares: perfil.dolares - e.precio, equipo: { ...eq, comprados: [...eq.comprados, id] } } };
}
export function equipar(perfil, id) {
  const eq = perfil.equipo || { comprados: [], puestos: [] };
  if (!eq.comprados.includes(id) || eq.puestos.includes(id) || eq.puestos.length >= MAX_PUESTOS) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, equipo: { ...eq, puestos: [...eq.puestos, id] } } };
}
export const quitar = (perfil, id) => ({ ok: true, perfil: { ...perfil, equipo: { ...perfil.equipo, puestos: (perfil.equipo?.puestos || []).filter(x => x !== id) } } });
// H6: desbloqueos
export const desbloqueado = (perfil, id) => !BLOQUEO[id] || rangoDe(perfil.xp).nivel >= BLOQUEO[id].rango || perfil.desbloqueados.includes(id);
export function comprarPersonaje(perfil, id) {
  const b = BLOQUEO[id]; if (!b || desbloqueado(perfil, id) || perfil.dolares < b.precio) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, dolares: perfil.dolares - b.precio, desbloqueados: [...perfil.desbloqueados, id] } };
}
// H2b: maestría del Spin
export const MAESTRIAS = ['Rotación', 'Rotación de acero', 'Rotación perfecta', 'Golden Spin'];
// Y8: maestría de cada Stand/técnica: +1 por uso útil según su rol (impacto, golpe acertado, bloqueo…). Niveles: 0 / 25 / 75 / 150 usos.
export const UMBRALES_STAND = [0, 25, 75, 150];
export const nivelStand = n => UMBRALES_STAND.reduce((nv, u, i) => ((n || 0) >= u ? i : nv), 0);
export const sumarMaestria = (perfil, id, n) => (!id || !(n > 0) ? perfil : { ...perfil, maestria: { ...(perfil.maestria || {}), [id]: ((perfil.maestria || {})[id] || 0) + n } });
export const nivelMaestria = spinXp => (spinXp >= 250 ? 3 : spinXp >= 100 ? 2 : spinXp >= 30 ? 1 : 0);

// T5: cuadra (inmutables → { ok, perfil })
export function comprarCaballo(perfil, id) {
  const c = Object.hasOwn(CABALLOS, id) ? CABALLOS[id] : null, q = perfil.cuadra || { comprados: ['propio'], puesto: 'propio' };
  if (!c || q.comprados.includes(id) || perfil.dolares < c.precio || rangoDe(perfil.xp).nivel < c.rango) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, dolares: perfil.dolares - c.precio, cuadra: { ...q, comprados: [...q.comprados, id] } } };
}
export function elegirCaballo(perfil, id) {
  const q = perfil.cuadra || { comprados: ['propio'], puesto: 'propio' };
  if (!q.comprados.includes(id)) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, cuadra: { ...q, puesto: id } } };
}

// U1: vestuario (inmutables → { ok, perfil })
export function comprarTraje(perfil, id, traje) {
  const v = perfil.vestuario || { comprados: [], puesto: {} }, k = id + ':' + traje;
  if (!claveTraje(k) || v.comprados.includes(k) || perfil.dolares < PRECIOS[traje] || (traje === 'dorado' && rangoDe(perfil.xp).nivel < RANGO_DORADO)) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, dolares: perfil.dolares - PRECIOS[traje], vestuario: { ...v, comprados: [...v.comprados, k] } } };
}
export function ponerTraje(perfil, id, traje) {
  const v = perfil.vestuario || { comprados: [], puesto: {} };
  if (!Object.hasOwn(VESTUARIO, id) || (traje !== 'clasico' && !v.comprados.includes(id + ':' + traje))) return { ok: false, perfil };
  return { ok: true, perfil: { ...perfil, vestuario: { ...v, puesto: { ...v.puesto, [id]: traje } } } };
}
// W4: Álbum del Cadáver Santo. Claves '<etapa>-<poder>' → true. 21 partes (7 etapas × ojos/brazo/corazón).
export const PODERES_ALBUM = ['ojos', 'brazo', 'corazon'], ETAPAS_ALBUM = 7, PREMIO_ALBUM = 2000, MAX_BONUS_ALBUM = 0.07;
export function limpiaAlbum(a) {
  const r = {}; if (!a || typeof a !== 'object' || Array.isArray(a)) return r;
  for (let e = 1; e <= ETAPAS_ALBUM; e++) for (const w of PODERES_ALBUM) if (a[e + '-' + w] === true) r[e + '-' + w] = true;
  if (a.premio === true) r.premio = true; return r;
}
export const etapasCompletas = p => { let n = 0; for (let e = 1; e <= ETAPAS_ALBUM; e++) if (PODERES_ALBUM.every(w => p.album?.[e + '-' + w])) n++; return n; };
export const bonusAlbum = p => Math.min(MAX_BONUS_ALBUM, 0.01 * etapasCompletas(p)); // Spin inicial (fracción)
export const albumCompleto = p => etapasCompletas(p) >= ETAPAS_ALBUM;
// → { perfil, nueva, premio } (premio = $ cobrados ahora; solo una vez al completar las 21)
export function registrarParte(perfil, etapa, poder) {
  const k = etapa + '-' + poder; if (!(etapa >= 1 && etapa <= ETAPAS_ALBUM) || !PODERES_ALBUM.includes(poder) || perfil.album?.[k]) return { perfil, nueva: false, premio: 0 };
  let p = { ...perfil, album: { ...(perfil.album || {}), [k]: true } }, premio = 0;
  if (albumCompleto(p) && !p.album.premio) { p = { ...p, album: { ...p.album, premio: true }, dolares: p.dolares + PREMIO_ALBUM }; premio = PREMIO_ALBUM; }
  return { perfil: p, nueva: true, premio };
}

// CC4: el próximo desbloqueo más cercano → { texto, falta: { xp, dolares }, id } | null. Se desbloquea por rango (XP) o pagando; devuelve la vía más corta.
export function siguienteDesbloqueo(perfil, nombres = {}) {
  let mejor = null;
  for (const id of Object.keys(BLOQUEO)) {
    if (desbloqueado(perfil, id)) continue; const b = BLOQUEO[id], xp = Math.max(0, RANGOS[b.rango][0] - (perfil.xp || 0)), dolares = Math.max(0, b.precio - (perfil.dolares || 0));
    const rel = Math.min(xp / Math.max(1, RANGOS[b.rango][0]), dolares / Math.max(1, b.precio)); // lo cerca que está por la mejor vía (0 = ya)
    if (!mejor || rel < mejor.rel) mejor = { id, xp, dolares, rel, b };
  }
  if (!mejor) return null; const n = nombres[mejor.id] || mejor.id, viaXp = mejor.xp / Math.max(1, RANGOS[mejor.b.rango][0]) <= mejor.dolares / Math.max(1, mejor.b.precio);
  return { id: mejor.id, falta: { xp: mejor.xp, dolares: mejor.dolares }, texto: viaXp ? 'Te faltan ' + mejor.xp + ' XP (rango ' + RANGOS[mejor.b.rango][1] + ') para desbloquear a ' + n : 'Te faltan $' + mejor.dolares + ' para desbloquear a ' + n };
}
