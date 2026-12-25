// SESIÓN: la partida con amigos sobrevive a las recargas de página (el juego recarga entre menú, carrera y etapas).
import { store } from '../storage.js';
import { Canal } from './canal.js';
import { Sala, limpiaE } from './sala.js';
export const leerSesion = () => { try { const s = JSON.parse(store.get('sbrRed')); return s && typeof s.id === 'string' && typeof s.codigo === 'string' ? { ...s, E: limpiaE(s.E) } : null; } catch { return null; } };
export const guardarSesion = s => store.set('sbrRed', JSON.stringify(s));
export function olvidarSesion() { store.remove('sbrRed'); for (const k of ['sbrPlayer', 'sbrCamp', 'sbrSemRapida']) store.remove(k); }
export const nuevoId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
// Deja preparado el arranque del juego para la carrera que marca E.
export function prepararCarrera(E, yo) {
  const j = E.jugadores.find(q => q.id === yo); if (!j) return false; store.set('sbrPlayer', j.corredor); store.set('sbrDif', E.cfg.dif); store.set('sbrModo', E.cfg.modo); store.set('sbrEtapa', String(E.cfg.etapa)); store.set('sbrSemRapida', String(E.cfg.semilla)); store.remove('sbrReto'); store.remove('sbrJefes');
  if (E.cfg.modo === 'campeonato') store.set('sbrCamp', JSON.stringify(E.camp)); else store.remove('sbrCamp'); return true;
}
export function abrirSala({ codigo, id, E, ficha }, alMensaje, alEstado) {
  const canal = new Canal({ codigo, id, alMensaje: m => { sala.recibe(m); alMensaje?.(m); }, alEstado }), sala = new Sala({ canal, id, E, ficha }); sala.codigo = codigo; sala.alCambiar(() => guardarSesion({ codigo, id, ficha: sala.yo, E: sala.E })); return sala;
}
export const enlace = codigo => location.origin + location.pathname + '?sala=' + codigo;
export const sinEnlace = () => { if (/[?&]sala=/.test(location.search)) history.replaceState(null, '', location.pathname + location.search.replace(/[?&]sala=[^&]*/, '').replace(/^&/, '?')); };
