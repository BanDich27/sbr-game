// Récords persistentes (localStorage 'sbrRecords'). `actualizarRecords` es pura: devuelve un objeto nuevo.
export function actualizarRecords(rec, camp, playerId, tiemposEtapa = {}) {
  const r = { campeonatosGanados: { ...(rec?.campeonatosGanados || {}) }, mejorTiempoEtapa: { ...(rec?.mejorTiempoEtapa || {}) } };
  const nuevos = [];
  if (camp && camp.general()[0].id === playerId) { r.campeonatosGanados[playerId] = (r.campeonatosGanados[playerId] || 0) + 1; nuevos.push('campeonato'); }
  for (const [e, t] of Object.entries(tiemposEtapa)) if (!(r.mejorTiempoEtapa[e] <= t)) { r.mejorTiempoEtapa[e] = t; nuevos.push('etapa ' + e); }
  return { records: r, nuevos };
}
export function leerRecords() { try { return JSON.parse(localStorage.getItem('sbrRecords')) || null; } catch { return null; } }
export function guardarRecords(r) { try { localStorage.setItem('sbrRecords', JSON.stringify(r)); } catch {} }
