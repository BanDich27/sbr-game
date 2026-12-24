import { PISTA_DESIERTO } from './pistaCamino.mjs';
import * as THREE from 'three';
import { STAGES } from '../src/data/stages.js'; import { ETAPA_PRUEBA } from './etapaPrueba.mjs';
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
track = new Track(ETAPA_PRUEBA); const a = new Racer(getRacer('gyro')), b = new Racer(getRacer('johnny')); race = new Race(track, [a, b]); race.state = 'carrera';
const NO = { acel: 0, giro: 0, sprint: false };
for (let i = 0; i < 70; i++) race.update(1 / 60, [NO, NO]);
a.t = 0.1; b.t = 0.1;
for (let i = 0; i < 700; i++) race.update(1 / 60, [NO, NO]);
a.t = 0.55; race.update(1 / 60, [NO, NO]);
if (!race.hazards.hecho || a.t > 0.5) fail('Mandom no rebobina');
// Desprendimientos (F6a, etapa 2): 24 rocas dentro de la zona [0.55, 0.8], sobre el camino (a <= ancho/2 del eje)
track = new Track(PISTA_DESIERTO); race = new Race(track, [new Racer(getRacer('gyro'))]);
const [z0, z1] = PISTA_DESIERTO.zona, half = track.ancho / 2, P2 = new THREE.Vector3();
if (race.hazards.tipo !== 'desprendimientos') fail('etapa 2 sin desprendimientos');
if (race.hazards.drops.length !== 24) fail('desprendimientos: ' + race.hazards.drops.length + ' rocas (esperadas 24)');
for (const d of race.hazards.drops) {
  let best = Infinity, bt = -1;
  for (let t = z0 - 0.05; t <= z1 + 0.05; t += 0.001) { track.pointAt(t, P2); const dd = Math.hypot(P2.x - d.x, P2.z - d.z); if (dd < best) { best = dd; bt = t; } }
  if (best > half + 0.1) fail('roca fuera del camino (dist ' + best.toFixed(2) + ')');
  if (bt < z0 - 0.01 || bt > z1 + 0.01) fail('roca fuera de la zona (t ' + bt.toFixed(3) + ')');
}
console.log('OK: peligros');
{ // F6b: estampida (etapa 4) y carruajes (etapa 5)
  const NO2 = { acel: 0, giro: 0, sprint: false };
  let tr = new Track(STAGES[3]), c = new Racer(getRacer('gyro')), rc = new Race(tr, [c]); rc.state = 'carrera';
  c.t = 0.45; rc.update(1 / 60, [NO2]);
  if (rc.hazards.moviles.length < 8) fail('estampida sin bisontes');
  const b = rc.hazards.moviles[0]; c.x = b.x; c.z = b.z; c.y = 0; rc.update(1 / 60, [NO2]); rc.update(1 / 60, [NO2]);
  if (!c.fx.stun) fail('bisonte no aturde');
  const c2 = new Racer(getRacer('gyro')); rc = new Race(tr, [c2]); rc.state = 'carrera'; c2.t = 0.45; rc.update(1 / 60, [NO2]);
  const b2 = rc.hazards.moviles[0]; c2.x = b2.x; c2.z = b2.z; c2.y = 1; rc.update(1 / 60, [NO2]); rc.update(1 / 60, [NO2]); if (c2.fx.stun) fail('salto no esquiva bisonte');
  tr = new Track(STAGES[6]); rc = new Race(tr, [new Racer(getRacer('gyro'))]); rc.state = 'carrera';
  const k = rc.hazards.moviles; if (k.length < 4) fail('sin carruajes'); const x0 = k[0].tc; for (let i = 0; i < 600; i++) rc.update(1 / 60, [NO2]);
  if (!(k[0].tc < x0) && !(k[0].tc > x0)) fail('carruaje inmóvil');
}
console.log('OK: F6b estampida y carruajes');
{ // S5: tren de vapor en las Llanuras
  const NO3 = { acel: 0, giro: 0, sprint: false };
  const tr = new Track(STAGES[3]), c = new Racer(getRacer('gyro')), rc = new Race(tr, [c]); rc.state = 'carrera'; c.t = 0.2;
  for (let i = 0; i < 60 * 3.2; i++) { c.t = 0.2; rc.update(1 / 60, [NO3]); }
  if (rc.hazards.aviso !== 'tren' || rc.hazards.nAvisos < 1) fail('sin aviso de tren');
  for (let i = 0; i < 30; i++) rc.update(1 / 60, [NO3]);
  const v = rc.hazards.moviles.filter(m => m.tipo === 'vagon'); if (v.length !== 6) fail('vagones ' + v.length);
  c.x = v[2].x; c.z = v[2].z; c.y = 0; rc.update(1 / 60, [NO3]); rc.update(1 / 60, [NO3]); if (!c.fx.stun) fail('vagón no aturde');
}
console.log('OK: tren de vapor');
{ const { derivaViento } = await import('../src/race/hazards.js'); if (derivaViento(1, true, false) !== 0.15 || derivaViento(1, true, true) !== 0 || derivaViento(1, false, false) !== 0) { console.error('FALLO viento'); process.exit(1); } console.log('OK: deriva del viento'); }
