import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { generarObstaculos, Rejilla } from '../src/race/obstacles.js';
const fail = m => { console.error('FALLO obstáculos:', m); process.exit(1); };
for (const st of STAGES) {
  const tr = new Track(st), a = generarObstaculos(st, tr), b = generarObstaculos(st, tr);
  if (!a.length || JSON.stringify(a) !== JSON.stringify(b)) fail('no determinista ' + st.id);
  for (const o of a) {
    if (Math.hypot(o.x - tr.pts[0].x, o.z - tr.pts[0].z) < 40) fail('obstáculo en parrilla');
    if (Math.hypot(o.x - tr.meta.x, o.z - tr.meta.z) < tr.radioMeta) fail('obstáculo en meta');
  }
}
const st = STAGES[0], tr = new Track(st), r = new Racer(getRacer('johnny')), race = new Race(tr, [r]);
race.state = 'carrera'; race.obstaculos = [{ tipo: 'roca', x: 0, z: 50, r: 1.5, bajo: false }]; race.rejilla = new Rejilla(race.obstaculos);
r.x = 0; r.z = 48; r.heading = 0; r.speed = 15;
race.colisionObstaculos(1 / 60);
if (!(r.speed < 7) || !(r.tropiezo > 0)) fail('no tropieza a velocidad ' + r.speed);
console.log('OK: obstáculos');
