// Simula una carrera sin render: acelerando por la pista debe llegar a meta en 90-180 s.
import { PISTA_CAMINO } from './pistaCamino.mjs';
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const track = new Track(PISTA_CAMINO);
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

// Regresiones QA: forma de Racer/Track, límites de velocidad y resistencia, colisiones y orden de resultados.
const q1 = new Racer(getRacer('johnny'));
if (q1.sprinting !== false || q1.offTrack !== false || q1.finished !== false) { console.error('FALLO forma de Racer'); process.exit(1); }
if (track._tan !== undefined || track.pts.length !== 401) { console.error('FALLO forma de Track'); process.exit(1); }
if (!(q1.maxSpeed(true) > q1.maxSpeed(false))) { console.error('FALLO sprint no aumenta velocidad'); process.exit(1); }
const q2 = new Racer(getRacer('johnny')); q2.exhausted = true;
if (!(q2.maxSpeed(false) < q1.maxSpeed(false))) { console.error('FALLO cansancio no reduce velocidad'); process.exit(1); }
const q3 = new Racer(getRacer('johnny')); q3.stamina = 0.01;
let agotado = false; for (let i = 0; i < 600; i++) { q3.update(1 / 60, { acel: 1, giro: 0, sprint: true }, track); agotado ||= q3.exhausted; }
if (q3.stamina < 0 || q3.stamina > 1 || !agotado) { console.error('FALLO resistencia al agotarse'); process.exit(1); }
const ca = new Racer(getRacer('johnny')), cb = new Racer(getRacer('johnny'));
const colision = new Race(track, [ca, cb]);
ca.x = 0; ca.z = 0; cb.x = 0.5; cb.z = 0;
colision.collide();
if (Math.hypot(cb.x - ca.x, cb.z - ca.z) < 2.39) { console.error('FALLO colisión: no separa'); process.exit(1); }
const x1 = new Racer(getRacer('johnny')), x2 = new Racer(getRacer('johnny')), x3 = new Racer(getRacer('johnny'));
const orden = new Race(track, [x1, x2, x3]);
x1.finished = true; x1.time = 95; x2.t = 0.8; x3.t = 0.9;
const ord = orden.results();
if (ord[0] !== x1 || ord[1] !== x3 || ord[2] !== x2) { console.error('FALLO orden de resultados'); process.exit(1); }
const { fmt } = await import('../src/race/race.js');
if (fmt(75.5) !== '1:15.5' || fmt(5) !== '0:05.0') { console.error('FALLO formato de tiempo', fmt(75.5), fmt(5)); process.exit(1); }
console.log('OK: regresiones de Racer, Track, colisiones, resultados y formato');

// Parrilla: 11 corredores en posiciones distintas y el jugador (índice 0) en la fila trasera.
{
  const rs = Array.from({ length: 11 }, () => new Racer(getRacer('johnny')));
  new Race(track, rs);
  const posiciones = new Set(rs.map(x => x.x.toFixed(2) + ',' + x.z.toFixed(2)));
  if (posiciones.size !== rs.length) { console.error('FALLO parrilla: posiciones repetidas'); process.exit(1); }
  if (rs[0].z !== Math.min(...rs.map(x => x.z))) { console.error('FALLO parrilla: el jugador no va al fondo'); process.exit(1); }
  console.log('OK: parrilla sin solapes y jugador al fondo');
}

// A1: progreso por distancia restante; un atajo fuera del camino da t coherente y la meta termina.
{
  const tr = new Track({ ...STAGES[0], abierto: false }), rr = new Racer(getRacer('johnny')), rc = new Race(tr, [rr]);
  const p = tr.pts[200]; rr.x = p.x + 30; rr.z = p.z; rr.hint = 200; rc.state = 'carrera';
  rr.update(1 / 60, { acel: 0, giro: 0, sprint: false }, tr);
  if (Math.abs(rr.t - 0.5) > 0.1 || !(rr.restante > 0)) { console.error('FALLO progreso en atajo', rr.t); process.exit(1); }
  rr.x = tr.meta.x; rr.z = tr.meta.z; rr.hint = 400;
  rc.update(1 / 60, [{ acel: 0, giro: 0, sprint: false }]);
  if (!rr.finished) { console.error('FALLO meta por radio'); process.exit(1); }
  console.log('OK: progreso por distancia restante');
}

// QA (A1): la distancia restante desde un punto del centro coincide con el arco que queda hasta meta.
const tp = new Track(PISTA_CAMINO);
for (const i of [0, 50, 200, 399, 400]) {
  const p = tp.pts[i], rest = tp.restante(p.x, p.z, i, true).restante, esperado = tp.acum[400] - tp.acum[i];
  if (Math.abs(rest - esperado) > 0.5) { console.error('FALLO distancia restante en muestra', i, rest, esperado); process.exit(1); }
}
if (!(tp.radioMeta > 0) || tp.meta !== tp.pts[400]) { console.error('FALLO meta/radio'); process.exit(1); }
console.log('OK: distancia restante y meta de Track');
