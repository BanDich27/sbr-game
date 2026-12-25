import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const fail = m => { console.error('FALLO jefes:', m); process.exit(1); };
const mk = (etapa, ids = ['johnny', 'gyro']) => { const track = new Track(STAGES[etapa]), rs = ids.map(i => new Racer(getRacer(i))), race = new Race(track, rs); race.state = 'carrera'; return { rs, race, track }; };
// El jugador galopa en línea por el mapa y el jefe tiene que aparecer, ir delante, atacar, cansarse y poder recibir.
const corre = (e, seg, cada, rival = []) => { const k = mk(e, ['johnny', ...rival]), { rs, race, track } = k, L = track.stage.largo, p = rs[0]; race.rejilla = null; p.piedad = true; p.x = 0; p.z = (track.stage.jefeT ?? 0.5) * L - 60;
  for (let i = 0; i < seg * 60; i++) { const dt = 1 / 60; p.speed = 24; p.heading = p.dirMov = Math.sin(i / 200) * 0.3; const nx = p.x + Math.sin(p.heading) * 24 * dt, nz = p.z + 24 * dt; p.x = nx; p.z = nz; if (p.z > L - 90) break; p.t = Math.min(0.9, p.z / L); race.time = i * dt; race.stands.update(dt); race.jefe.update(dt); if (cada?.(race.jefe, p, i, race) === false) break; } return k; };
for (const [e, id] of [[1, 'sandman'], [2, 'blackmore'], [3, 'ringo'], [6, 'd4c']]) {
  if (mk(e).race.jefe.id !== id) fail('jefe de la etapa ' + e);
  let cerca = 0, lejos = 0, muro = 0, can = 0, n = 0, ataca = 0, min = 99;
  corre(e, 30, (j, p, i, race) => { if (j.estado !== 'activo') return; n++; const d = Math.hypot(j.x - p.x, j.z - p.z); if (d < 45) cerca++; if (d > 90) lejos++; min = Math.min(min, d); if (j.y < 0.1 && race.track.relieve.muro(j.x, j.z)) muro++; if (j.cansado()) can++; if (race.stands.proyectiles.some(q => q.owner === j) || j.marcas.length || j.clones.length) ataca++; if (Number.isNaN(j.x + j.z + j.heading)) fail(id + ' NaN'); });
  if (n < 700) fail(id + ' dura poco: ' + n); if (cerca / n < 0.85) fail(`${id} se queda lejos (${cerca}/${n})`); if (muro > n * 0.02) fail(`${id} dentro de muros ${muro}/${n}`); if (!can) fail(id + ' nunca se cansa'); if (ataca < 60) fail(id + ' no ataca'); if (min > 14) fail(id + ' nunca se pone a tiro: ' + min);
  console.log(`OK jefe ${id}: a ${min.toFixed(1)} u como poco, ataca el ${Math.round(100 * ataca / n)} % del tiempo`);
}
{ // se le vence embistiendo con turbo y con poderes; da premio y parte extra
  let k = corre(1, 30, (j, p) => { if (j.estado === 'activo' && Math.hypot(j.x - p.x, j.z - p.z) < 16 && !j.inv) { j.salto = null; j.y = 0; j.x = p.x; j.z = p.z + 2; p.turbo = { v: 0.3, t: 1, dur: 1, nivel: 2 }; } else p.turbo = null; return j.estado !== 'derrotado'; }); if (k.race.jefe.estado !== 'derrotado' || k.rs[0].jefes !== 1 || !k.race.partes.some(q => q.extra)) fail('embestir no lo vence');
  for (const quien of ['johnny', 'gyro', 'diego', 'mountain_tim', 'sandman', 'wekapipo', 'magent', 'norisuke', 'valentine', 'pocoloco', 'hot_pants']) { const { rs, race } = mk(1, [quien]), p = rs[0]; race.rejilla = null; p.piedad = true; p.x = 0; p.z = 700; p.speed = 24; p.heading = p.dirMov = 0; race.jefe.empieza(p); const v0 = race.jefe.vida; let conTurbo = false; race.jefe.salto = null; race.jefe.y = 0; race.jefe.x = 0; race.jefe.z = p.z + 7; for (let i = 0; i < 1100; i++) { race.time = i / 60; if (i % 180 === 0) { p.st.cd = 0; p.st.cds = [0, 0, 0]; p.spin = 1; p.stamina = 1; race.stands.activar(p, [0, 2, 3][(i / 180) % 3]); } race.stands.update(1 / 60); if (p.turbo) conTurbo = true; race.jefe.x = p.x; race.jefe.z = p.z + 6; race.jefe.inv = Math.max(0, race.jefe.inv - 1 / 60); } if (!(race.jefe.vida < v0 || conTurbo)) fail('los poderes de ' + quien + ' no le hacen nada'); }
  console.log('OK: se vence con turbo y con los poderes de los 11');
}
{ // en el campeonato se retira solo; en la Carrera de jefes no
  let k = corre(2, 45); if (k.race.jefe.estado !== 'superado') fail('no se retira: ' + k.race.jefe.estado); const { rs, race } = mk(2); race.finAlJefe = true; rs[0].z = 95; race.jefe.update(1 / 60); if (race.jefe.estado !== 'activo') fail('en la Carrera de jefes sale nada más empezar'); race.jefe.tFin = 0; race.jefe.update(1 / 60); if (race.jefe.estado !== 'activo') fail('se escapa en la Carrera de jefes');
}
console.log('OK: jefes');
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
