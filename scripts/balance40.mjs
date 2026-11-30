// QA-118: equilibrio por rol con 40 carreras 100 % IA (semilla fija), etapa 1. Uso: node scripts/balance40.mjs [N]. Tarda ~1,5 min; no va en `npm test`.
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js'; import { STANDS, TECNICAS } from '../src/data/stands.js';
let seed = 20261130; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const N = +process.argv[2] || 40, rolDe = d => (d.stand ? STANDS[d.stand] : TECNICAS[d.tecnica])?.rol || 'sin_rol', NO = { acel: 0, giro: 0, sprint: false }, gana = {}, ganaRol = {}, nRol = {};
for (const d of RACERS) nRol[rolDe(d)] = (nRol[rolDe(d)] || 0) + 1;
for (let n = 0; n < N; n++) {
  const track = new Track(STAGES[0]), rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r)); const race = new Race(track, rs);
  for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) { race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0]))); if (race.state === 'resultados') race.state = 'carrera'; }
  const f = rs.filter(r => r.finished).sort((a, b) => a.time - b.time)[0]; if (!f) continue; gana[f.def.id] = (gana[f.def.id] || 0) + 1; ganaRol[rolDe(f.def)] = (ganaRol[rolDe(f.def)] || 0) + 1;
}
console.log('victorias por corredor', JSON.stringify(gana)); console.log('victorias por rol (corredores del rol entre paréntesis)');
for (const k of Object.keys(nRol)) console.log(' ', k.padEnd(10), String(ganaRol[k] || 0).padStart(3), `(${Math.round(100 * (ganaRol[k] || 0) / N)} %, ${nRol[k]} corredores)`);
