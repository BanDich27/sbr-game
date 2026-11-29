// Simula una carrera con 11 corredores (jugador con IA simple): todos deben terminar sin atascarse.
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
const track = new Track(STAGES[0]);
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
