// V2: lógica pura del Pase. perfil.pase = { mes: 'AAAA-MM', xp, cobrados: [niveles] }; se reinicia al cambiar de mes.
import { NIVELES, XP_ACUM, PREMIOS } from './data/pase.js';
export const mesDe = fecha => { const y = Math.floor(fecha / 10000), m = Math.floor(fecha / 100) % 100; return y + '-' + String(m).padStart(2, '0'); };
export function limpiaPase(p, mes) {
  if (!p || typeof p !== 'object' || p.mes !== mes) return { mes, xp: 0, cobrados: [] };
  return { mes, xp: Number.isFinite(p.xp) && p.xp > 0 ? Math.floor(p.xp) : 0, cobrados: Array.isArray(p.cobrados) ? [...new Set(p.cobrados.filter(n => Number.isInteger(n) && n >= 1 && n <= NIVELES))] : [] };
}
export const nivelPase = (perfil, mes) => { const xp = limpiaPase(perfil.pase, mes).xp; let n = 0; XP_ACUM.forEach((u, i) => { if (xp >= u) n = i + 1; }); return n; };
export const premiosPendientes = (perfil, mes) => { const p = limpiaPase(perfil.pase, mes), n = nivelPase(perfil, mes); return Array.from({ length: n }, (_, i) => i + 1).filter(l => !p.cobrados.includes(l)); };
// Suma XP del mes. → { perfil, subio: nivel nuevo | 0 }
export function sumarXpPase(perfil, mes, xp) {
  const antes = nivelPase(perfil, mes), p = limpiaPase(perfil.pase, mes), perfil2 = { ...perfil, pase: { ...p, xp: p.xp + Math.max(0, Math.floor(xp)) } };
  const ahora = nivelPase(perfil2, mes); return { perfil: perfil2, subio: ahora > antes ? ahora : 0 };
}
// Cobra el premio de un nivel alcanzado. Los trajes se añaden al vestuario (gratis). → { ok, perfil, premio }
export function cobrarPase(perfil, mes, nivel) {
  const p = limpiaPase(perfil.pase, mes);
  if (!Number.isInteger(nivel) || nivel < 1 || nivel > NIVELES || nivel > nivelPase(perfil, mes) || p.cobrados.includes(nivel)) return { ok: false, perfil, premio: null };
  const pr = PREMIOS[nivel - 1], v = perfil.vestuario || { comprados: [], puesto: {} };
  const comprados = pr.traje && !v.comprados.includes(pr.traje) ? [...v.comprados, pr.traje] : v.comprados;
  const compensa = pr.traje && v.comprados.includes(pr.traje) ? (pr.traje.endsWith(':dorado') ? 2500 : 600) : 0; // QA-71: traje ya comprado → su valor en dólares
  return { ok: true, premio: pr, perfil: { ...perfil, dolares: (perfil.dolares || 0) + (pr.dolares || 0) + compensa, vestuario: { ...v, comprados }, pase: { ...p, cobrados: [...p.cobrados, nivel] } } };
}
