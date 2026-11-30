// T6: duelo final. Último 12 % de la etapa: si un rival va a < 12 u del jugador durante 2 s → duelo (máx. 1 por carrera).
// estado = { t: segundos pegado, activo, rival: id, hecho, premiado }. Puro: devuelve { estado, inicio } sin mutar.
export const DUELO = { dist: 12, tramo: 0.88, seg: 2 };
export function detectarDuelo(e, dt, jugador, rivales) {
  if (e.hecho || e.activo) return { estado: e, inicio: false };
  if (jugador.t < DUELO.tramo) return { estado: { ...e, t: 0 }, inicio: false };
  const cerca = rivales.find(r => !r.finished && Math.abs((r.t ?? jugador.t) - jugador.t) < 0.03 && Math.hypot(r.x - jugador.x, r.z - jugador.z) < DUELO.dist);
  if (!cerca) return { estado: { ...e, t: 0 }, inicio: false };
  const t = e.t + dt;
  if (t >= DUELO.seg) return { estado: { ...e, t, activo: true, rival: cerca.def?.id ?? cerca.id }, inicio: true };
  return { estado: { ...e, t }, inicio: false };
}
// Al terminar el jugador: gana el duelo si el rival no terminó antes. → { estado, gana }
export function resolverDuelo(e, tiempoJugador, rivales) {
  if (!e.activo || e.hecho) return { estado: e, gana: false };
  const r = rivales.find(o => (o.def?.id ?? o.id) === e.rival), gana = !r || !r.finished || r.time >= tiempoJugador;
  return { estado: { ...e, activo: false, hecho: true }, gana };
}
export const estadoDuelo = () => ({ t: 0, activo: false, rival: null, hecho: false });
