// DD5: etiquetas de Stand de los rivales (lógica pura). Un rival que usa una habilidad a < 60 u del jugador lleva una etiqueta 1.5 s; máximo 2 a la vez (las más cercanas).
export const ETIQUETA = { alcance: 60, max: 2, dur: 1.5 };
// eventos: [{ id, x, z, t, texto, color }]; jugador: { x, z }; ahora en s. → lista visible ordenada por cercanía.
export function etiquetasStand(eventos, jugador, ahora, { alcance, max, dur } = ETIQUETA) {
  return eventos.map(e => ({ ...e, d: Math.hypot(e.x - jugador.x, e.z - jugador.z) })).filter(e => ahora - e.t >= 0 && ahora - e.t < dur && e.d <= alcance).sort((a, b) => a.d - b.d).slice(0, max);
}
export const textoStand = (nombreStand, icono = '') => (icono ? icono + ' ' : '') + nombreStand;
// «Diego: Mordisco −1 s»: quién te ha dado y con qué. `nombre`: corredor, `habilidad`: Stand/técnica, `perdida` en s (opcional).
export const textoGolpe = (nombre, habilidad, perdida = 0) => nombre.split(' ')[0] + ': ' + habilidad + (perdida > 0 ? ' −' + perdida.toFixed(0) + ' s' : '');
