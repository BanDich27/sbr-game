// Desafío diario (H13): todo se deriva de la fecha (AAAAMMDD), sin servidor. Lógica pura.
import { RACERS } from './data/racers.js';
import { STAGES } from './data/stages.js';
export const fechaHoy = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const CONDICIONES = [
  { id: 'sinE', texto: 'Termina en el top 3 sin usar E' },
  { id: 'partes3', texto: 'Termina habiendo cogido 3 partes del Cadáver' },
  { id: 'gana', texto: 'Gana la etapa' },
];
export const mulberry = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// → { fecha, etapa (0-4), nemesis (id de corredor), rivales (ids), condicion }
export function desafioDe(fecha, jugadorId) {
  const rnd = mulberry(fecha), otros = RACERS.filter(r => r.id !== jugadorId).map(r => r.id);
  const nemesis = otros[Math.floor(rnd() * otros.length)];
  const pool = otros.filter(i => i !== nemesis); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } // Fisher-Yates determinista
  const resto = pool.slice(0, 3);
  return { fecha, etapa: Math.floor(rnd() * STAGES.length), nemesis, rivales: [nemesis, ...resto], condicion: CONDICIONES[Math.floor(rnd() * CONDICIONES.length)] };
}
// stats: { puesto, finished, partes, usosE }
export function cumple(cond, st) {
  if (!st.finished) return false;
  if (cond.id === 'sinE') return st.puesto <= 3 && st.usosE === 0;
  if (cond.id === 'partes3') return st.partes >= 3;
  return st.puesto === 1;
}

// U3: desafío semanal con regla especial. Semilla = índice de semana (días desde el lunes 1970-01-05 / 7), sin servidor.
export const REGLAS = [
  { id: 'sinStand', nombre: 'Sin Stand', texto: 'E/Q/F/G desactivados: solo el caballo' },
  { id: 'campoTraves', nombre: 'Campo a través', texto: 'El camino es barro (×0.8)' },
  { id: 'dobleSpin', nombre: 'Doble Spin', texto: 'Spin ×2 y habilidades con la mitad de enfriamiento' },
  { id: 'nocturna', nombre: 'Nocturna', texto: 'Niebla cerrada: casi no se ve nada' },
  { id: 'rivalesFuria', nombre: 'Rivales furiosos', texto: 'IA Difícil y agresiva' },
];
export const PREMIO_SEMANAL = { dolares: 1500, xp: 300 };
export const semanaDe = fecha => Math.floor((Date.UTC(Math.floor(fecha / 10000), Math.floor(fecha / 100) % 100 - 1, fecha % 100) / 86400000 - 4) / 7);
export const diasHastaLunes = fecha => 7 - ((Math.floor(Date.UTC(Math.floor(fecha / 10000), Math.floor(fecha / 100) % 100 - 1, fecha % 100) / 86400000) - 4) % 7);
export function desafioSemanal(fecha, jugadorId) {
  const sem = semanaDe(fecha), rnd = mulberry(sem * 31 + 7), etapa = Math.floor(rnd() * STAGES.length), otros = RACERS.filter(r => r.id !== jugadorId).map(r => r.id); // QA-60: la etapa no depende del corredor
  for (let i = otros.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [otros[i], otros[j]] = [otros[j], otros[i]]; }
  return { semana: sem, etapa, regla: REGLAS[((sem % 5) + 5) % 5], rivales: otros.slice(0, 5) };
}

// DD1: Reto del día = Carrera rápida con la semilla de la fecha (igual para todos los jugadores ese día).
import { elegirRivales } from './race/rapida.js';
import { diasEntre } from './racha.js';
export const PREMIO_RETO = { bronce: { dolares: 100, xp: 30 }, plata: { dolares: 200, xp: 60 }, oro: { dolares: 400, xp: 120 } };
const RANGO_MEDALLA = { bronce: 1, plata: 2, oro: 3 };
// → { etapa (índice 0-6), semilla, rivales: 5 ids }. `ids` = todos los corredores; el jugador se quita de la lista y se completa con el siguiente.
export function retoDelDia(fecha, ids, jugadorId = null, nEtapas = 7) {
  const semilla = (fecha * 2654435761) >>> 0, r = mulberry(semilla), etapa = Math.floor(r() * nEtapas);
  return { etapa, semilla, rivales: elegirRivales(ids, 6, semilla).filter(id => id !== jugadorId).slice(0, 5) };
}
// Estado del reto en el perfil: { fecha, mejor (s), medalla, racha, ultima }. → { retoDia, premio, nuevaMedalla }. Premio solo al mejorar la medalla del día; racha: +1 si ayer también se completó.
export function actualizarReto(estado, fecha, tiempo, medalla) {
  const e = { fecha: 0, mejor: 0, medalla: null, racha: 0, ultima: 0, ...(estado || {}) }; let premio = { dolares: 0, xp: 0 }, nueva = false;
  if (e.fecha !== fecha) { e.racha = e.ultima && diasEntre(e.ultima, fecha) === 1 ? e.racha : 0; e.fecha = fecha; e.mejor = 0; e.medalla = null; } // día nuevo
  if (!(tiempo > 0)) return { retoDia: e, premio, nuevaMedalla: false };
  if (e.ultima !== fecha) { e.racha += 1; e.ultima = fecha; }
  if (!e.mejor || tiempo < e.mejor) e.mejor = Math.round(tiempo * 10) / 10;
  if (medalla && (RANGO_MEDALLA[medalla] || 0) > (RANGO_MEDALLA[e.medalla] || 0)) { premio = PREMIO_RETO[medalla]; e.medalla = medalla; nueva = true; }
  return { retoDia: e, premio, nuevaMedalla: nueva };
}
