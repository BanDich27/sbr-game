import { PISTA_CAMINO } from './pistaCamino.mjs';
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer, giroEfectivo } from '../src/race/racer.js';
if (!(giroEfectivo(2, 5, 20) > giroEfectivo(2, 15, 20) && giroEfectivo(2, 15, 20) > giroEfectivo(2, 28, 20))) { console.error('FALLO giroEfectivo'); process.exit(1); }
const tr = new Track(PISTA_CAMINO), r = new Racer(getRacer('johnny'));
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
    r.x = 0; r.z = 56; r.heading = 0; r.speed = 14; r.stamina = 1; let saltado = false, tropezo = false; r.stMin = 1;
    for (let i = 0; i < 90; i++) {
      race.update(1 / 60, [{ acel: 1, giro: 0, sprint: false, salto: salto && !saltado && (saltado = true) }]);
      if (r.tropiezo > 0) tropezo = true; r.stMin = Math.min(r.stMin, r.stamina);
    }
    return { r, tropezo };
  };
  const a = mk(true), b = mk(false);
  if (a.r.y !== 0 || a.tropezo) { console.error('FALLO salto: no evita el tronco', a.r.y, a.tropezo); process.exit(1); }
  if (!b.tropezo) { console.error('FALLO: sin salto debería tropezar'); process.exit(1); }
  if (!(a.r.stMin < 0.99)) { console.error('FALLO salto no gasta resistencia'); process.exit(1); }
  console.log('OK: salto');
}

// A3: los límites del mundo frenan y no se pueden cruzar.
{
  const r2 = new Racer(getRacer('johnny')), L = tr.limites;
  r2.x = L.xMin + 1; r2.z = tr.pts[0].z; r2.heading = -Math.PI / 2; r2.speed = 20; r2.dirMov = r2.heading;
  for (let i = 0; i < 120; i++) r2.update(1 / 60, { acel: 1, giro: 0, sprint: false }, tr);
  if (r2.x < L.xMin || r2.speed > 12) { console.error('FALLO límites del mundo', r2.x, r2.speed); process.exit(1); }
  console.log('OK: límites del mundo');
}

// B4: dosificar el sprint gana a esprintar siempre (etapa 1).
{
  const { Race } = await import('../src/race/race.js');
  const correr = dosis => {
    const r = new Racer(getRacer('johnny')), race = new Race(tr, [r]);
    for (let i = 0; i < 60 * 400 && race.state !== 'resultados'; i++) {
      const q = tr.pts[Math.min(400, r.hint + 6)];
      let d = Math.atan2(q.x - r.x, q.z - r.z) - r.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      race.update(1 / 60, [{ acel: 1, giro: Math.max(-1, Math.min(1, d * 3)), sprint: dosis ? (i % 600 < 200) : true }]);
    }
    return race.time;
  };
  const tDos = correr(true), tSiempre = correr(false);
  if (!(tDos < tSiempre)) { console.error('FALLO B4: dosificar debe ganar', tDos, tSiempre); process.exit(1); }
  console.log('OK: dosificar el sprint gana', tDos.toFixed(1), tSiempre.toFixed(1));
}

// F3: rebufo y roce.
{
  const { Race } = await import('../src/race/race.js');
  const { Rejilla } = await import('../src/race/obstacles.js');
  const a = new Racer(getRacer('johnny')), b = new Racer(getRacer('gyro')), race = new Race(tr, [a, b]); race.state = 'carrera';
  a.x = 0; a.z = 0; a.heading = 0; a.speed = 15; b.x = 0; b.z = 5; b.heading = 0; b.speed = 15;
  race.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }, { acel: 1, giro: 0, sprint: false }]);
  if (!a.draft || a.fx.rebufo < 1.08 || b.draft) { console.error('FALLO rebufo', a.draft, a.fx.rebufo); process.exit(1); }
  race.obstaculos = [{ tipo: 'roca', x: 3.2, z: 0, r: 1, bajo: false }]; race.rejilla = new Rejilla(race.obstaculos);
  a.x = 0; a.z = 0; a.stamina = 0.5; race.colisionObstaculos(1 / 60);
  if (!(a.stamina > 0.54)) { console.error('FALLO roce', a.stamina); process.exit(1); }
  console.log('OK: rebufo y roce');
}

// H5 (QA): mejoras del establo en Racer.
{
  const base = new Racer(getRacer('johnny')), mejor = new Racer(getRacer('johnny'));
  mejor.mods.vel = 1.1;
  if (Math.abs(mejor.maxSpeed(false) / base.maxSpeed(false) - 1.1) > 1e-9) { console.error('FALLO mods.vel', mejor.maxSpeed(false), base.maxSpeed(false)); process.exit(1); }
  const saltos = new Racer(getRacer('johnny')), alto = new Racer(getRacer('johnny'));
  alto.mods.salto = 9;
  saltos.update(1 / 60, { acel: 0, giro: 0, sprint: false, salto: true }, tr);
  alto.update(1 / 60, { acel: 0, giro: 0, sprint: false, salto: true }, tr);
  if (Math.abs(saltos.vy - (7 - 20 / 60)) > 0.05 || Math.abs(alto.vy - (9 - 20 / 60)) > 0.05) { console.error('FALLO mods.salto', saltos.vy, alto.vy); process.exit(1); }
  console.log('OK: mods de establo (velocidad y salto)');
}
