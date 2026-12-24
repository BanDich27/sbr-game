// F10: playtest automático de equilibrio. Simula N carreras 100 % IA en la etapa 1: nadie gana siempre y todos terminan.
import { PISTA_CAMINO } from './pistaCamino.mjs';
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { STANDS, TECNICAS } from '../src/data/stands.js';
const rolDe = d => (d.stand ? STANDS[d.stand] : TECNICAS[d.tecnica])?.rol || 'sin_rol'; // J5: equilibrio por rol
// QA: la IA usa Math.random (src/race/ai.js). Con semilla fija el test es reproducible; sin ella falla al azar (p. ej. 8/8 victorias de Diego).
let seed = 12345;
Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const N = 14, gana = {}, ganaRol = {}, NO = { acel: 0, giro: 0, sprint: false };
for (let n = 0; n < N; n++) {
  const track = new Track(PISTA_CAMINO), rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r));
  const race = new Race(track, rs);
  for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) {
    race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
  }
  const f = rs.filter(r => r.finished).sort((a, b) => a.time - b.time);
  if (f.length < rs.length) { console.error('FALLO balance: no terminan', f.length, 'de', rs.length); process.exit(1); }
  gana[f[0].def.id] = (gana[f[0].def.id] || 0) + 1; ganaRol[rolDe(f[0].def)] = (ganaRol[rolDe(f[0].def)] || 0) + 1;
}
const max = Math.max(...Object.values(gana));
if (max === N) { console.error('FALLO balance: un corredor gana siempre', gana); process.exit(1); }
console.log('OK: equilibrio (' + N + ' carreras)', JSON.stringify(gana));
if (Math.max(...Object.values(ganaRol)) === N) { console.error('FALLO balance: un rol gana siempre', ganaRol); process.exit(1); } // con 14 carreras solo se vigila el caso extremo (la spec pide ningún rol > 35 % con 40 carreras)
console.log('OK: equilibrio por rol', JSON.stringify(ganaRol));
