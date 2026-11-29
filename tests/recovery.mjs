import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Recovery, recolocar } from '../src/race/recovery.js';
const fail = m => { console.error('FALLO recovery:', m); process.exit(1); };
const track = new Track(STAGES[0]), r = new Racer(getRacer('johnny')), rec = new Recovery();
r.x = track.pts[40].x; r.z = track.pts[40].z; r.t = 40 / 400; r.heading = 0; r.speed = 10;
// sentido contrario
const t = track.pts[41], p = track.pts[40]; r.heading = Math.atan2(p.x - t.x, p.z - t.z);
let m = null; for (let i = 0; i < 120; i++) m = rec.update(1 / 60, r, track);
if (!m || !m.includes('Sentido')) fail('sentido contrario: ' + m);
recolocar(r, track); if (r.speed !== 0) fail('no para');
rec.reset(); const cos = Math.sin(r.heading) * (t.x - p.x) + Math.cos(r.heading) * (t.z - p.z);
if (cos <= 0) fail('no mira a la pista');
if (rec.update(0.1, r, track) !== null) fail('mensaje espurio');
// fuera de pista
r.x += 60; for (let i = 0; i < 240; i++) m = rec.update(1 / 60, r, track);
if (!m || !m.includes('Fuera')) fail('fuera de pista: ' + m);
console.log('OK: recuperación');
