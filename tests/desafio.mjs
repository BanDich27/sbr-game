import { desafioDe, cumple, fechaHoy } from '../src/desafio.js';
import { PERFIL_VACIO, aplicarRecompensa } from '../src/perfil.js';
const fail = m => { console.error('FALLO desafío:', m); process.exit(1); };
const a = desafioDe(20261129, 'johnny'), b = desafioDe(20261129, 'johnny');
if (JSON.stringify(a) !== JSON.stringify(b)) fail('no determinista');
if (a.rivales.length !== 4 || a.rivales.includes('johnny') || a.rivales[0] !== a.nemesis || a.etapa < 0 || a.etapa >= 7) fail('forma ' + JSON.stringify(a));
let distintos = 0; for (let d = 1; d <= 30; d++) if (desafioDe(20260100 + d, 'johnny').etapa !== a.etapa) distintos++; if (distintos < 10) fail('poca variedad');
if (!cumple({ id: 'gana' }, { puesto: 1, finished: true }) || cumple({ id: 'gana' }, { puesto: 2, finished: true }) || cumple({ id: 'gana' }, { puesto: 1, finished: false })) fail('gana');
if (!cumple({ id: 'sinE' }, { puesto: 3, finished: true, usosE: 0 }) || cumple({ id: 'sinE' }, { puesto: 3, finished: true, usosE: 1 })) fail('sinE');
if (!cumple({ id: 'partes3' }, { puesto: 9, finished: true, partes: 3 }) || cumple({ id: 'partes3' }, { puesto: 1, finished: true, partes: 2 })) fail('partes3');
if (!(fechaHoy() > 20240101)) fail('fecha');
const p = aplicarRecompensa(PERFIL_VACIO, { dolares: 1, xp: 1 }).perfil; p.desafios['20261129'] = true; if (PERFIL_VACIO.desafios['20261129']) fail('muta desafios');
console.log('OK: desafío diario');
// U3: desafío semanal
{
  const { desafioSemanal, semanaDe, REGLAS, diasHastaLunes } = await import('../src/desafio.js'); const { Race } = await import('../src/race/race.js'); const { Track } = await import('../src/race/track.js'); const { Racer } = await import('../src/race/racer.js');
  const { STAGES } = await import('../src/data/stages.js'); const { getRacer } = await import('../src/data/racers.js');
  const f = m => { console.error('FALLO semanal:', m); process.exit(1); };
  if (JSON.stringify(desafioSemanal(20261130, 'johnny')) !== JSON.stringify(desafioSemanal(20261130, 'johnny'))) f('misma fecha → mismo desafío');
  const a = semanaDe(20261130), b = semanaDe(20261204), c = semanaDe(20261206), d = semanaDe(20261207);
  if (a !== b || b !== c || d !== a + 1) f('semanas ISO (lunes a domingo): ' + [a, b, c, d]);
  const reglas = new Set(); for (let w = 0; w < 10; w++) reglas.add(desafioSemanal(20260105 + w * 7, 'johnny').regla.id); if (reglas.size !== REGLAS.length) f('10 semanas cubren las 5 reglas');
  if (diasHastaLunes(20261130) !== 7 || diasHastaLunes(20261206) !== 1) f('días hasta el lunes ' + diasHastaLunes(20261130) + ' ' + diasHastaLunes(20261206));
  const rs = [new Racer(getRacer('johnny')), new Racer(getRacer('gyro'))], race = new Race(new Track(STAGES[0]), rs); race.state = 'carrera';
  if (!race.stands.activar(rs[0])) f('sin regla: E funciona'); rs[0].st.cd = 0; race.reglas = { id: 'sinStand' }; if (race.stands.activar(rs[0])) f('sinStand impide activar');
  console.log('OK: desafío semanal');
}
{ const { desafioSemanal } = await import('../src/desafio.js'); const { RACERS } = await import('../src/data/racers.js'); const e = new Set(RACERS.map(r => desafioSemanal(20261130, r.id).etapa)); if (e.size !== 1) { console.error('FALLO semanal: la etapa depende del corredor'); process.exit(1); } }
