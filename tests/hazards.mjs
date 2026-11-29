import * as THREE from 'three';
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
// Desprendimientos (F6a, etapa 2): 24 rocas dentro de la zona [0.55, 0.8], sobre el camino (a <= ancho/2 del eje)
track = new Track(STAGES[1]); race = new Race(track, [new Racer(getRacer('gyro'))]);
const [z0, z1] = STAGES[1].zona, half = track.ancho / 2, P2 = new THREE.Vector3();
if (race.hazards.tipo !== 'desprendimientos') fail('etapa 2 sin desprendimientos');
if (race.hazards.drops.length !== 24) fail('desprendimientos: ' + race.hazards.drops.length + ' rocas (esperadas 24)');
for (const d of race.hazards.drops) {
  let best = Infinity, bt = -1;
  for (let t = z0 - 0.05; t <= z1 + 0.05; t += 0.001) { track.pointAt(t, P2); const dd = Math.hypot(P2.x - d.x, P2.z - d.z); if (dd < best) { best = dd; bt = t; } }
  if (best > half + 0.1) fail('roca fuera del camino (dist ' + best.toFixed(2) + ')');
  if (bt < z0 - 0.01 || bt > z1 + 0.01) fail('roca fuera de la zona (t ' + bt.toFixed(3) + ')');
}
console.log('OK: peligros');
