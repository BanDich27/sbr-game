// T4: rival némesis (lógica pura). estado = { puntos: { idRival: n } } guardado en camp.nemesis.
export const UMBRAL = 5;
// Estado limpio; si el jugador es Johnny o Gyro, Diego empieza con 3 puntos (rivalidad viva) solo en un estado nuevo.
export function estadoNemesis(e, jugadorId) {
  if (e && typeof e === 'object' && e.puntos && typeof e.puntos === 'object' && !Array.isArray(e.puntos)) {
    const puntos = {}; for (const [k, v] of Object.entries(e.puntos)) if (Number.isFinite(v) && v > 0) puntos[k] = v;
    return { puntos };
  }
  return { puntos: jugadorId === 'johnny' || jugadorId === 'gyro' ? { diego: 3 } : {} };
}
export const sumar = (e, id, n) => ({ puntos: { ...e.puntos, [id]: Math.max(0, (e.puntos[id] || 0) + n) } });
// Rival con más puntos (≥ UMBRAL). Empate: gana el primero en el orden de las claves del objeto (aprox. de «el que primero llegó», QA-22).
export function nemesisDe(e) {
  let mejor = null, p = UMBRAL - 1;
  for (const [id, v] of Object.entries(e?.puntos || {})) if (v > p) { mejor = id; p = v; }
  return mejor;
}
// Fin de etapa: +3 por cada rival que termina por delante del jugador. Si el némesis termina detrás del jugador: «venganza», -4.
// resultados: [{ id, finished, time }] ordenados por puesto. → { estado, venganza }
export function registrarFinal(e, jugadorId, resultados) {
  const iJ = resultados.findIndex(r => r.id === jugadorId), nem = nemesisDe(e); let s = e, venganza = false;
  if (iJ < 0 || !resultados[iJ].finished) return { estado: e, venganza };
  resultados.forEach((r, i) => { if (r.id !== jugadorId && i < iJ) s = sumar(s, r.id, 3); });
  const iN = resultados.findIndex(r => r.id === nem);
  if (nem && iN > iJ && resultados[iN].finished) { venganza = true; s = sumar(s, nem, -4); }
  return { estado: s, venganza };
}
