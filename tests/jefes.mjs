import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const fail = m => { console.error('FALLO jefes:', m); process.exit(1); };
const mk = (etapa, ids = ['johnny', 'gyro']) => { const track = new Track(STAGES[etapa]), rs = ids.map(i => new Racer(getRacer(i))), race = new Race(track, rs); race.state = 'carrera'; return { rs, race, track }; };
const P = { x: 0, z: 0 };
for (const [e, id] of [[1, 'sandman'], [2, 'blackmore'], [3, 'ringo']]) {
  const { rs, race, track } = mk(e); const j = race.jefe; if (!j || j.id !== id) fail('jefe de la etapa ' + e);
  // lejos: no se activa ni dispara
  rs[0].x = j.x + 500; rs[0].z = j.z; for (let i = 0; i < 300; i++) race.update(1 / 60, [{ acel: 0, giro: 0 }, { acel: 0, giro: 0 }]);
  if (j.estado !== 'espera' || race.stands.proyectiles.some(p => p.owner === j)) fail('dispara sin jugador cerca ' + id);
  // cerca: se activa y dispara
  rs[0].x = j.x + 30; rs[0].z = j.z; rs[0].t = Math.max(0, j.t - 0.01); rs[0].speed = 0;
  j.update(0.016); if (j.estado !== 'activo') fail('no se activa ' + id);
  j.timer = 0; j.update(0.016); j.cola.forEach(c => (c.t = 0)); j.update(0.016);
  if (!race.stands.proyectiles.some(p => p.owner === j)) fail('no dispara ' + id);
  // 3 daños (con invulnerabilidad de 0.6 s entre ellos) lo derrotan y crean parte extra
  const n0 = race.partes.length; for (let k = 0; k < 3; k++) { j.dañar(1); j.inv = 0; }
  if (j.estado !== 'derrotado' || race.partes.length !== n0 + 1 || rs[0].jefes !== 1) fail('derrota ' + id);
}
// los proyectiles del jefe aturden al jugador
{
  const { rs, race } = mk(2); const j = race.jefe; rs[0].x = j.x; rs[0].z = j.z + 20; rs[0].t = j.t - 0.01; j.update(0.016); j.timer = 0; j.update(0.016);
  for (let i = 0; i < 90 && !rs[0].fx.stun; i++) race.stands.update(1 / 60); if (!rs[0].fx.stun) fail('proyectil de jefe no aturde');
}
console.log('OK: jefes');
{ // S3: D4C en Nueva York
  const { rs, race } = mk(6); const j = race.jefe; if (!j || j.id !== 'd4c') fail('jefe de NY');
  race.dificultad = 'dificil'; rs[0].x = j.x + 30; rs[0].z = j.z; rs[0].t = Math.max(0, j.t - 0.01); rs[0].speed = 0; j.update(0.016);
  if (j.estado !== 'activo' || j.vida !== 8) fail('d4c vida difícil ' + j.vida);
  j.edad = 0; j.update(0.016); if (j.clones.length !== 3) fail('clones ' + j.clones.length);
  const v0 = j.vida; j.clones[0].x = rs[0].x; j.clones[0].z = rs[0].z; j.update(0.016); if (j.vida !== v0 || j.clones.length !== 2) fail('clon sin daño y desaparece al tocarlo');
  if (!race.stands.events.some(e => e.tipo === 'destello' && e.racer === j)) fail('clon tocado debe emitir destello (QA-19)');
  // intercambio solo dentro del cono de 25 u (c entre 7 y 9: sin recolocar ni cargar)
  j.edad = 7.5; j.avisoSwap = 0.01; rs[0].x = j.x + 10; rs[0].z = j.z; const jx = j.x; j.update(0.05); if (Math.abs(rs[0].x - jx) > 1) fail('no intercambia en el cono');
  j.edad = 7.5; j.avisoSwap = 0.01; rs[0].x = j.x + 100; const x2 = rs[0].x; j.update(0.05); if (rs[0].x !== x2) fail('intercambia fuera del cono');
  // la bandera bloqueada aturde y duplica el daño
  j.edad = 5.5; j.aturdido = 0; rs[0].x = j.x + 2; rs[0].z = j.z; rs[0].cb.bloqueo = true; j.update(0.016); if (!(j.aturdido > 0)) fail('bloqueo no aturde');
  j.inv = 0; const v1 = j.vida; j.dañar(1); if (v1 - j.vida !== 2) fail('daño x2 aturdido');
}
console.log('OK: jefe D4C');
// T8: Carrera de jefes
{
  const { ORDEN, estadoJefes, registrarTramo } = await import('../src/race/carreraJefes.js');
  const { STAGES } = await import('../src/data/stages.js');
  const f = m => { console.error('FALLO carrera de jefes:', m); process.exit(1); };
  if (ORDEN.length !== 4 || ORDEN.some(i => !STAGES[i].jefe)) f('4 etapas con jefe');
  let e = estadoJefes(null), r; for (let k = 0; k < 4; k++) { r = registrarTramo(e, 30 + k); e = r.estado; if (r.terminado !== (k === 3)) f('terminado solo al 4.º'); }
  if (r.total !== 126) f('total ' + r.total);
  if (estadoJefes({ tiempos: [1, -3, 'x', NaN, 5] }).i !== 2 || estadoJefes('x').i !== 0) f('estado corrupto');
  const { Race } = await import('../src/race/race.js'); const { Track } = await import('../src/race/track.js'); const { Racer } = await import('../src/race/racer.js'); const { getRacer } = await import('../src/data/racers.js');
  const st = STAGES[ORDEN[0]], race = new Race(new Track(st), [new Racer(getRacer('johnny'))]); race.finAlJefe = true;
  for (let i = 0; i < 400 && race.state !== 'carrera'; i++) race.update(1 / 30, [{ acel: 0, giro: 0 }]);
  race.jefe.estado = 'derrotado'; race.update(1 / 30, [{ acel: 0, giro: 0 }]);
  if (!race.racers[0].finished || race.state !== 'resultados') f('termina al derrotar al jefe');
  console.log('OK: carrera de jefes');
}
