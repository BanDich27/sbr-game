// MC1: coherencia de mapa por etapa y regla (src/race/coherencia.js). Los umbrales solo pueden BAJAR: al corregir una regla, baja su número aquí.
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { generarObstaculos } from '../src/race/obstacles.js'; import { crearRelieve } from '../src/race/relieve.js'; import { construirBandas } from '../src/race/bandas.js'; import { construirRios, construirPozos } from '../src/race/terrain.js';
import { validarCoherencia } from '../src/race/coherencia.js';
const fail = m => { console.error('FALLO coherencia:', m); process.exit(1); };
const res = {};
for (const s0 of STAGES) {
  const st = { ...s0, relieveFisico: true }, tr = new Track(st); tr.bandas = construirBandas(st, tr); tr.rios = construirRios(st, tr); tr.relieve = crearRelieve(st, tr); tr.pozos = construirPozos(st, tr);
  const obs = generarObstaculos(st, tr), v = validarCoherencia(st, tr, obs); res[st.id] = v;
  console.log('  etapa ' + st.id + ': ' + ['r1', 'r2', 'r3', 'r4', 'r5'].map(k => k + '=' + v[k]).join(' ') + (v.detalle.r1[0] ? '  (ej. ' + v.detalle.r1[0] + ')' : ''));
}
// Umbrales: recuento actual (MC1). Poner aquí el nuevo valor cuando una tarea MC lo reduzca.
const LIMITE = { 1: { r2: 1, r5: 43 }, 2: { r2: 1, r5: 39 }, 3: { r2: 2, r3: 1, r5: 2 }, 4: { r2: 3, r3: 1, r5: 2 }, 5: { r2: 1, r3: 2, r5: 44 }, 6: { r3: 1, r5: 29 }, 7: { r2: 2, r3: 1, r5: 1 } };
for (const id in res) for (const k of ['r1', 'r2', 'r3', 'r4', 'r5']) if (res[id][k] > (LIMITE[id]?.[k] ?? 0)) fail('etapa ' + id + ' ' + k + ': ' + res[id][k] + ' > umbral ' + (LIMITE[id]?.[k] ?? 0) + '. Detalle: ' + res[id].detalle[k].slice(0, 3).join('; '));
console.log('OK: coherencia de mapa dentro de umbral');
