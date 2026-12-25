// SALA: quién juega, con qué jinete, a qué modo y en qué carrera va el grupo. El estado `E` lo dicta el anfitrión y se repite cada segundo, así que perder un mensaje no importa.
// E = { v, fase: 'sala' | 'carrera', partida, cfg: { modo, etapa, dif, ia, semilla, fecha }, jugadores: [{ id, nombre, corredor, traje }], camp }
import { RACERS } from '../data/racers.js';
import { STAGES } from '../data/stages.js';
import { DIFICULTADES } from '../data/dificultad.js';
export const MAX_JUGADORES = 8, AUSENTE = 25, MODOS_RED = ['campeonato', 'etapa', 'rapida'];
export const limpiaNombre = s => String(s ?? '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Jinete';
const ids = RACERS.map(r => r.id), entero = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d);
const ficha = j => ({ id: String(j.id).slice(0, 20), nombre: limpiaNombre(j.nombre), corredor: j.corredor, traje: typeof j.traje === 'string' ? j.traje.slice(0, 30) : undefined });
// Todo lo que llega de fuera pasa por aquí: devuelve un estado limpio o null.
export function limpiaE(E) {
  if (!E || typeof E !== 'object' || !Array.isArray(E.jugadores) || !['sala', 'carrera'].includes(E.fase) || !Number.isInteger(E.v) || !Number.isInteger(E.partida)) return null;
  const vistos = new Set(), usados = new Set(), jugadores = []; for (const j of E.jugadores.slice(0, MAX_JUGADORES)) { if (!j || !ids.includes(j.corredor) || vistos.has(j.id) || usados.has(j.corredor)) return null; vistos.add(j.id); usados.add(j.corredor); jugadores.push(ficha(j)); }
  const c = E.cfg || {}; let camp = null;
  if (E.camp && typeof E.camp === 'object') { const num = o => Object.fromEntries(ids.map(i => [i, Number.isFinite(o?.[i]) ? o[i] : 0])); camp = { semilla: entero(E.camp.semilla, 0, 1e9, 1), dificultad: DIFICULTADES[E.camp.dificultad] ? E.camp.dificultad : 'normal', etapaActual: entero(E.camp.etapaActual, 0, STAGES.length - 1, 0), puntos: num(E.camp.puntos), tiempo: num(E.camp.tiempo), rachas: num(E.camp.rachas) }; }
  return { v: E.v, fase: E.fase, partida: E.partida, jugadores, camp, cfg: { modo: MODOS_RED.includes(c.modo) ? c.modo : 'campeonato', etapa: entero(c.etapa, 0, STAGES.length - 1, 0), dif: DIFICULTADES[c.dif] ? c.dif : 'normal', ia: c.ia !== false, semilla: entero(c.semilla, 1, 1e9, 1), fecha: entero(c.fecha, 0, 1e9, 0) } };
}
// Jinetes de la carrera: primero las personas y luego la IA hasta completar. Igual en todos los aparatos.
export function participantes(E, elegir) {
  const h = E.jugadores.map(j => j.corredor), libres = ids.filter(i => !h.includes(i)); if (!E.cfg.ia) return h;
  return [...h, ...(E.cfg.modo === 'rapida' ? elegir(libres, Math.max(0, 6 - h.length), E.cfg.semilla) : libres)];
}
export class Sala {
  constructor({ canal, id, E = null, ficha: yo, reloj = () => Date.now() / 1000 }) {
    this.canal = canal; this.id = id; this.E = E; this.yo = yo; this.reloj = reloj; this.visto = new Map(); this.idos = new Set(); this.motivo = null; this.oyentes = []; this.t0 = reloj();
    if (E) for (const j of E.jugadores) this.visto.set(j.id, this.t0);
  }
  crear(cfg) { this.E = { v: 1, fase: 'sala', partida: 0, jugadores: [ficha({ ...this.yo, id: this.id })], camp: null, cfg: { modo: 'campeonato', etapa: 0, dif: 'normal', ia: true, semilla: 1, fecha: 0, ...cfg } }; this.avisa(); this.late(); }
  avisa() { for (const f of this.oyentes) f(this.E); }
  alCambiar(f) { this.oyentes.push(f); }
  dentro() { return !!this.E?.jugadores.some(j => j.id === this.id); }
  silencio(id) { return id === this.id ? 0 : this.idos.has(id) ? 1e9 : this.reloj() - (this.visto.get(id) ?? -1e9); }
  // Manda el primero de la lista que siga conectado: si se va el anfitrión, hereda el siguiente.
  anfitrion() { return this.E?.jugadores.find(j => this.silencio(j.id) < AUSENTE)?.id ?? null; }
  mando() { return this.dentro() && this.anfitrion() === this.id; }
  cambia(f) { if (!this.mando()) return false; const E = structuredClone(this.E); f(E); E.v++; this.E = E; this.avisa(); this.late(); return true; }
  late() { // una vez por segundo
    if (this.mando()) { if (this.E.fase === 'sala' && this.E.jugadores.some(j => this.silencio(j.id) > AUSENTE)) { this.E = { ...this.E, v: this.E.v + 1, jugadores: this.E.jugadores.filter(j => this.silencio(j.id) <= AUSENTE) }; this.avisa(); } this.canal.enviar({ k: 'E', E: this.E }); }
    else if (this.dentro()) this.canal.enviar({ k: 'p' });
    else this.canal.enviar({ k: 'hola', ficha: this.yo });
  }
  pide(corredor, traje) { // cambiar de jinete en la sala
    this.yo = { ...this.yo, corredor, traje }; if (this.mando()) this.asigna(this.id, this.yo); else this.canal.enviar({ k: 'pide', ficha: this.yo });
  }
  asigna(id, f) {
    if (!f || !ids.includes(f.corredor)) return; const ocupado = c => this.E.jugadores.some(j => j.corredor === c && j.id !== id), ya = this.E.jugadores.find(j => j.id === id);
    let corredor = f.corredor; if (ocupado(corredor)) { if (ya) return this.canal.enviar({ k: 'E', E: this.E }); corredor = ids.find(c => !ocupado(c)); }
    this.cambia(E => { const j = ficha({ ...f, id, corredor }), i = E.jugadores.findIndex(q => q.id === id); if (i >= 0) E.jugadores[i] = j; else E.jugadores.push(j); });
  }
  recibe(m) {
    const { de } = m; if (m.k === 'adios') { this.idos.add(de); if (this.E?.fase === 'sala' && this.mando() && this.E.jugadores.some(j => j.id === de)) this.cambia(E => { E.jugadores = E.jugadores.filter(j => j.id !== de); }); else this.avisa(); return; }
    this.idos.delete(de); this.visto.set(de, this.reloj());
    if (m.k === 'E') { const E = limpiaE(m.E); if (!E || !E.jugadores.some(j => j.id === de)) return; if (!this.E || E.v > this.E.v || (E.v === this.E.v && JSON.stringify(E) !== JSON.stringify(this.E) && this.anfitrion() === de)) { this.E = E; this.motivo = E.jugadores.some(j => j.id === this.id) ? null : E.fase === 'carrera' ? 'empezada' : E.jugadores.length >= MAX_JUGADORES ? 'llena' : null; this.avisa(); } }
    else if (m.k === 'hola' && this.mando() && m.ficha) { if (this.E.jugadores.some(j => j.id === de) || (this.E.fase === 'sala' && this.E.jugadores.length < MAX_JUGADORES)) { if (!this.E.jugadores.some(j => j.id === de)) this.asigna(de, m.ficha); } this.canal.enviar({ k: 'E', E: this.E }); }
    else if (m.k === 'pide' && this.mando() && this.E.fase === 'sala' && this.E.jugadores.some(j => j.id === de)) this.asigna(de, m.ficha);
  }
  empezar(fecha, rnd = Math.random) {
    return this.cambia(E => { E.fase = 'carrera'; E.partida++; E.cfg.semilla = 1 + Math.floor(rnd() * 999999937); E.cfg.fecha = fecha; if (E.cfg.modo === 'rapida') E.cfg.etapa = Math.floor(rnd() * STAGES.length); E.camp = E.cfg.modo === 'campeonato' ? { dificultad: E.cfg.dif, etapaActual: 0, semilla: E.cfg.semilla, puntos: {}, tiempo: {}, rachas: {} } : null; });
  }
  siguiente(camp) { return this.cambia(E => { E.partida++; E.camp = camp; E.jugadores = E.jugadores.filter(j => !this.idos.has(j.id)); E.cfg.semilla = 1 + (E.cfg.semilla * 48271) % 999999937; }); } // campeonato: otra etapa
  aSala() { return this.cambia(E => { E.fase = 'sala'; E.camp = null; E.jugadores = E.jugadores.filter(j => !this.idos.has(j.id)); }); }
  salir() { this.canal.enviar({ k: 'adios' }); this.canal.cerrar(); }
}
