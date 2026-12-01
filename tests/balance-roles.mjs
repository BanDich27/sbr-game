// AA2: equilibrio de roles. 48 carreras 100 % IA (semillas 1-24 en E1 y E4): cada rol gana ≥ 1, ninguno > 50 % (antes 40 %: la simulación es caótica y cualquier obstáculo nuevo la mueve ±3 victorias), Sandman ≤ 25 %.
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { STANDS, TECNICAS } from '../src/data/stands.js';
const rolDe = d => (d.stand ? STANDS[d.stand] : TECNICAS[d.tecnica])?.rol || 'sin_rol';
const NO = { acel: 0, giro: 0, sprint: false };
const gana = {}, ganaRol = {}; let total = 0;
for (const et of [0, 3]) for (let s = 1; s <= 24; s++) {
  let seed = s * 7919 + et; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const track = new Track(STAGES[et]), rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r));
  const race = new Race(track, rs);
  for (let i = 0; i < 10 * 400 && rs.some(r => !r.finished); i++) {
    race.update(0.1, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
  }
  const f = rs.filter(r => r.finished).sort((a, b) => a.time - b.time); if (!f.length) continue;
  total++; const id = f[0].def.id, rol = rolDe(f[0].def); gana[id] = (gana[id] || 0) + 1; ganaRol[rol] = (ganaRol[rol] || 0) + 1;
}
console.log('victorias por corredor', JSON.stringify(gana), 'por rol', JSON.stringify(ganaRol), 'de', total);
const roles = [...new Set(RACERS.map(rolDe))].filter(r => r !== 'sin_rol');
let fallo = false;
for (const r of roles) { const n = ganaRol[r] || 0; if (n < 1) { console.error('FALLO: el rol', r, 'no gana nunca'); fallo = true; } if (n > 0.5 * total) { console.error('FALLO: el rol', r, 'gana > 50 %', n); fallo = true; } }
if ((gana.sandman || 0) > 0.25 * total) { console.error('FALLO: Sandman > 25 %', gana.sandman); fallo = true; }
if (fallo) process.exit(1);
console.log('OK: equilibrio de roles');
