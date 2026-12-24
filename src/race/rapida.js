// CC1: Carrera rápida (lógica pura). Tramo de ~1 000 m de una etapa abierta (las bandas se reparten por fracción de `largo`, así que quedan comprimidas) y 5 rivales al azar.
export const LARGO_RAPIDA = 1000, RIVALES_RAPIDA = 5, PREMIO_RAPIDA = 0.4;
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// → tramo de una etapa sin camino: 3 obstáculos seguidos de los suyos (a su distancia real, no comprimidos) entre una salida y una meta nuevas.
export function tramoRapido(stage, semilla = 0) {
  if (!stage.sinCamino) return stage;
  const rnd = mulberry32(semilla | 0), largo = LARGO_RAPIDA + Math.round((rnd() - 0.5) * 100), L0 = stage.largo, B = (stage.obstaculos || []).filter(o => o.tipo !== 'bosque').sort((a, b) => a.t - b.t);
  const cand = []; for (let i = 0; i + 2 < B.length; i++) { const g = B.slice(i, i + 3); if (g.some(o => o.saltos?.length || o.vados?.length || (o.pasos || []).some(p => !p.alto) || (o.calles || []).some(c => c.ancho <= 12))) cand.push(g); }
  const g = cand.length ? cand[Math.floor(rnd() * cand.length)] : B.slice(0, 3), T = [0.2, 0.46, 0.71], desde = stage.embudo?.desde ?? 0.9;
  const za = g[0].t, zb = g[g.length - 1].t, mapa = t => T[0] + (t - za) / Math.max(0.01, zb - za) * (T[2] - T[0]); // t de la etapa → t del tramo
  const dentro = l => (l || []).map(o => ({ ...o, t: mapa(o.t) })).filter(o => o.t > 0.1 && o.t < 0.82);
  const obstaculos = [...g.map((o, i) => ({ ...o, t: T[i] })), ...(stage.obstaculos || []).filter(o => o.tipo === 'bosque' && o.t > za && o.t < zb).slice(0, 1).map(o => { const i = g.findIndex(q => q.t > o.t); return { ...o, t: (T[i - 1] + T[i]) / 2, r: Math.min(o.r, 45) }; })];
  let zonas = dentro(stage.zonas); if (!zonas.some(z => z.t >= 0.35 && z.t <= 0.65)) zonas = [...zonas.filter(z => Math.abs(z.t - 0.58) > 0.1), ...(stage.zonas || []).slice(0, 1).map(z => ({ ...z, t: 0.585 }))];
  return { ...stage, largo, obstaculos, zonas, rapida: true, embudo: stage.embudo ? { ...stage.embudo, desde: Math.max(0.86, Math.min(desde, 0.88)) } : stage.embudo, relieve: { ...(stage.relieve || {}), colinas: dentro(stage.relieve?.colinas) }, superficies: dentro(stage.superficies), jefe: undefined, _l0: L0 };
}
// n ids al azar (sin repetir) de `ids`, determinista por semilla.
export function elegirRivales(ids, n = RIVALES_RAPIDA, semilla = 0) {
  const r = mulberry32(semilla | 0), a = [...ids]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n);
}
export const premioRapido = rec => ({ dolares: Math.round(rec.dolares * PREMIO_RAPIDA), xp: Math.round(rec.xp * PREMIO_RAPIDA) });

// DD3: garantías de la Carrera rápida (puras). evento: ≥ 1 zona de evento entre t 0.35 y 0.65; atajo: ≥ 1 salto de barranco, vado o paso estrecho (algo con riesgo/premio).
export function garantiasRapida(stage) {
  const evento = (stage.zonas || []).some(z => z.t >= 0.35 && z.t <= 0.65) || (stage.eventos || []).some(e => e.zona && e.zona[0] <= 0.65 && e.zona[1] >= 0.35);
  const atajo = (stage.obstaculos || []).some(o => (o.saltos?.length || 0) > 0 || (o.vados?.length || 0) > 0 || (o.pasos || []).some(p => !p.alto) || (o.calles || []).some(c => c.ancho <= 12));
  return { evento, atajo };
}
