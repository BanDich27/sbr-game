// CC1: Carrera rápida (lógica pura). Tramo de ~1 000 m de una etapa abierta (las bandas se reparten por fracción de `largo`, así que quedan comprimidas) y 5 rivales al azar.
export const LARGO_RAPIDA = 1000, RIVALES_RAPIDA = 5, PREMIO_RAPIDA = 0.4;
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// → copia de la etapa con `largo` recortado (solo etapas sin camino; el resto se devuelve igual).
export const tramoRapido = (stage, semilla = 0) => (stage.sinCamino ? { ...stage, largo: LARGO_RAPIDA + Math.round((mulberry32(semilla | 0)() - 0.5) * 100), rapida: true } : stage);
// n ids al azar (sin repetir) de `ids`, determinista por semilla.
export function elegirRivales(ids, n = RIVALES_RAPIDA, semilla = 0) {
  const r = mulberry32(semilla | 0), a = [...ids]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n);
}
export const premioRapido = rec => ({ dolares: Math.round(rec.dolares * PREMIO_RAPIDA), xp: Math.round(rec.xp * PREMIO_RAPIDA) });
