// Récords persistentes (localStorage 'sbrRecords'). `actualizarRecords` es pura: devuelve un objeto nuevo.
// F8: medallas por etapa según el puesto (1 oro, 2 plata, 3 bronce). Se guarda la mejor.
const RANGO = { bronce: 1, plata: 2, oro: 3 };
export const medallaDePuesto = p => (p === 1 ? 'oro' : p === 2 ? 'plata' : p === 3 ? 'bronce' : null);
export function actualizarRecords(rec, camp, playerId, tiemposEtapa = {}, medallasEtapa = {}) {
  const r = { campeonatosGanados: { ...(rec?.campeonatosGanados || {}) }, mejorTiempoEtapa: { ...(rec?.mejorTiempoEtapa || {}) }, mejorTiempoModo: { ...(rec?.mejorTiempoModo || {}) }, medallas: { ...(rec?.medallas || {}) }, versionEtapas: 2 };
  for (const [e, m] of Object.entries(medallasEtapa)) if (m && !((RANGO[r.medallas[e]] || 0) >= RANGO[m])) r.medallas[e] = m;
  const nuevos = [];
  if (camp && camp.general()[0].id === playerId) { r.campeonatosGanados[playerId] = (r.campeonatosGanados[playerId] || 0) + 1; nuevos.push('campeonato'); }
  for (const [e, t] of Object.entries(tiemposEtapa)) if (!(r.mejorTiempoEtapa[e] <= t)) { r.mejorTiempoEtapa[e] = t; nuevos.push('etapa ' + e); }
  return { records: r, nuevos };
}
// S4: la antigua etapa 5 (Nueva York) pasa a ser la 7; los récords y medallas guardados antes (sin versionEtapas) se mueven una sola vez.
export function migrarEtapas(rec) {
  if (!rec || rec.versionEtapas >= 2) return rec;
  const r = { ...rec, mejorTiempoEtapa: { ...(rec.mejorTiempoEtapa || {}) }, medallas: { ...(rec.medallas || {}) }, versionEtapas: 2 };
  for (const k of ['mejorTiempoEtapa', 'medallas']) if (r[k][5] !== undefined) { r[k][7] = r[k][5]; delete r[k][5]; }
  return r;
}
// S7: récords por `modo|dificultad|etapa` -> { t, id } (id = corredor que lo marcó). Pura: devuelve un objeto nuevo.
export const claveRecord = (modo, dif, etapa) => `${modo || 'campeonato'}|${dif || 'normal'}|${etapa}`;
export function registrarTiempoModo(rec, modo, dif, etapa, t, id) {
  const r = { ...(rec || {}), mejorTiempoModo: { ...(rec?.mejorTiempoModo || {}) } }, k = claveRecord(modo, dif, etapa), prev = r.mejorTiempoModo[k];
  const nuevo = !(prev && prev.t <= t); if (nuevo) r.mejorTiempoModo[k] = { t, id };
  return { records: r, nuevo };
}
// Mejor tiempo de un modo/dificultad/etapa; los récords antiguos (sin mejorTiempoModo) cuentan como campeonato|normal.
export function mejorTiempo(rec, modo, dif, etapa) {
  const v = rec?.mejorTiempoModo?.[claveRecord(modo, dif, etapa)]; if (v) return v;
  const viejo = rec?.mejorTiempoEtapa?.[etapa];
  return viejo !== undefined && (modo || 'campeonato') === 'campeonato' && (dif || 'normal') === 'normal' ? { t: viejo, id: null } : null;
}
export function leerRecords() { try { return migrarEtapas(JSON.parse(localStorage.getItem('sbrRecords')) || null); } catch { return null; } }
export function guardarRecords(r) { try { localStorage.setItem('sbrRecords', JSON.stringify(r)); } catch {} }
// W9: filas de la tabla de récords de un modo/dificultad: una por etapa (1..n) o una sola (etapa 0) en 'jefes'. → [{ etapa, t, id }] (t null si no hay récord)
export function tablaRecords(rec, modo, dif, nEtapas = 7) {
  const etapas = modo === 'jefes' ? [0] : Array.from({ length: nEtapas }, (_, i) => i + 1);
  return etapas.map(e => { const v = mejorTiempo(rec, modo, dif, e); return { etapa: e, t: v ? v.t : null, id: v?.id ?? null }; });
}
