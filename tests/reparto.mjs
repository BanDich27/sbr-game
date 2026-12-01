import { PISTAS_CAMINO } from './pistaCamino.mjs'; /* N2: etapas con camino de antes de N2 */
import assert from 'node:assert';
const { STAGES } = await import('../src/data/stages.js');
const { Track } = await import('../src/race/track.js');
const { crearRelieve } = await import('../src/race/relieve.js');
const { repartoAbierto } = await import('../src/race/reparto.js');
const { generarObstaculos } = await import('../src/race/obstacles.js');
const stage = PISTAS_CAMINO[4], track = new Track(stage); track.relieve = crearRelieve(stage, track);
const a = repartoAbierto(stage, track, track.relieve, 100, 5), b = repartoAbierto(stage, track, track.relieve, 100, 5);
assert.deepStrictEqual(a, b, 'determinista');
assert.ok(a.length >= 90, 'colocados ' + a.length);
for (const q of a) { assert.ok(!track.relieve.muro(q.x, q.z)); assert.ok(track.restante(q.x, q.z, 0, true).dist >= stage.ancho / 2 + 8); }
const obs = generarObstaculos(stage, track);
assert.ok(obs.some(o => track.restante(o.x, o.z, 0, true).dist > 150), 'obstáculos lejos del camino');
console.log('OK: reparto abierto (' + a.length + ' puntos, ' + obs.length + ' obstáculos)');
for (const o of obs) if (o.tipo === 'arbol') assert.ok(!track.relieve.muro(o.x, o.z), 'árbol en muro');
