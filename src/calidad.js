// P8: decide si hay que bajar la calidad gráfica. Puro: se alimenta con (fps, dt) y devuelve true una sola vez
// cuando la media de FPS lleva < 30 durante 5 s seguidos. `estado` = { bajo: 0, hecho: false }.
export function decidirCalidad(estado, fps, dt, umbral = 30, segundos = 5) {
  if (estado.hecho) return false;
  estado.bajo = fps < umbral ? estado.bajo + dt : 0;
  if (estado.bajo >= segundos) { estado.hecho = true; return true; }
  return false;
}

// CC6: resolución dinámica en táctil (antes de bajar a «calidad baja»). Pura: estado = { nivel, bajo, alto }; NIVELES de pixel ratio máximo.
export const NIVELES_RESOLUCION = [2, 1.5, 1.25, 1];
export const estadoResolucion = () => ({ nivel: 0, bajo: 0, alto: 0 });
// fps = media actual; dt en s. Si fps < 40 durante 3 s baja un nivel; si fps > 55 durante 8 s sube uno. → nuevo pixel ratio máximo si cambió, si no null (muta `estado`).
export function pasoResolucion(estado, fps, dt, { bajar = 40, segBajar = 3, subir = 55, segSubir = 8 } = {}) {
  estado.bajo = fps < bajar ? estado.bajo + dt : 0; estado.alto = fps > subir ? estado.alto + dt : 0;
  if (estado.bajo >= segBajar && estado.nivel < NIVELES_RESOLUCION.length - 1) { estado.nivel++; estado.bajo = 0; estado.alto = 0; return NIVELES_RESOLUCION[estado.nivel]; }
  if (estado.alto >= segSubir && estado.nivel > 0) { estado.nivel--; estado.bajo = 0; estado.alto = 0; return NIVELES_RESOLUCION[estado.nivel]; }
  return null;
}

// DD7: ahorro de batería. ¿toca dibujar este frame? ultimo/ahora en ms; fpsTope Hz. Puro.
export const TOPE_FPS = { carrera: 30, menu: 20 };
export const debeDibujar = (ultimo, ahora, fpsTope) => !fpsTope || ahora - ultimo >= 1000 / fpsTope - 2; // −2 ms de margen por el reloj de rAF
