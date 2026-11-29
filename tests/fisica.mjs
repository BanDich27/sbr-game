import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer, giroEfectivo } from '../src/race/racer.js';
if (!(giroEfectivo(2, 5, 20) > giroEfectivo(2, 15, 20) && giroEfectivo(2, 15, 20) > giroEfectivo(2, 28, 20))) { console.error('FALLO giroEfectivo'); process.exit(1); }
const tr = new Track(STAGES[0]), r = new Racer(getRacer('johnny'));
r.x = tr.pts[0].x; r.z = 0; r.speed = r.maxSpeed(false) * 0.95; r.dirMov = r.heading = 0;
const v0 = r.speed;
for (let i = 0; i < 60; i++) r.update(1 / 60, { acel: 1, giro: 1, sprint: false }, tr);
if (!(r.speed < v0) || !r.derrape) { console.error('FALLO derrape', v0, r.speed, r.derrape); process.exit(1); }
console.log('OK: física de giro y derrape');
