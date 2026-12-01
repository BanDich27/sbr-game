// Z5: objetivos de etapa y bonus de campeonato.
import { OBJETIVOS, objetivoDe, cumple, PREMIO_OBJETIVO } from '../src/race/objetivos.js'; import { Campeonato, ULTIMA_ETAPA_CAMPEONATO } from '../src/race/stageRun.js'; import { STAGES } from '../src/data/stages.js';
const fail = m => { console.error('FALLO objetivos:', m); process.exit(1); };
for (let e = 0; e < 7; e++) if (objetivoDe(123, e).id !== objetivoDe(123, e).id) fail('no determinista');
const vistos = new Set(); for (let sem = 1; sem < 60; sem++) for (let e = 0; e < 7; e++) vistos.add(objetivoDe(sem, e).id); if (vistos.size !== OBJETIVOS.length) fail('no salen los 6 objetivos: ' + vistos.size);
const base = { sprintPts: 0, stamina: 0.1, partes: 0, aciertos: 0, zonaGolpes: 0, delanteNemesis: false, finished: true };
const ok = { sprint: { sprintPts: 2 }, resistencia: { stamina: 0.5 }, parte: { partes: 1 }, nemesis: { delanteNemesis: true }, golpes: { aciertos: 3 }, zonas: {} };
for (const o of OBJETIVOS) { if (cumple(o, base) && o.id !== 'zonas') fail(o.id + ' no debería cumplirse con el resumen vacío'); if (!cumple(o, { ...base, ...ok[o.id] })) fail(o.id + ' debería cumplirse'); }
if (cumple(OBJETIVOS.find(o => o.id === 'zonas'), { ...base, zonaGolpes: 1 })) fail('zonas con golpe');
// campeonato: +3 por objetivo y ×1,5 en la final
const ids = ['a', 'b'], c = new Campeonato(ids, { semilla: 5 }), res = [{ id: 'a', finished: true, time: 100, objetivo: true }, { id: 'b', finished: true, time: 110 }];
const n = c.calcular(res); if (n.puntos.a - n.puntos.b !== (n.puntos.a - n.puntos.b) || n.puntos.a < PREMIO_OBJETIVO.puntos) fail('objetivo sin puntos');
const sin = c.calcular(res.map(r => ({ ...r, objetivo: false }))); if (n.puntos.a - sin.puntos.a !== PREMIO_OBJETIVO.puntos) fail('+3 por objetivo');
const cf = new Campeonato(ids, { semilla: 5, etapaActual: ULTIMA_ETAPA_CAMPEONATO }), nf = cf.calcular(res.map(r => ({ ...r, objetivo: false })));
if (!(nf.puntos.a > sin.puntos.a)) fail('×1,5 en la final');
console.log('OK: objetivos de etapa y gran final');
// CC3: progreso y píldora
{ const { OBJETIVOS, textoPildora } = await import('../src/race/objetivos.js'); const f = m => { console.error('FALLO objetivos:', m); process.exit(1); };
  for (const o of OBJETIVOS) { if (!o.corto || o.corto.length > 24) f('texto corto de ' + o.id); const p = o.progreso({}); if (p !== null && !(p.de >= 1 && p.n >= 0 && p.n <= p.de)) f('progreso inicial de ' + o.id); if ((textoPildora(o, {}) || '').length > 28) f('píldora > 28 car. ' + o.id); }
  const g = OBJETIVOS.find(o => o.id === 'golpes'); if (textoPildora(g, { aciertos: 1 }) !== 'Acierta golpes · 1/3' || g.progreso({ aciertos: 9 }).n !== 3) f('golpes 1/3');
  if (OBJETIVOS.find(o => o.id === 'sprint').progreso({ sprintPts: 2 }).n !== 1) f('sprint'); if (OBJETIVOS.find(o => o.id === 'resistencia').progreso({}) !== null) f('no contable'); console.log('OK: píldora de objetivo con progreso'); }
