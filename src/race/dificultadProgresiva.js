// JS12: dificultad progresiva del campeonato (puro). Los rivales empiezan más suaves y llegan a su ritmo completo en la última etapa;
// y un rebufo suave ayuda al jugador que se queda muy atrás (nunca si va 1.º o 2.º).
export const FACTOR_ETAPA = { min: 0.88, max: 1.0, etapas: 7 };
export const factorEtapa = (etapa, { min, max, etapas } = FACTOR_ETAPA) => min + (max - min) * Math.max(0, Math.min(1, etapa / (etapas - 1)));
export const AYUDA = { distancia: 150, tope: 350, max: 0.06 };
// Multiplicador de velocidad (1..1.06) para `r` si va > 150 m por detrás del 3.º clasificado; 1 si va entre los 3 primeros.
export function ayudaAtrasado(r, racers, largo) {
  if (r.finished) return 1;
  const orden = racers.filter(o => !o.eliminado).sort((a, b) => b.t - a.t), puesto = orden.indexOf(r);
  if (puesto < 3) return 1;
  const atras = (orden[2].t - r.t) * largo; if (atras <= AYUDA.distancia) return 1;
  return 1 + AYUDA.max * Math.min(1, (atras - AYUDA.distancia) / (AYUDA.tope - AYUDA.distancia));
}

// CC9: dificultad adaptativa suave dentro del campeonato. historial = [{ p: puesto, v: ventaja en s sobre el 2.º si ganó }] de las etapas ya corridas.
// 2 etapas seguidas fuera del top 5 → −4 % al ritmo de la IA; 2 seguidas ganando por > 10 s (≈ 200 m) → +3 %; acumulado entre −8 % y +8 %. → multiplicador 0.92..1.08.
export const ADAPTATIVO = { fuera: 5, bajada: 0.04, subida: 0.03, ventajaS: 10, tope: 0.08 };
export function ajusteAdaptativo(historial = []) {
  const h = Array.isArray(historial) ? historial.filter(x => x && Number.isFinite(x.p)) : []; let a = 0;
  for (let i = 1; i < h.length; i++) {
    if (h[i - 1].p > ADAPTATIVO.fuera && h[i].p > ADAPTATIVO.fuera) a -= ADAPTATIVO.bajada;
    else if (h[i - 1].p === 1 && h[i].p === 1 && (h[i - 1].v || 0) > ADAPTATIVO.ventajaS && (h[i].v || 0) > ADAPTATIVO.ventajaS) a += ADAPTATIVO.subida;
  }
  return 1 + Math.max(-ADAPTATIVO.tope, Math.min(ADAPTATIVO.tope, a));
}
