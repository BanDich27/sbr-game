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

// B3: salto gasta resistencia, aterriza y evita un obstáculo bajo.
{
  const { Race } = await import('../src/race/race.js');
  const { Rejilla } = await import('../src/race/obstacles.js');
  const mk = salto => {
    const r = new Racer(getRacer('johnny')), race = new Race(tr, [r]); race.state = 'carrera';
    race.obstaculos = [{ tipo: 'tronco', x: 0, z: 60, r: 1, bajo: true }]; race.rejilla = new Rejilla(race.obstaculos);
    r.x = 0; r.z = 56; r.heading = 0; r.speed = 14; r.stamina = 1; let saltado = false, tropezo = false;
    for (let i = 0; i < 90; i++) {
      race.update(1 / 60, [{ acel: 1, giro: 0, sprint: false, salto: salto && !saltado && (saltado = true) }]);
      if (r.tropiezo > 0) tropezo = true;
    }
    return { r, tropezo };
  };
  const a = mk(true), b = mk(false);
  if (a.r.y !== 0 || a.tropezo) { console.error('FALLO salto: no evita el tronco', a.r.y, a.tropezo); process.exit(1); }
  if (!b.tropezo) { console.error('FALLO: sin salto debería tropezar'); process.exit(1); }
  if (!(a.r.stamina < 1)) { console.error('FALLO salto no gasta resistencia'); process.exit(1); }
  console.log('OK: salto');
}
