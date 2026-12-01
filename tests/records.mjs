import { actualizarRecords } from '../src/records.js';
import { Campeonato } from '../src/race/stageRun.js';
const fail = m => { console.error('FALLO records:', m); process.exit(1); };
const c = new Campeonato(['a', 'b']); c.registrar([{ id: 'a', finished: true, time: 100 }, { id: 'b', finished: true, time: 110 }]);
const ant = { campeonatosGanados: { a: 1 }, mejorTiempoEtapa: { 1: 90 } }, copia = JSON.stringify(ant);
const { records, nuevos } = actualizarRecords(ant, c, 'a', { 1: 100, 2: 80 });
if (JSON.stringify(ant) !== copia) fail('muta la entrada');
if (records.campeonatosGanados.a !== 2 || records.mejorTiempoEtapa[1] !== 90 || records.mejorTiempoEtapa[2] !== 80) fail('valores');
if (!nuevos.includes('campeonato') || !nuevos.includes('etapa 2') || nuevos.includes('etapa 1')) fail('nuevos');
if (actualizarRecords(null, c, 'b', {}).records.campeonatosGanados.b) fail('perdedor suma');
if (actualizarRecords(null, null, 'a', {}).nuevos.length) fail('camp null');
{ const m = actualizarRecords({ medallas: { 1: 'oro' } }, null, 'a', {}, { 1: 'plata', 2: 'bronce' }).records.medallas; if (m[1] !== 'oro' || m[2] !== 'bronce') fail('medallas'); }
import { medallaDePuesto } from '../src/records.js';
if (medallaDePuesto(1) !== 'oro' || medallaDePuesto(2) !== 'plata' || medallaDePuesto(3) !== 'bronce' || medallaDePuesto(4) !== null) fail('medallaDePuesto');
{ const old = actualizarRecords({ campeonatosGanados: {}, mejorTiempoEtapa: { 1: 95 } }, null, 'a', {}, { 1: null }).records; if (old.medallas[1] !== undefined || old.mejorTiempoEtapa[1] !== 95) fail('récord antiguo sin medallas'); }
console.log('OK: récords');
// Persistencia: sin localStorage (Node) o con almacenamiento que lanza, no debe romper.
import { leerRecords, guardarRecords } from '../src/records.js';
if (leerRecords() !== null) fail('leer sin storage');
guardarRecords({ campeonatosGanados: { a: 1 } }); // no debe lanzar
globalThis.localStorage = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
if (leerRecords() !== null) fail('leer con storage bloqueado');
guardarRecords({ x: 1 });
const mapa = {}; globalThis.localStorage = { getItem: k => mapa[k] ?? null, setItem: (k, v) => { mapa[k] = v; } };
guardarRecords({ campeonatosGanados: { a: 2 }, mejorTiempoEtapa: { 1: 90 } });
if (leerRecords().campeonatosGanados.a !== 2) fail('ida y vuelta');
delete globalThis.localStorage;
console.log('OK: persistencia de récords');
{ // S4: migración de la etapa 5 a la 7 (una sola vez)
  const { migrarEtapas, actualizarRecords } = await import('../src/records.js');
  const m = migrarEtapas({ mejorTiempoEtapa: { 1: 80, 5: 90 }, medallas: { 5: 'oro' }, campeonatosGanados: {} });
  if (m.mejorTiempoEtapa[7] !== 90 || m.mejorTiempoEtapa[5] !== undefined || m.medallas[7] !== 'oro' || m.versionEtapas !== 2 || m.mejorTiempoEtapa[1] !== 80) fail('migración de récords');
  const n = actualizarRecords(m, null, 'x', { 5: 100 }, {}).records; if (migrarEtapas(n).mejorTiempoEtapa[5] !== 100) fail('no debe migrar dos veces');
}
console.log('OK: migración de etapas');
{ const { registrarTiempoModo, mejorTiempo } = await import('../src/records.js');
  let r = registrarTiempoModo(null, 'contrarreloj', 'normal', 1, 100, 'gyro');
  if (!r.nuevo || mejorTiempo(r.records, 'contrarreloj', 'normal', 1).id !== 'gyro') { console.error('FALLO récord modo'); process.exit(1); }
  if (mejorTiempo(r.records, 'campeonato', 'normal', 1) !== null) { console.error('FALLO: contrarreloj mezclado con campaña'); process.exit(1); }
  if (registrarTiempoModo(r.records, 'contrarreloj', 'normal', 1, 120, 'x').nuevo) { console.error('FALLO: récord peor'); process.exit(1); }
  if (mejorTiempo({ mejorTiempoEtapa: { 2: 90 } }, 'campeonato', 'normal', 2).t !== 90 || mejorTiempo({ mejorTiempoEtapa: { 2: 90 } }, 'campeonato', 'dificil', 2) !== null) { console.error('FALLO migración'); process.exit(1); }
  console.log('OK: récords por modo|dificultad|etapa'); }
{ // W9: tabla de récords por modo
  const { tablaRecords, registrarTiempoModo } = await import('../src/records.js');
  const rec = registrarTiempoModo(null, 'contrarreloj', 'normal', 3, 91.5, 'gyro').records, t = tablaRecords(rec, 'contrarreloj', 'normal');
  if (t.length !== 7 || t[2].t !== 91.5 || t[2].id !== 'gyro' || t[0].t !== null || tablaRecords(rec, 'jefes', 'normal').length !== 1) { console.error('FALLO records: tablaRecords'); process.exit(1); }
}
// CC7: medallas de tiempo por etapa (3 tiempos crecientes) y clasificación
{ const { MEDALLAS_TIEMPO, medallaDeTiempo } = await import('../src/data/medallasTiempo.js'); const { STAGES } = await import('../src/data/stages.js'); const f = m => { console.error('FALLO records:', m); process.exit(1); };
  for (const st of STAGES) { const m = MEDALLAS_TIEMPO[st.id]; if (!m || !(m.oro < m.plata && m.plata < m.bronce)) f('tiempos crecientes en E' + st.id); const x = MEDALLAS_TIEMPO[st.id];
    if (medallaDeTiempo(st.id, x.oro) !== 'oro' || medallaDeTiempo(st.id, x.plata) !== 'plata' || medallaDeTiempo(st.id, x.bronce) !== 'bronce' || medallaDeTiempo(st.id, x.bronce + 1) !== null || medallaDeTiempo(st.id, 0) !== null) f('medallaDeTiempo en E' + st.id); }
  if (medallaDeTiempo(1, MEDALLAS_TIEMPO[1].plata * 0.67, 0.67) !== 'plata') f('factor de la rápida'); console.log('OK: medallas de tiempo por etapa'); }
