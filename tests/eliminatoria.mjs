const { crearEliminatoria, controlar } = await import('../src/race/eliminatoria.js');
const fail = m => { console.error('FALLO eliminatoria:', m); process.exit(1); };
const mk = n => Array.from({ length: n }, (_, i) => ({ id: 'r' + i, t: 0, finished: false, restante: 1000 }));
let rs = mk(6), e = crearEliminatoria();
rs.forEach((r, i) => { r.t = 0.1 + i * 0.01; }); rs[5].t = 0.26; // líder cruza 0.25
let n = controlar(e, rs); if (n.length !== 1 || n[0].id !== 'r0') fail('elimina al último en el control 1');
rs.forEach(r => { if (!r.eliminado) r.t = 0.3 + r.t * 0.1; }); rs[5].t = 0.51; n = controlar(e, rs); if (n.length !== 1 || n[0].id !== 'r1') fail('control 2');
rs.forEach(r => { if (!r.eliminado) r.t = 0.6 + r.t * 0.01; }); rs[5].t = 0.76; n = controlar(e, rs); if (n.length !== 1 || n[0].id !== 'r2') fail('control 3');
rs[5].finished = true; rs[3].finished = true; rs[3].t = 1; n = controlar(e, rs); if (n.length !== 1 || n[0].id !== 'r4') fail('meta: un terminado no se elimina → ' + n.map(r => r.id)); // r4 es el último no terminado
if (e.orden.length !== 4) fail('4 eliminaciones');
// jugador puede ser eliminado
rs = mk(4); rs[0].t = 0.05; rs[1].t = 0.3; rs[2].t = 0.28; rs[3].t = 0.27; e = crearEliminatoria(); n = controlar(e, rs); if (n[0].id !== 'r0') fail('el jugador (r0) puede ser eliminado');
// con 2 corredores nunca baja de 1 superviviente
rs = mk(2); e = crearEliminatoria(); rs[0].t = 1; rs[1].t = 0.1; for (let k = 0; k < 3; k++) controlar(e, rs); if (rs.filter(r => !r.eliminado).length < 1) fail('al menos 1 superviviente');
// un salto de varios controles elimina uno por control
rs = mk(6); e = crearEliminatoria(); rs.forEach((r, i) => { r.t = 0.05 * i; }); rs[5].t = 0.8; n = controlar(e, rs); if (n.length !== 3) fail('3 controles de golpe → 3 eliminados (' + n.length + ')');
console.log('OK: eliminatoria');
// Carrera completa con IA (etapa 1): el jugador (quieto en 1.ª posición de salida, avanzando) y 10 IA; Race con elim.
{
  const { STAGES } = await import('../src/data/stages.js'); const { RACERS } = await import('../src/data/racers.js');
  const { Track } = await import('../src/race/track.js'); const { Racer } = await import('../src/race/racer.js'); const { Race } = await import('../src/race/race.js');
  const { initAi, aiInput } = await import('../src/race/ai.js');
  const tr = new Track(STAGES[0]), pj = new Racer(RACERS[0]), ias = RACERS.slice(1).map(d => { const r = new Racer(d); initAi(r, { dificultad: 'normal', etapa: 0 }); return r; });
  const race = new Race(tr, [pj, ...ias]); race.elim = crearEliminatoria();
  race.state = 'carrera'; race.time = 0; let eliminados = 0;
  for (let t = 0; t < 400 && race.state === 'carrera'; t += 1 / 30) {
    race.update(1 / 30, [{ acel: 1, giro: 0, sprint: true }, ...ias.map(r => aiInput(r, race, pj, 1 / 30))]);
    eliminados = race.racers.filter(r => r.eliminado).length;
  }
  if (race.state !== 'resultados') fail('la carrera con eliminatoria no termina');
  if (eliminados < 1 || eliminados > 4) fail('eliminados fuera de rango: ' + eliminados);
  const res = race.results(); if (res.length !== 11) fail('resultados');
  console.log('OK: carrera completa con eliminatoria (' + eliminados + ' eliminados)');
}
