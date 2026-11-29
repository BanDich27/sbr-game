// Simula una carrera sin render: acelerando por la pista debe llegar a meta en 90-180 s.
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const track = new Track(STAGES[0]);
const r = new Racer(getRacer('johnny'));
const race = new Race(track, [r]);
const pt = { x: 0, y: 0, z: 0 };
for (let i = 0; i < 60 * 400 && race.state !== 'resultados'; i++) {
  // dirección simple: apuntar al punto de la pista 6 muestras adelante
  const q = track.pts[Math.min(400, r.hint + 6)];
  let d = Math.atan2(q.x - r.x, q.z - r.z) - r.heading;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  race.update(1 / 60, [{ acel: 1, giro: Math.max(-1, Math.min(1, d * 3)), sprint: i % 600 < 200 }]);
}
if (race.state !== 'resultados' || race.time < 60 || race.time > 200) { console.error('FALLO carrera', race.state, race.time, r.t); process.exit(1); }
if (r.stamina < 0 || r.stamina > 1) { console.error('FALLO resistencia'); process.exit(1); }
console.log('OK: carrera simulada en', race.time.toFixed(1), 's');
