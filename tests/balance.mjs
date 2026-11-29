// F10: playtest automático de equilibrio. Simula N carreras 100 % IA en la etapa 1: nadie gana siempre y todos terminan.
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
const N = 8, gana = {}, NO = { acel: 0, giro: 0, sprint: false };
for (let n = 0; n < N; n++) {
  const track = new Track(STAGES[0]), rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r));
  const race = new Race(track, rs);
  for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) {
    race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
  }
  const f = rs.filter(r => r.finished).sort((a, b) => a.time - b.time);
  if (f.length < rs.length) { console.error('FALLO balance: no terminan', f.length, 'de', rs.length); process.exit(1); }
  gana[f[0].def.id] = (gana[f[0].def.id] || 0) + 1;
}
const max = Math.max(...Object.values(gana));
if (max === N) { console.error('FALLO balance: un corredor gana siempre', gana); process.exit(1); }
console.log('OK: equilibrio (' + N + ' carreras)', JSON.stringify(gana));
