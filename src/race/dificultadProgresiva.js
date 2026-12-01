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
