// Simula una carrera sin render: acelerando por la pista debe llegar a meta en 90-180 s.
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const track = new Track(STAGES[0]);
const r = new Racer(getRacer('johnny'));
const race = new Race(track, [r]);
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

// Cuenta atrás: sin arrancar no corre el tiempo; tras ~4 s pasa a 'carrera'.
const c = new Racer(getRacer('johnny'));
const cuenta = new Race(track, [c]);
for (let i = 0; i < 60 * 3; i++) cuenta.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }]);
if (cuenta.state !== 'cuenta' || cuenta.time !== 0) { console.error('FALLO cuenta atrás'); process.exit(1); }
for (let i = 0; i < 60 * 2; i++) cuenta.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }]);
if (cuenta.state !== 'carrera') { console.error('FALLO cuenta atrás: no arranca'); process.exit(1); }

// Posiciones y resultados con dos corredores (estado asignado a mano).
const a = new Racer(getRacer('johnny')), b = new Racer(getRacer('johnny'));
const pos = new Race(track, [a, b]);
a.t = 0.5; b.t = 0.3;
if (pos.position(a) !== 1 || pos.position(b) !== 2) { console.error('FALLO posiciones en curso'); process.exit(1); }
a.finished = true; a.time = 80; b.finished = true; b.time = 90;
if (pos.results()[0] !== a || pos.position(b) !== 2 || pos.position(a) !== 1) { console.error('FALLO resultados'); process.exit(1); }
console.log('OK: cuenta atrás, posiciones y resultados');
