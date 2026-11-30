// T3: contratos diarios (lógica pura). Todo se deriva de la fecha (AAAAMMDD), sin servidor.
import { CONTRATOS, COFRE } from './data/contratos.js';
import { mulberry } from './desafio.js';
export const contratosDelDia = fecha => {
  const rnd = mulberry(fecha * 7 + 13), pool = CONTRATOS.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 3);
};
export const estadoVacio = fecha => ({ fecha, progreso: {}, cobrados: [] });
// Estado válido (perfil corrupto → vacío); reinicia si cambia la fecha.
export function limpiaContratos(c, fecha) {
  if (!c || typeof c !== 'object' || c.fecha !== fecha) return estadoVacio(fecha);
  const ok = new Set(CONTRATOS.map(x => x.id)), progreso = {};
  if (c.progreso && typeof c.progreso === 'object') for (const [k, v] of Object.entries(c.progreso)) if (ok.has(k) && Number.isFinite(v) && v >= 0) progreso[k] = v;
  const cobrados = Array.isArray(c.cobrados) ? c.cobrados.filter(x => ok.has(x) || x === 'cofre') : [];
  return { fecha, progreso, cobrados };
}
// Suma una carrera. No progresa en Contrarreloj. → { estado, completados: [plantillas], premio: { dolares, xp }, cofre }
export function progresar(estado, fecha, resumen) {
  const e = limpiaContratos(estado, fecha), out = { estado: e, completados: [], premio: { dolares: 0, xp: 0 }, cofre: false };
  if (resumen.modo === 'contrarreloj') return out;
  const progreso = { ...e.progreso }, cobrados = [...e.cobrados], hoy = contratosDelDia(fecha);
  for (const c of hoy) {
    if (cobrados.includes(c.id)) continue;
    progreso[c.id] = Math.min(c.objetivo, (progreso[c.id] || 0) + c.valor(resumen));
    if (progreso[c.id] >= c.objetivo) { cobrados.push(c.id); out.completados.push(c); out.premio.dolares += c.premio; out.premio.xp += c.xp; }
  }
  if (hoy.every(c => cobrados.includes(c.id)) && !cobrados.includes('cofre')) { cobrados.push('cofre'); out.cofre = true; out.premio.dolares += COFRE.dolares; out.premio.xp += COFRE.xp; }
  out.estado = { fecha, progreso, cobrados };
  return out;
}
