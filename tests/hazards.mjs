import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const fail = m => { console.error('FALLO hazards:', m); process.exit(1); };
// Catch the Rainbow: tocar una gota frena
let track = new Track(STAGES[2]), r = new Racer(getRacer('gyro')), race = new Race(track, [r]); race.state = 'carrera';
const d = race.hazards.drops[0]; if (!d) fail('sin gotas');
r.x = d.x; r.z = d.z; race.update(1 / 60, [{ acel: 0, giro: 0, sprint: false }]); race.update(1 / 60, [{ acel: 0, giro: 0, sprint: false }]);
if (r.fx.speedMult !== 0.5) fail('gota no frena');
// Mandom: rebobina una vez
track = new Track(STAGES[3]); const a = new Racer(getRacer('gyro')), b = new Racer(getRacer('johnny')); race = new Race(track, [a, b]); race.state = 'carrera';
const NO = { acel: 0, giro: 0, sprint: false };
for (let i = 0; i < 70; i++) race.update(1 / 60, [NO, NO]);
a.t = 0.1; b.t = 0.1;
for (let i = 0; i < 700; i++) race.update(1 / 60, [NO, NO]);
a.t = 0.55; race.update(1 / 60, [NO, NO]);
if (!race.hazards.hecho || a.t > 0.5) fail('Mandom no rebobina');
console.log('OK: peligros');
