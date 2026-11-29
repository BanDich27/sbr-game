// S6: logros con premio en dólares. `comprobar(r, p)`: r = resumen de la carrera { puesto, finished, velMax (km/h), aciertos,
// mejorCombo, partes, jefes, modo, dificultad }, p = perfil ya actualizado con la recompensa de la carrera.
import { rangoDe, nivelMaestria } from '../perfil.js';
export const LOGROS = [
  { id: 'primera', nombre: 'Primera victoria', desc: 'Gana una carrera', premio: 300, comprobar: r => r.finished && r.puesto === 1 },
  { id: 'podio', nombre: 'En el podio', desc: 'Termina entre los 3 primeros', premio: 150, comprobar: r => r.finished && r.puesto <= 3 },
  { id: 'combo3', nombre: 'Combo x3', desc: 'Encadena 3 movimientos de Stand', premio: 250, comprobar: r => r.mejorCombo >= 3 },
  { id: 'combo4', nombre: 'Combo x4', desc: 'Encadena 4 movimientos de Stand', premio: 500, comprobar: r => r.mejorCombo >= 4 },
  { id: 'ladron', nombre: 'Ladrón de partes', desc: 'Recoge 3 partes en una carrera', premio: 400, comprobar: r => r.partes >= 3 },
  { id: 'velocista', nombre: 'Velocista', desc: 'Supera los 70 km/h', premio: 300, comprobar: r => r.velMax >= 70 },
  { id: 'dificil', nombre: 'Nervios de acero', desc: 'Gana en dificultad Difícil', premio: 800, comprobar: r => r.finished && r.puesto === 1 && r.dificultad === 'dificil' },
  { id: 'tirador', nombre: 'Tirador', desc: '10 aciertos de Stand en una carrera', premio: 350, comprobar: r => r.aciertos >= 10 },
  { id: 'jefe', nombre: 'Cazajefes', desc: 'Derrota a un jefe', premio: 400, comprobar: r => r.jefes >= 1 },
  { id: 'explorador', nombre: 'Explorador', desc: 'Recoge 5 partes en Exploración', premio: 500, comprobar: r => r.modo === 'exploracion' && r.partes >= 5 },
  { id: 'golden', nombre: 'Golden Spin', desc: 'Alcanza la maestría máxima de Rotación', premio: 1000, comprobar: (r, p) => nivelMaestria(p.spinXp || 0) >= 3 },
  { id: 'leyenda', nombre: 'Leyenda', desc: 'Alcanza el rango Leyenda', premio: 1500, comprobar: (r, p) => rangoDe(p.xp).nivel >= 5 },
];
// Puro: devuelve { perfil, nuevos } y cobra cada logro una sola vez (perfil.logros = { id: fecha }).
export function comprobarLogros(perfil, resumen, fecha = '') {
  const logros = { ...(perfil.logros || {}) }, nuevos = []; let dolares = perfil.dolares;
  for (const l of LOGROS) if (!logros[l.id] && l.comprobar(resumen, perfil)) { logros[l.id] = fecha || 'x'; dolares += l.premio; nuevos.push(l); }
  return { perfil: { ...perfil, logros, dolares }, nuevos };
}
