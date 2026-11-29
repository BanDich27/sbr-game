// P8: decide si hay que bajar la calidad gráfica. Puro: se alimenta con (fps, dt) y devuelve true una sola vez
// cuando la media de FPS lleva < 30 durante 5 s seguidos. `estado` = { bajo: 0, hecho: false }.
export function decidirCalidad(estado, fps, dt, umbral = 30, segundos = 5) {
  if (estado.hecho) return false;
  estado.bajo = fps < umbral ? estado.bajo + dt : 0;
  if (estado.bajo >= segundos) { estado.hecho = true; return true; }
  return false;
}
