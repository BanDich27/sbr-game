// V3: personalidades de la IA
import { STAGES } from '../src/data/stages.js'; import { PISTA_CAMINO } from './pistaCamino.mjs';
import { RACERS, getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { iaDe, IA } from '../src/data/ia.js';
const fail = m => { console.error('FALLO IA personalidad:', m); process.exit(1); };
for (const k of Object.keys(IA)) if (!RACERS.some(r => r.id === k)) fail('id desconocido en IA: ' + k);
if (Object.keys(iaDe('constructor')).length) fail('clave heredada');
// golpes en 60 s simulados con un rival pegado delante: Diego golpea más que Valentine (mismo número de intentos)
const golpes = id => { let n = 0; const tr = new Track(STAGES[0]), pj = new Racer(getRacer('johnny')), r = new Racer(getRacer(id)); initAi(r, { dificultad: 'normal', etapa: 0 });
  const race = new Race(tr, [pj, r]); race.state = 'carrera'; race.arena = true; // JS6: la IA solo golpea en la Arena
  for (let i = 0; i < 60 * 60; i++) { pj.x = r.x; pj.z = r.z + 3; pj.heading = 0; r.heading = 0; r.stamina = 1; if (aiInput(r, race, pj, 1 / 60).golpe) n++; }
  return n; };
let d = 0, v = 0; for (let k = 0; k < 5; k++) { d += golpes('diego'); v += golpes('valentine'); }
if (!(d > v * 1.5)) fail(`Diego (${d}) debe golpear bastante más que Valentine (${v})`);
// Sandman no esprinta al inicio; esprinta en el remate
{ const tr = new Track(STAGES[0]), pj = new Racer(getRacer('johnny')), r = new Racer(getRacer('sandman')); initAi(r, { dificultad: 'normal', etapa: 0 }); const race = new Race(tr, [pj, r]); race.state = 'carrera';
  r.stamina = 1; r.t = 0.2; if (aiInput(r, race, pj).sprint) fail('Sandman no esprinta al inicio'); { const L = r.ai.linea; let m = 0; for (let i = 12; i < L.n - 12; i++) if (Math.max(...L.k.slice(i, i + 12).map(Math.abs)) < Math.max(...L.k.slice(m, m + 12).map(Math.abs))) m = i; r.x = L.x[m]; r.z = L.z[m]; r.heading = r.dirMov = L.h[m]; r.speed = 22; } // en una recta de su línea
  r.t = 0.7; r.stamina = 1; if (!aiInput(r, race, pj).sprint) fail('Sandman remata'); }
console.log('OK: personalidades de la IA');
// QA-68: una IA sin progreso 3 s pasa a ruta camino
{ const tr = new Track(PISTA_CAMINO), pj = new Racer(getRacer('johnny')), r = new Racer(getRacer('gyro')); initAi(r, { dificultad: 'normal', etapa: 0 }); const race = new Race(tr, [pj, r]); race.state = 'carrera'; r.ai.ruta = 'atajo'; r.t = 0.5; r.speed = 5;
  for (let i = 0; i < 60 * 4; i++) { r.t = 0.5; r.speed = 5; aiInput(r, race, pj, 1 / 60); } if (r.ai.ruta !== 'camino') { console.error('FALLO QA-68: sigue en atajo'); process.exit(1); } console.log('OK: IA atascada vuelve al camino'); }
