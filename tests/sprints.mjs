const { crearSprints, actualizarSprints, puntosSprint, SPRINT_T } = await import('../src/race/sprints.js'); const { Campeonato } = await import('../src/race/stageRun.js');
const fail = m => { console.error('FALLO sprints:', m); process.exit(1); };
const mk = n => Array.from({ length: n }, (_, i) => ({ id: 'r' + i, t: 0 })), e = crearSprints(), rs = mk(5);
actualizarSprints(e, rs); // primer frame: registra t previo
rs[0].t = 0.32; rs[1].t = 0.32; rs[2].t = 0.30; actualizarSprints(e, rs);
rs[0].t = 0.34; rs[1].t = 0.40; let ev = actualizarSprints(e, rs); // en el mismo frame cruza antes el más rápido (menor fracción interpolada): r1
if (ev.length !== 2 || ev[0].racer.id !== 'r1' || ev[0].puesto !== 1 || ev[1].racer.id !== 'r0' || ev[1].puesto !== 2) fail('orden de cruce ' + JSON.stringify(ev.map(x => x.racer.id)));
// empate de frame: gana el de menor t interpolado (cruza antes)
rs[2].t = 0.40; rs[3].t = 0.331; rs[4].t = 0.34; rs[3].t = 0.32; actualizarSprints(e, rs); rs[3].t = 0.50; rs[4].t = 0.34; ev = actualizarSprints(e, rs);
if (ev.some(x => x.racer.id === 'r0' || x.racer.id === 'r1') || ev.filter(x => x.sprint === 0).length < 1) fail('un corredor puntúa una vez por sprint');
if (puntosSprint(1) !== 3 || puntosSprint(2) !== 2 || puntosSprint(3) !== 1 || puntosSprint(4) !== 0) fail('puntos 3/2/1');
// eliminados y marcha atrás no puntúan
const e2 = crearSprints(), q = mk(2); actualizarSprints(e2, q); q[0].t = 0.3; q[0].eliminado = true; q[1].t = 0.3; actualizarSprints(e2, q); q[0].t = 0.4; q[1].t = 0.2; const x = actualizarSprints(e2, q); if (x.length) fail('eliminado o marcha atrás puntúa');
console.log('OK: sprints');
{ const c = new Campeonato(['a', 'b']); const x = c.calcular([{ id: 'a', finished: true, time: 10, sprintPts: 0 }, { id: 'b', finished: true, time: 11, sprintPts: 3 }]); const y = new Campeonato(['a', 'b']).calcular([{ id: 'a', finished: true, time: 10 }, { id: 'b', finished: true, time: 11 }]); if (x.puntos.b !== y.puntos.b + 3) fail('los puntos de sprint entran en la clasificación'); console.log('OK: sprints suman a la clasificación'); }
{ const { Race } = await import('../src/race/race.js'); const { Track } = await import('../src/race/track.js'); const { Racer } = await import('../src/race/racer.js'); const { STAGES } = await import('../src/data/stages.js'); const { getRacer } = await import('../src/data/racers.js');
  const p = new Racer(getRacer('johnny')), r = new Race(new Track(STAGES[0]), [p]); r.state = 'carrera'; p.t = 0.1; r.update(1 / 60, [{}]); p.t = 0.5; r.update(1 / 60, [{}]); if (p.sprintPts) { console.error('FALLO sprints: un solo corredor no puntúa'); process.exit(1); } }
