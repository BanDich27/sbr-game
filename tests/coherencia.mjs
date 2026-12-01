// MC1: coherencia de mapa por etapa y regla (src/race/coherencia.js). Los umbrales solo pueden BAJAR: al corregir una regla, baja su número aquí.
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { generarObstaculos } from '../src/race/obstacles.js'; import { crearRelieve } from '../src/race/relieve.js'; import { construirBandas } from '../src/race/bandas.js'; import { construirRios, construirPozos } from '../src/race/terrain.js';
import { validarCoherencia } from '../src/race/coherencia.js';
const fail = m => { console.error('FALLO coherencia:', m); process.exit(1); };
const res = {};
for (const s0 of STAGES) {
  const st = { ...s0, relieveFisico: true }, tr = new Track(st); tr.bandas = construirBandas(st, tr); tr.rios = construirRios(st, tr); tr.relieve = crearRelieve(st, tr); tr.pozos = construirPozos(st, tr);
  const obs = generarObstaculos(st, tr), v = validarCoherencia(st, tr, obs); res[st.id] = v;
  console.log('  etapa ' + st.id + ': ' + ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'].map(k => k + '=' + v[k]).join(' ') + (v.detalle.r1[0] ? '  (ej. ' + v.detalle.r1[0] + ')' : ''));
}
// Umbrales: recuento actual (MC1). Poner aquí el nuevo valor cuando una tarea MC lo reduzca.
const LIMITE = {};
for (const id in res) for (const k of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']) if (res[id][k] > (LIMITE[id]?.[k] ?? 0)) fail('etapa ' + id + ' ' + k + ': ' + res[id][k] + ' > umbral ' + (LIMITE[id]?.[k] ?? 0) + '. Detalle: ' + res[id].detalle[k].slice(0, 3).join('; '));
console.log('OK: coherencia de mapa dentro de umbral');
// MC10: charcas del pantano
{ const { charcas, radioCharca, dentroCharca } = await import('../src/race/charcas.js'); const { Track } = await import('../src/race/track.js'); const { crearRelieve } = await import('../src/race/relieve.js'); const { coordBanda } = await import('../src/race/bandas.js'); const { terrenoEn } = await import('../src/race/terrain.js'); const { STAGES } = await import('../src/data/stages.js');
  const st = STAGES[4], tr = new Track(st); tr.relieve = crearRelieve(st, tr); const cs = tr.rios.charcas;
  if (cs.length < 6 || cs.length > 10) fail('charcas 6-10: ' + cs.length);
  for (const c of cs) {
    const rs = Array.from({ length: 16 }, (_, i) => radioCharca(c, i / 16 * 6.283)), v = (Math.max(...rs) - Math.min(...rs)) / c.r; if (v < 0.25) fail('contorno de charca casi circular ' + v.toFixed(2));
    for (const b of tr.bandas) if (b.tipo !== 'bosque') for (const h of b.huecos) { const hx = b.cx + b.dx * h.u, hz = b.cz + b.dz * h.u; if (Math.hypot(hx - c.cx, hz - c.cz) < 30 + c.r) fail('charca a < 30 u de un hueco'); }
    if (terrenoEn(st, tr.rios, c.cx, c.cz, 999).tipo !== 'agua') fail('el centro de la charca no es agua');
    if (!dentroCharca(c, c.cx + radioCharca(c, 0) + 2, c.cz, 4) || terrenoEn(st, tr.rios, c.cx + radioCharca(c, 0) + 2, c.cz, 999).tipo !== 'barro') fail('orilla de barro de 4 u');
    if (tr.relieve.altura(c.cx, c.cz) > tr.relieve.altura(c.cx + c.r * 1.8, c.cz) - 0.5 && tr.relieve.altura(c.cx, c.cz) > -0.5) fail('lecho hundido');
  }
  console.log('OK: charcas del pantano (' + cs.length + ')'); }
// MC11: plazas de la ciudad
{ const { plazas } = await import('../src/race/plazas.js'); const { Track } = await import('../src/race/track.js'); const { STAGES } = await import('../src/data/stages.js'); const { coordBanda } = await import('../src/race/bandas.js'); const { generarObstaculos } = await import('../src/race/obstacles.js');
  const st = STAGES[6], tr = new Track(st); tr.relieve = (await import('../src/race/relieve.js')).crearRelieve(st, tr); const ps = plazas(st, tr);
  if (ps.length < 3) fail('plazas de la ciudad: ' + ps.length);
  for (const p of ps) for (const b of tr.bandas) if (Math.abs(coordBanda(b, p.x, p.z).v) < (b.fondo || b.ancho || 20) / 2 + p.r) fail('plaza sobre una banda');
  const obs = generarObstaculos(st, tr, 1); for (const p of ps) if (obs.filter(o => o.tipo === 'arbol' && Math.hypot(o.x - p.x, o.z - p.z) < p.r).length !== 4) fail('4 árboles por plaza');
  console.log('OK: plazas de la ciudad (' + ps.length + ')'); }
