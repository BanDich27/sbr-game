// MC9/N4a2: la IA no se queda atrapada entre obstáculos en ninguna semilla (antes: pocoloco atrapado entre rocas grandes junto a un puente en E1).
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js';
const fail = m => { console.error('FALLO ia-semillas:', m); process.exit(1); };
const NO = { acel: 0, giro: 0, sprint: false };
for (const et of [1, 2, 4, 5]) for (let s = 1; s <= 4; s++) { let seed = s * 1009; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const st = { ...STAGES.find(x => x.id === et), relieveFisico: true }, track = new Track(st), rs = RACERS.slice(0, 11).map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: 'normal', etapa: et - 1 })); const race = new Race(track, rs);
  for (let i = 0; i < 60 * 400 && rs.some(r => !r.finished); i++) { race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0]))); if (race.state === 'resultados') race.state = 'carrera'; }
  const mal = rs.filter(r => !r.finished || r.time > 240); if (mal.length) fail('etapa ' + et + ' semilla ' + s + ': ' + mal.map(r => r.def.id + '@' + r.x.toFixed(0) + ',' + r.z.toFixed(0) + ' t=' + r.time.toFixed(0)).join(' ')); }
console.log('OK: la IA termina en E1/E2/E4/E5 con 4 semillas (11 corredores, ≤ 240 s)');
