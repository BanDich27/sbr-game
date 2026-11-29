// Récords persistentes (localStorage 'sbrRecords'). `actualizarRecords` es pura: devuelve un objeto nuevo.
// F8: medallas por etapa según el puesto (1 oro, 2 plata, 3 bronce). Se guarda la mejor.
const RANGO = { bronce: 1, plata: 2, oro: 3 };
export const medallaDePuesto = p => (p === 1 ? 'oro' : p === 2 ? 'plata' : p === 3 ? 'bronce' : null);
export function actualizarRecords(rec, camp, playerId, tiemposEtapa = {}, medallasEtapa = {}) {
  const r = { campeonatosGanados: { ...(rec?.campeonatosGanados || {}) }, mejorTiempoEtapa: { ...(rec?.mejorTiempoEtapa || {}) }, medallas: { ...(rec?.medallas || {}) } };
  for (const [e, m] of Object.entries(medallasEtapa)) if (m && !((RANGO[r.medallas[e]] || 0) >= RANGO[m])) r.medallas[e] = m;
  const nuevos = [];
  if (camp && camp.general()[0].id === playerId) { r.campeonatosGanados[playerId] = (r.campeonatosGanados[playerId] || 0) + 1; nuevos.push('campeonato'); }
  for (const [e, t] of Object.entries(tiemposEtapa)) if (!(r.mejorTiempoEtapa[e] <= t)) { r.mejorTiempoEtapa[e] = t; nuevos.push('etapa ' + e); }
  return { records: r, nuevos };
}
export function leerRecords() { try { return JSON.parse(localStorage.getItem('sbrRecords')) || null; } catch { return null; } }
export function guardarRecords(r) { try { localStorage.setItem('sbrRecords', JSON.stringify(r)); } catch {} }
