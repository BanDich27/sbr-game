// V7: títulos desbloqueables (logros, rango, pase, contratos). `ok(perfil, mesPase)` decide el desbloqueo.
import { rangoDe, albumCompleto } from '../perfil.js';
import { nivelPase } from '../pase.js';
import { totalEstrellas, totalCoronas, TOPE } from '../estrellas.js';
const logro = id => ({ ok: p => !!p.logros?.[id] });
export const TITULOS = [
  { id: 'novato', texto: 'Novato del Steel Ball Run', ok: () => true },
  { id: 'jinete_acero', texto: 'Jinete de acero', ok: p => rangoDe(p.xp).nivel >= 2 },
  { id: 'as', texto: 'As del galope', ok: p => rangoDe(p.xp).nivel >= 3 },
  { id: 'leyenda', texto: 'Leyenda de la carrera', ok: p => rangoDe(p.xp).nivel >= 5 },
  { id: 'ganador', texto: 'Primera sangre', ...logro('primera') },
  { id: 'cazajefes', texto: 'Cazador de Stands', ...logro('jefe') },
  { id: 'nervios', texto: 'Nervios de acero', ...logro('dificil') },
  { id: 'velocista', texto: 'Rayo del oeste', ...logro('velocista') },
  { id: 'ladron', texto: 'Ladrón de partes', ...logro('ladron') },
  { id: 'explorador', texto: 'Explorador del Cadáver', ...logro('explorador') },
  { id: 'golden', texto: 'Maestro de la Rotación', ...logro('golden') },
  { id: 'guardian', texto: 'Guardián del Cadáver', ok: p => albumCompleto(p) },
  { id: 'maestro_stand', texto: 'Maestro de Stand', ok: p => Object.values(p.maestria || {}).some(n => n >= 150) }, // Y8b: 150 usos útiles con un mismo Stand
  { id: 'costa', texto: 'De costa a costa', ok: p => totalEstrellas(p.estrellas) >= TOPE }, { id: 'rey', texto: 'Rey del Oeste', ok: p => totalCoronas(p.estrellas) >= 7 },
  { id: 'pase10', texto: 'Veterano de temporada', ok: (p, mes) => nivelPase(p, mes) >= 10 },
  { id: 'pase20', texto: 'Rey de la temporada', ok: (p, mes) => nivelPase(p, mes) >= 20 },
];
export const desbloqueados = (p, mes) => TITULOS.filter(t => t.ok(p, mes)).map(t => t.id);
export function elegirTitulo(p, id, mes) {
  if (id === '') return { ok: true, perfil: { ...p, titulo: null } }; // QA-76: sin título
  if (!Object.hasOwn(Object.fromEntries(TITULOS.map(t => [t.id, 1])), id) || !desbloqueados(p, mes).includes(id)) return { ok: false, perfil: p };
  return { ok: true, perfil: { ...p, titulo: id } };
}
export const tituloDe = (p, mes) => { const t = TITULOS.find(x => x.id === p.titulo); return t && t.ok(p, mes) ? t.texto : null; };
