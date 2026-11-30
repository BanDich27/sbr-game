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
