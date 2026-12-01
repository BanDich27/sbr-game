// Simula una carrera con 11 corredores (jugador con IA simple): todos deben terminar sin atascarse.
import { PISTA_CAMINO } from './pistaCamino.mjs';
let seed = 424242; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // QA-157: semilla fija
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { DIFICULTADES } from '../src/data/dificultad.js';
const track = new Track(PISTA_CAMINO);
const rs = RACERS.map(d => new Racer(d)); rs.slice(1).forEach(initAi);
const race = new Race(track, rs);
const NO = { acel: 0, giro: 0, sprint: false };
for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) {
  const ins = rs.map((r, k) => race.state === 'cuenta' ? NO : (k ? aiInput(r, race, rs[0]) : { ...aiInput(Object.assign(r, { ai: r.ai || { carril: 0, carrilObj: 0, dif: 0.9, giro: 0 } }), race, rs[0]), stand: false }));
  race.update(1 / 60, ins);
  if (race.state === 'resultados' && rs[0].finished) { /* el jugador acabó: seguimos hasta que acaben los demás */ race.state = 'carrera'; }
}
const fin = rs.filter(r => r.finished).length;
if (fin < rs.length) { console.error('FALLO IA: terminaron', fin, 'de', rs.length); process.exit(1); }
console.log('OK: los', fin, 'corredores terminan la etapa 1');

// Regresión QA: entradas de la IA siempre en rango y sin NaN durante un tramo de carrera.
const track2 = new Track(PISTA_CAMINO);
const p = new Racer(RACERS[0]), ia = new Racer(RACERS[1]);
initAi(ia);
const race2 = new Race(track2, [p, ia]);
race2.state = 'carrera';
for (let i = 0; i < 60 * 20; i++) {
  const inp = aiInput(ia, race2, p);
  if (![0, 1].includes(inp.acel) || inp.giro < -1 || inp.giro > 1 || typeof inp.sprint !== 'boolean') { console.error('FALLO IA: entrada fuera de rango', inp); process.exit(1); }
  race2.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }, inp]);
  if (!Number.isFinite(ia.x) || !Number.isFinite(ia.z)) { console.error('FALLO IA: posición no finita'); process.exit(1); }
}
const [ritmoLo, ritmoHi] = DIFICULTADES.normal.ritmo; // rango de Normal (S8 lo ajustó a 0.84-0.91)
if (!(ia.ai.dif >= ritmoLo && ia.ai.dif <= ritmoHi)) { console.error('FALLO IA: dificultad fuera de rango'); process.exit(1); }
console.log('OK: entradas de IA en rango y posiciones finitas');

// A6: la IA (mezcla de camino y atajo) termina las 5 etapas en 60-260 s sin atascarse.
for (const st of STAGES) {
  const tr = new Track(st), r = new Racer(RACERS[1]); initAi(r, { dificultad: 'normal', etapa: st.id - 1 });
  const pj = new Racer(RACERS[0]), rc = new Race(tr, [pj, r]); rc.state = 'carrera';
  for (const ruta of ['camino', 'atajo']) {
    r.ai.ruta = ruta; Object.assign(r, { x: tr.pts[0].x + 3, z: 0, heading: 0, speed: 0, finished: false, hint: 0, stamina: 1 });
    let t = 0; rc.time = 0;
    for (; t < 300 && !r.finished; t += 1 / 60) { rc.update(1 / 60, [{ acel: 0, giro: 0, sprint: false }, aiInput(r, rc, pj)]); pj.finished = false; rc.state = 'carrera'; }
    if (!r.finished || t < 60 || t > 260) { console.error('FALLO IA etapa', st.id, ruta, t.toFixed(0), 's', r.finished); process.exit(1); }
    console.log('IA etapa', st.id, ruta, t.toFixed(0), 's');
  }
}
