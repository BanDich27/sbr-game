// Todas las etapas de STAGES: longitud razonable y carrera simulada que termina en 60-200 s.
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
for (const st of STAGES) {
  const track = new Track(st);
  if (track.length < 1700 || track.length > 2600) { console.error('FALLO longitud etapa', st.id, track.length); process.exit(1); }
  const r = new Racer(getRacer('johnny')), race = new Race(track, [r]);
  for (let i = 0; i < 60 * 300 && race.state !== 'resultados'; i++) {
    const q = track.pts[Math.min(400, r.hint + 6)];
    let d = Math.atan2(q.x - r.x, q.z - r.z) - r.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
    race.update(1 / 60, [{ acel: 1, giro: Math.max(-1, Math.min(1, d * 3)), sprint: i % 600 < 200 }]);
  }
  if (race.state !== 'resultados' || race.time < 60 || race.time > 200) { console.error('FALLO etapa', st.id, race.state, race.time); process.exit(1); }
  console.log('etapa', st.id, race.time.toFixed(1), 's');
}
console.log(`OK: ${STAGES.length} etapas`);
