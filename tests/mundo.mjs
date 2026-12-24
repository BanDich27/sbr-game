// MUNDO (Fase 27): escenas, túneles y lanzadores en su sitio: hay suficientes, no invaden las rutas, no caen en muros ni agua y se repiten igual.
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { generarObstaculos } from '../src/race/obstacles.js'; import { enRuta, solidosTunel, dentroTunel, LANZADOR } from '../src/race/piezas.js';
import { ESCENAS, SUELTOS } from '../src/race/mundo.js'; import { MODELOS } from '../src/render/mundoModelos.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { RACERS } from '../src/data/racers.js';
const falla = (c, m) => { if (!c) { console.error('FALLO mundo:', m); process.exit(1); } };
for (const d in ESCENAS) for (const k of [...Object.keys(ESCENAS[d]), ...Object.keys(SUELTOS[d])]) falla(MODELOS[d]?.[k], `sin modelo ${d}.${k}`);
for (const st of STAGES) {
  const t = new Track(st), o1 = generarObstaculos(st, t), M = t.mundo, P = t.piezas, t2 = new Track(st), o2 = generarObstaculos(st, t2), o3 = generarObstaculos(st, t);
  falla(o1.length === o2.length && o1.length === o3.length && o1.every((o, i) => o.x === o2[i].x && o.x === o3[i].x), `E${st.id}: no es determinista`);
  falla(P.tuneles.length >= 2 && P.lanzadores.length >= 5, `E${st.id}: pocos túneles o lanzadores (${P.tuneles.length}, ${P.lanzadores.length})`); falla(M.escenas.length >= 40 && M.sueltos.length >= 150, `E${st.id}: mundo vacío (${M.escenas.length} escenas, ${M.sueltos.length} detalles)`);
  for (const q of M.solidos) falla(!enRuta(t, q.x, q.z, q.r + 2.4), `E${st.id}: algo sólido en mitad de una ruta (${q.x | 0}, ${q.z | 0})`);
  for (const q of M.escenas) falla(!t.relieve.muro(q.x, q.z), `E${st.id}: escena dentro de un muro`);
  const S = solidosTunel(P); for (const r of P.rutas) for (const p of r.pts) falla(!S.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + 2.2), `E${st.id}: la pared de un túnel corta una ruta (${p.x | 0}, ${p.z | 0})`);
  const tn = P.tuneles[0].pts; falla(dentroTunel(P, tn[6].x, tn[6].z) === 1 && dentroTunel(P, tn[6].x + 60, tn[6].z) === 0, 'dentroTunel');
}
{ // un lanzador te sube y te suelta más adelante sin frenarte
  const t = new Track(STAGES[0]), j = new Racer(RACERS[0]), race = new Race(t, [j]); race.state = 'carrera'; const l = t.piezas.lanzadores[0]; Object.assign(j, { x: l.x - Math.sin(l.h) * 8, z: l.z - Math.cos(l.h) * 8, heading: l.h, dirMov: l.h, speed: 24 }); let alto = 0, v = 0; for (let i = 0; i < 150; i++) { race.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }]); alto = Math.max(alto, j.y); if (j.y > 0) v = j.speed; }
  falla(alto > 6 && alto < 9 && v > 20 && LANZADOR.r > 2, `lanzador: sube ${alto.toFixed(1)} y sales a ${v.toFixed(1)}`);
}
console.log('OK: mundo (escenas, túneles, lanzadores y vía en las 7 etapas)');
