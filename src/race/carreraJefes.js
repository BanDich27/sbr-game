// T8: «Carrera de jefes»: Sandman → Blackmore → Ringo → D4C seguidos (etapas con jefe), cronometrado, sin rivales.
// Cada tramo termina al derrotar al jefe. Estado guardado en `sbrJefes`: { i, tiempos: [s por jefe] }.
import { STAGES } from '../data/stages.js';
export const ORDEN = STAGES.map((s, i) => (s.jefe ? i : -1)).filter(i => i >= 0);
export const estadoJefes = e => {
  if (!e || typeof e !== 'object' || !Array.isArray(e.tiempos)) return { i: 0, tiempos: [] };
  const tiempos = e.tiempos.filter(t => Number.isFinite(t) && t > 0).slice(0, ORDEN.length);
  return { i: tiempos.length, tiempos };
};
// Registra el tiempo del tramo actual. → { estado, terminado, total }
export function registrarTramo(e, tiempo) {
  const s = estadoJefes(e), tiempos = [...s.tiempos, tiempo], terminado = tiempos.length >= ORDEN.length;
  return { estado: { i: tiempos.length, tiempos }, terminado, total: tiempos.reduce((a, b) => a + b, 0) };
}
