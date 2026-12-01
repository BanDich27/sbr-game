// V4: sprints intermedios (al 33 % y 66 % de la etapa). Los 3 primeros en cruzar suman 3/2/1 puntos de campaña. Lógica pura.
export const SPRINT_T = [0.33, 0.66];
export const PUNTOS_SPRINT = [3, 2, 1];
export const crearSprints = () => ({ prev: {}, pasaron: SPRINT_T.map(() => []) });
const idDe = r => r.def?.id ?? r.id;
// Registra los cruces de este frame. → [{ sprint, racer, puesto }] (puesto 1..n). Ignora eliminados, repetidos y a quien vuelve atrás
// (cruza solo de t < T a t >= T). Con varios cruces en el mismo frame gana el que cruzó antes (fracción interpolada menor).
export function actualizarSprints(e, corredores, prog = r => r.t) { // N1g: `prog` = progreso del corredor (sin camino: r.z / largo, cruce por plano)
  const ev = [];
  SPRINT_T.forEach((T, s) => {
    const cruzan = [];
    for (const r of corredores) {
      const id = idDe(r), p = e.prev[id];
      if (r.eliminado || p === undefined || e.pasaron[s].includes(id)) continue;
      const pr = prog(r); if (p < T && pr >= T) cruzan.push({ r, frac: (T - p) / ((pr - p) || 1) });
    }
    cruzan.sort((a, b) => a.frac - b.frac);
    for (const { r } of cruzan) { e.pasaron[s].push(idDe(r)); ev.push({ sprint: s, racer: r, puesto: e.pasaron[s].length }); }
  });
  for (const r of corredores) if (!r.eliminado) e.prev[idDe(r)] = prog(r);
  return ev;
}
export const puntosSprint = puesto => PUNTOS_SPRINT[puesto - 1] || 0;
