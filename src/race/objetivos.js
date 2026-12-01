// Z5: objetivo de etapa del campeonato (lógica pura). Cumplirlo = +3 puntos de campeonato y +$150.
export const OBJETIVOS = [
  { id: 'sprint', texto: 'Gana un sprint', corto: 'Gana un sprint', progreso: s => ({ n: ((s.sprintPts || 0) > 0 || (s.sprintsOro || 0) > 0) ? 1 : 0, de: 1 }), ok: s => (s.sprintPts || 0) > 0 || (s.sprintsOro || 0) > 0 },
  { id: 'resistencia', texto: 'Acaba con más del 30 % de resistencia', corto: 'Acaba con >30 % resist.', progreso: () => null, ok: s => s.finished !== false && (s.stamina ?? 0) > 0.3 },
  { id: 'parte', texto: 'Coge una parte del Cadáver', corto: 'Coge una parte', progreso: s => ({ n: (s.partes || 0) > 0 ? 1 : 0, de: 1 }), ok: s => (s.partes || 0) > 0 },
  { id: 'nemesis', texto: 'Termina por delante de tu némesis', corto: 'Gana a tu némesis', progreso: () => null, ok: s => !!s.delanteNemesis },
  { id: 'golpes', texto: '3 golpes acertados', corto: 'Acierta golpes', progreso: s => ({ n: Math.min(3, s.aciertos || 0), de: 3 }), ok: s => (s.aciertos || 0) >= 3 },
  { id: 'zonas', texto: 'No caigas en ninguna zona de evento', corto: 'Esquiva las zonas', progreso: () => null, ok: s => (s.zonaGolpes || 0) === 0 },
];
export const PREMIO_OBJETIVO = { puntos: 3, dolares: 150 };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Objetivo determinista por semilla del campeonato y etapa (índice 0-based).
export const objetivoDe = (semilla, etapa) => OBJETIVOS[Math.floor(mulberry32((semilla | 0) * 7919 + (etapa | 0) * 104729)() * OBJETIVOS.length)];
export const cumple = (obj, resumen) => !!obj && !!obj.ok(resumen || {});
// CC3: texto de la píldora (≤ 28 caracteres) con el progreso si es contable: «Acierta golpes · 1/3». Puro.
export function textoPildora(obj, resumen) {
  if (!obj) return ''; const p = obj.progreso?.(resumen || {}); return obj.corto + (p ? ' · ' + p.n + '/' + p.de : '');
}
